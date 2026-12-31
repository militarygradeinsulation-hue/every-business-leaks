import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { designGate, designArtwork, designExit, designResponse, isPrivateDesign, issueDesignCookie, designPinMatches } from "./private-design.server";
const original = '<!doctype html><html lang="en"><head></head><body><header>Existing header</header><main id="home" tabindex="-1"><section class="hero">Existing hero</section><section id="scan">Scan</section></main><script src="/forensics/app.js"></script></body></html>';
const base = "https://businessforensics.tech";
const request = (cookies = "", url = base + "/") => new Request(url,{headers:{cookie:cookies}});
const response = () => new Response(original,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"public"}});
const signed = () => issueDesignCookie(request(),"3141").split(";")[0]!;
beforeEach(()=>{
  process.env["SEO_SESSION_SECRET"]="test-only-session-secret-0123456789";
  process.env["PRIVATE_DESIGN_PIN"]="3141";
  
});
afterEach(()=>{
  delete process.env["SEO_SESSION_SECRET"];delete process.env["PRIVATE_DESIGN_PIN"];
});
describe("private design",()=>{
  it("requires the correct PIN but no admin cookie",()=>{
    expect(designPinMatches("0000")).toBe(false);
    expect(()=>issueDesignCookie(request(),"0000")).toThrow();
    expect(isPrivateDesign(request(signed()))).toBe(true);
    expect(isPrivateDesign(request())).toBe(false);
    const token=signed();expect(isPrivateDesign(request(token.replace(/.$/,c=>c==="0"?"1":"0")))).toBe(false);
    process.env["PRIVATE_DESIGN_PIN"]="2718";expect(isPrivateDesign(request(token))).toBe(false);
  });
  it("keeps public markup unchanged and protects artwork",async()=>{
    const r=await designResponse(request(),response());expect(await r.text()).toBe(original);
    expect(r.headers.get("vary")).toContain("Cookie");
    expect(designArtwork(request("",base+"/__design/artwork")).status).toBe(404);
  });
  it("accepts a direct PIN only with a valid form token",async()=>{
    const gate=await designGate(request("",base+"/private-design"));
    const csrf=gate.headers.get("set-cookie")!.split(";")[0]!;
    const value=csrf.split("=")[1]!;
    const post=(origin:string,pin:string,token:string)=>new Request(base+"/private-design",{method:"POST",headers:{origin,cookie:csrf,"cf-connecting-ip":"192.0.2.1", ...(origin===base?{}:{"sec-fetch-site":"cross-site"})},body:new URLSearchParams({pin,csrf:token})});
    expect((await designGate(post("https://evil.example","3141",value))).status).toBe(403);
    expect((await designGate(post("https://evil.example","3141","bad"))).status).toBe(403);
    expect((await designGate(post(base,"0000",value))).status).toBe(401);
    const result=await designGate(post(base,"3141",value));
    expect(result.status).toBe(303);expect(result.headers.get("location")).toBe("/");
    expect(isPrivateDesign(request(result.headers.get("set-cookie")!.split(";")[0]))).toBe(true);
  });
  it("only transforms authorized marketing documents and retains original functions",async()=>{
    const r=await designResponse(request(signed()),response());const html=await r.text();
    expect(html).toContain('data-private-design="true"');expect(html).toContain("/__design/artwork");
    expect(html).toContain('id="scan"');expect(html).toContain('id="ad-import-label" hidden');
    expect(r.headers.get("cache-control")).toContain("no-store");
    expect(await (await designResponse(request(signed(),base+"/admin/seo"),response())).text()).toBe(original);
    const publicView=await designResponse(request(signed(),base+"/?design=public"),response());
    expect(await publicView.text()).toBe(original);expect(publicView.headers.get("set-cookie")).toContain("=off;");
  });
  it("clears only the design session and rejects cross-origin exit",async()=>{
    expect((await designExit(new Request(base+"/__design/exit",{method:"POST",headers:{origin:"https://evil.example"}}))).status).toBe(403);
    const r=await designExit(new Request(base+"/__design/exit",{method:"POST",headers:{origin:base}}));
    expect(r.status).toBe(303);expect(r.headers.get("set-cookie")).toContain("=off;");
  });
});
