import { homeReportOffers, focusedReports } from "./focused-reports";
import { describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { marketingDocument } from "./pages.server";
import { redHomeDocument, redRelease } from "./red-home.server";

describe("public red homepage", () => {
  it("serves the red release by default with original SEO and working fallback navigation", async () => {
    const res = await redHomeDocument(new Request("https://businessforensics.tech/"));
    expect(res.status).toBe(200);
    const page = await res.text();
    expect(page).toContain(redRelease.script);
    expect(page.slice(0, page.indexOf("</head>"))).toContain('<meta name="realrank-verification" content="realrank-verify-f2cb5993a1f24514b767">');
    expect(page).toContain('<meta property="og:image" content="https://businessforensics.tech/red-release/assets/aetheris-red-social.jpg">');
    expect(page).toContain('<meta property="og:image" content="https://businessforensics.tech/red-release/assets/aetheris-red-mobile.jpg">');
    expect(page).toContain('<meta name="twitter:image" content="https://businessforensics.tech/red-release/assets/aetheris-red-social.jpg">');
    expect(page).toContain('<link rel="icon" href="/red-release/assets/aetheris-red-icon.svg"');
    expect(page).not.toContain("Business Data Leaks Found in 2 Minutes or Less");
    for(const asset of ["aetheris-red-social.jpg","aetheris-red-mobile.jpg","aetheris-red-icon.svg","aetheris-red-icon.png"]) expect(existsSync("public/red-release/assets/"+asset)).toBe(true);
    expect(page).toContain(redRelease.style);
    expect(page).toContain('rel="canonical" href="https://businessforensics.tech/"');
    expect(page).toContain('href="/portal"');
    expect(page).not.toContain('href="/?design=classic#speed"');
    expect(page).toContain('href="/?design=classic#contact"');
    expect(page).not.toContain("CONCEPT / NOT LIVE");
    expect(page).not.toContain("/forensics/app.js");
    expect(existsSync("public"+redRelease.script)).toBe(true);
    expect(existsSync("public"+redRelease.style)).toBe(true);
  });
  it("serves the supplied Phyco directory badge outside the replaceable root and safely falls back on image error", async () => {
    const page=await (await redHomeDocument(new Request("https://businessforensics.tech/"))).text();
    const doc=new DOMParser().parseFromString(page,"text/html");
    const badge=doc.querySelector("#ae-phyco-badge");
    expect(badge?.parentElement).toBe(doc.body);
    expect(doc.querySelector("#root")?.contains(badge)).toBe(false);
    expect(doc.querySelectorAll("#ae-phyco-badge")).toHaveLength(1);
    const link=badge?.querySelector("a");
    expect(link?.getAttribute("href")).toBe("https://phyco.org/review/businessforensics.tech?utm_source=badge&utm_medium=referral");
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toContain("noopener");
    const image=link?.querySelector("img");
    expect(image?.getAttribute("src")).toBe("https://phyco.org/badge/businessforensics.tech.svg?t=5aa4ec352ae83918afc023738c5020db6a543df7&style=pill&theme=light");
    expect(image?.getAttribute("width")).toBe("176");
    expect(image?.getAttribute("height")).toBe("34");
    expect(image?.getAttribute("loading")).toBe("lazy");
    expect(image?.getAttribute("referrerpolicy")).toBe("no-referrer");
    document.body.innerHTML=badge!.outerHTML;
    try{
      new Function(readFileSync("public/forensics/red-home-offers.js","utf8"))();
      document.querySelector("#ae-phyco-badge img")!.dispatchEvent(new Event("error"));
      expect(document.querySelector("#ae-phyco-badge img")?.hasAttribute("hidden")).toBe(true);
      expect(document.querySelector("#ae-phyco-badge span")?.hasAttribute("hidden")).toBe(false);
      expect(document.querySelector("#ae-phyco-badge span")?.textContent).toBe("View Aetheris on Phyco");
    }finally{document.body.innerHTML="";}
  });
  it("delivers the founder credential marquee and its motion controls in the Red bundle", () => {
    const script = readFileSync("public"+redRelease.script, "utf8");
    const css = readFileSync("public"+redRelease.style, "utf8");
    for (const text of ["Methodology Backed By:", "Liberty University", "Anderson University", "AI Engineering Professional Certificate", "Official Lovable Expert & Partner", "Time Series Forecasting using Python", "Pause scroll", "Resume scroll"]) {
      expect(script).toContain(text);
    }
    expect(css).toContain("ae-credential-scroll");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("animation-play-state:paused");
    expect(css).toContain("ae-credential-thumb");
    expect(css).not.toContain(".ae-credential-track.is-reverse");
    for (const logo of ["cmi-D9gJ0DN0.png","lovable-8d9x9NYf.png","harvard-DXI38Qn5.png"]) {
      expect(script).toContain(logo);
      expect(existsSync("public/red-release/assets/"+logo)).toBe(true);
    }
  });
  it("ships the interactive case archive with four existing PDF links and cover images", () => {
    const script = readFileSync("public"+redRelease.script,"utf8");
    const css = readFileSync("public"+redRelease.style,"utf8");
    expect(script).toContain("Open case files");
    expect(script).toContain("Close case files");
    expect(css).toContain("ae-folder-cover");
    expect(css).toContain("ae-file-slide");
    for (const [pdf,cover] of [
      ["stay-dry-roofing","stay-dry-roofing-BWjlWokO.webp"],
      ["gpd-group","gpd-group-j0tT8rBq.webp"],
      ["1795-group","1795-group-trmnSFpl.webp"],
      ["hamida-architects","hamida-architects-B9jNLKE4.webp"]
    ]) {
      expect(script).toContain("/reports/"+pdf+".pdf");
      expect(existsSync("public/reports/"+pdf+".pdf")).toBe(true);
      expect(script).toContain(cover);
      expect(existsSync("public/red-release/assets/"+cover)).toBe(true);
    }
  });
  it("restores one existing Command demo with no duplicate ecosystem showcase", () => {
    const script = readFileSync("public"+redRelease.script,"utf8");
    expect(script).toContain("https://aetheriscommand.lovable.app/demo");
    expect(script).toContain("Aetheris Command interactive demo");
    expect(script).toContain("fictional company and sample figures only");
    expect(script).toContain("Close expanded demo");
    expect(script).toContain("Request Command Access");
    expect(script).not.toContain("No sample accounts or fabricated metrics are displayed.");
    expect(script).toContain("Every system visible on one radar.");
  });
  it("ships adaptive frame tiers, deferred 3D and original fallback art", () => {
    const script = readFileSync("public"+redRelease.script,"utf8");
    const css = readFileSync("public"+redRelease.style,"utf8");
    expect(script.length).toBeLessThan(500000);
    expect(script).toContain("MindPrintBrain3D-dkhIKCeR.js");
    expect(existsSync("public/red-release/assets/MindPrintBrain3D-dkhIKCeR.js")).toBe(true);
    expect(existsSync("public/red-release/assets/aetheris/mindprint_opening_screen_0.webp")).toBe(true);
    expect(script).toContain("Load interactive demo");
    expect(script).toContain("visibilitychange");
    expect(script).toContain("hardwareConcurrency");
    expect(script).toContain("saveData");
    expect(css).toMatch(/data-quality=(?:"lite"|lite)/);
    expect(css).toContain("ae-offscreen");
  });
  it("preserves the episode code beam in every adaptive tier, with reduced-motion opt-out", () => {
    const script=readFileSync("public"+redRelease.script,"utf8");
    const css=readFileSync("public"+redRelease.style,"utf8");
    expect(script).toContain("Forensic Episode Beam");
    expect(script).toContain("DECODED // WATCH");
    expect(script).toContain("Drag to scrub or click any episode to watch");
    expect(css).toMatch(/data-episode-quality=(?:"reduced"|reduced)/);
    expect(css).not.toMatch(/data-episode-quality=(?:"balanced"|balanced)/);
    expect(css).not.toMatch(/data-episode-quality=(?:"lite"|lite)/);
  });
  it("includes the independent Signal Capture island without replacing the INP-tested bundle", async () => {
    const res=await redHomeDocument(new Request("https://businessforensics.tech/"));
    const page=await res.text();
    expect(page).toContain("/forensics/signal-capture.js");
    expect(page).toContain("/forensics/signal-capture.css");
    expect(page).toContain("ae-signal-config");
    expect(page).toContain(redRelease.script);
    expect(existsSync("public/forensics/signal-capture.js")).toBe(true);
    expect(existsSync("public/forensics/signal-capture.css")).toBe(true);
  });
  it("exposes a disclosed referral offer in both live and fallback views", async () => {
    const page=await (await redHomeDocument(new Request("https://businessforensics.tech/"))).text();
    const script=readFileSync("public/forensics/signal-capture.js","utf8");
    for(const value of ["https://lovable.dev/invite/NRXRILN","https://docs.lovable.dev/introduction/referral-program","Eligible new Lovable users receive 10 bonus build/chat credits when signing up through this invite. Aetheris may earn referral rewards. Terms and limits apply.","Claim 10 bonus Lovable credits"]) {
      expect(page).toContain(value);
      expect(script).toContain(value);
    }
    expect(script).toContain("referralPanel(),privacyPanel()");
  });
  it("checks the exact remote capability without sending any visitor input",async()=>{
    const fetcher=vi.fn(async(url:string)=>Response.json(url.includes("forensic-scan-all")?{signalGoldenPrivate:1}:url.includes("company-leak-audit")?{signalGolden:1}:{version:1,privateMindCode:true,configured:true}));
    vi.stubGlobal("fetch",fetcher);
    try{
      expect(await (await redHomeDocument(new Request("https://businessforensics.tech/?signal-capability=golden&private=never-forward"))).json()).toEqual({ready:true});
      expect(await (await redHomeDocument(new Request("https://businessforensics.tech/?signal-capability=mindprint"))).json()).toEqual({ready:true});
      expect(fetcher).toHaveBeenCalledTimes(3);
      expect(fetcher.mock.calls.every(([url])=>!url.includes("never-forward"))).toBe(true);
      fetcher.mockResolvedValue(Response.json({version:0}));
      expect(await (await redHomeDocument(new Request("https://businessforensics.tech/?signal-capability=golden"))).json()).toEqual({ready:false});
      expect((await redHomeDocument(new Request("https://businessforensics.tech/?signal-capability=unknown"))).status).toBe(400);
    }finally{vi.unstubAllGlobals();}
  });
  it.each(["classic","public"])("preserves the original homepage through design=%s", async (design) => {
    const res = await redHomeDocument(new Request("https://businessforensics.tech/?design="+design));
    const page = await res.text();
    expect(page).toContain("/forensics/app.js");
    expect(page).not.toContain(redRelease.script);
  });
});

describe("low-risk conversion path",()=>{
 it("directs visitors to the scan page and official evidence without changing the art",async()=>{
  const page=await (await redHomeDocument(new Request("https://businessforensics.tech/"))).text();
  expect(page).toContain("Your business is leaking money.");
  expect(page).toContain('href="/scans">Find My Business Leaks');
  expect(page).toContain('href="/reports/stay-dry-roofing.pdf"');
  expect(page).toContain(redRelease.script);
  const doc=new DOMParser().parseFromString(page,"text/html");
  const band=doc.querySelector("#root #ae-home-reports");
  expect(band?.querySelectorAll(".ae-report-card")).toHaveLength(3);
  expect(band?.querySelectorAll(".ae-report-art img")).toHaveLength(3);
  for(const report of focusedReports){
   const asset="/forensics/report-cards/"+report.image+".svg";
   expect(existsSync("public"+asset)).toBe(true);
   expect(band?.querySelector('img[src="'+asset+'"]')?.getAttribute("width")).toBe("640");
   const svg=readFileSync("public"+asset,"utf8");
   expect(svg).toContain('clipPath id="crop"');
   expect(svg).not.toMatch(/87%|91%|3\.2x|100% Secure/);
  }
  expect(doc.querySelector("template#ae-home-reports-template")).toBeTruthy();
  for(const report of focusedReports){
   const link=band?.querySelector('a[href="/scans?report='+encodeURIComponent(report.name)+'#first-look"]');
   expect(link?.textContent).toContain(report.cta);
   const selected=new DOMParser().parseFromString(await marketingDocument("/scans",true,report.name).text(),"text/html");
   expect(selected.querySelector('select[name=topic] option[selected]')?.getAttribute("value")).toBe(report.name);
  }
  const invalid=await marketingDocument("/scans",true,"<script>alert(1)</script>").text();
  expect(invalid).not.toContain("<script>alert(1)</script>");
 });
 it("delivers real low-risk choices with a native inquiry without a staff login",async()=>{
  const response=marketingDocument("/scans");
  expect(response.status).toBe(200);
  const html=await response.text();
  const doc=new DOMParser().parseFromString(html,"text/html");
  expect(doc.querySelector("h1")?.textContent).toBe("Find your business leaks.");
  expect(doc.querySelector("form[data-ae-first-look]")?.getAttribute("method")).toBe("post");
  expect(doc.querySelector('select[name=topic] option')?.getAttribute("value")).toBe("Business question");
  for(const price of ["$0","$59","$149","$349"])expect(html).toContain(price);
  expect(doc.querySelectorAll('a[href="https://aetheris.technology/portal?tab=catalog"]')).toHaveLength(0);
  for(const name of ["Full Website Report","Digital Snapshot","Strategy Blueprint"]){
   expect(doc.querySelector('a[data-ae-report="'+name+'"]')?.getAttribute("href")).toBe("#first-look");
   expect(doc.querySelector('select[name=topic] option[value="'+name+'"]')).not.toBeNull();
  }
  expect(html).not.toContain("$249");
  expect(html).not.toContain("checkout.stripe.com");
 });
});

describe("conversion browser controls",()=>{
 it("places the CTA over the existing hero and never starts an offer on the home page",()=>{
  document.body.innerHTML='<div id="root"><main id="home"><section><div><h1>Legacy heading</h1></div></section><section id="reports">Evidence</section></main></div><template id="ae-home-reports-template">'+homeReportOffers()+'</template>';
  localStorage.clear();
  try{
   new Function(readFileSync("public/forensics/red-home-offers.js","utf8"))();
   expect(document.querySelector(".ae-conversion-hero h1")?.textContent).toBe("Your business is leaking money.");
   expect(document.querySelector(".ae-conversion-hero a")?.getAttribute("href")).toBe("/scans");
   expect(document.querySelector("[data-ae-old-headline]")).toBeTruthy();
   expect(document.querySelector("#home > section:first-child + #ae-home-reports")).toBeTruthy();
   expect(document.querySelectorAll("#home #ae-home-reports .ae-report-card")).toHaveLength(3);
   expect(document.querySelector(".ae-scan-banner")).toBeNull();
   expect(localStorage.length).toBe(0);
   expect(document.documentElement.hasAttribute("data-ae-home-compact")).toBe(true);
   (document.querySelector("#ae-home-explore button") as HTMLButtonElement).click();
   expect(document.documentElement.hasAttribute("data-ae-home-compact")).toBe(false);
  }finally{document.body.innerHTML="";document.documentElement.removeAttribute("data-ae-home-compact");}
 });
 it("shows a scan quote timer only on the scan page and confirms a real request result",async()=>{
  vi.useFakeTimers();
  localStorage.clear();
  document.body.innerHTML='<main data-ae-scan-page><div data-ae-scan-offer></div><a href="#first-look" data-ae-report="Digital Snapshot">Request this report</a><form data-ae-first-look><input name="name" value="Test"><input name="email" value="test@example.com"><select name="topic"><option value="Business question">Free first look</option><option value="Digital Snapshot">Digital Snapshot</option></select><input name="message" value="example.com"><button type="submit">Request</button><p role="status"></p></form></main>';
  const fetcher=vi.fn(async(_url:string,_init:RequestInit)=>Response.json({sent:true}));vi.stubGlobal("fetch",fetcher);
  try{
   new Function(readFileSync("public/forensics/red-home-offers.js","utf8"))();
   expect(document.querySelector(".ae-scan-banner")).toBeTruthy();
   expect(document.querySelector(".ae-scan-clock")?.textContent).toBe("05:00");
   (document.querySelector('[data-ae-report]') as HTMLAnchorElement).click();
   expect((document.querySelector('select[name=topic]') as HTMLSelectElement).value).toBe("Digital Snapshot");
   document.querySelector("form")!.dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));
   await vi.advanceTimersByTimeAsync(0);
   expect(fetcher).toHaveBeenCalledTimes(1);
   expect((fetcher.mock.calls[0][1].body as URLSearchParams).get("topic")).toBe("Digital Snapshot");
   expect(document.querySelector('[role=status]')?.textContent).toContain("Request received");
   vi.advanceTimersByTime(300001);
   expect(document.querySelector(".ae-scan-banner")).toBeNull();
  }finally{vi.clearAllTimers();vi.useRealTimers();vi.unstubAllGlobals();document.body.innerHTML="";localStorage.clear();}
 });
});
