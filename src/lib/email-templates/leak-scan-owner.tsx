import * as React from "react";
import type { TemplateEntry } from "./registry";

type Props = { host: string; findings: { title: string; evidence: string; fix: string }[] };
const p = { margin: "0 0 14px" };

// Fixed text and values from the scanner only. It never includes the key or any page content.
function LeakScanOwner({ host, findings }: Props) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Arial, sans-serif", lineHeight: 1.5, color: "#201f22" }}>
        <main style={{ maxWidth: 600, margin: "24px auto", borderTop: "4px solid #fb7024", padding: 20 }}>
          <p style={p}>You asked us to scan {host}. We found one item that we do not show on the website.</p>
          {findings.map((f) => (
            <section key={f.evidence}>
              <h2 style={{ fontSize: 19, margin: "0 0 8px" }}>{f.title}</h2>
              <p style={p}>{f.evidence}</p>
              <p style={p}>
                <strong>What to do:</strong> {f.fix}
              </p>
            </section>
          ))}
          <p style={p}>This is a possible problem. Ask the person who runs your website to confirm it. You do not have to buy anything from us to fix it.</p>
          <p style={{ ...p, fontSize: 13, color: "#6b6670" }}>
            Joseph Toney, founder, Aetheris Technology · businessforensics.tech · (317) 376-2110
            <br />
            You get this email because someone entered this address for a scan on our site.
          </p>
        </main>
      </body>
    </html>
  );
}

export const leakScanOwnerTemplate: TemplateEntry = {
  component: LeakScanOwner,
  displayName: "Private leak scan item for the website owner",
  subject: ({ host }) => `A private item from your scan of ${host}`,
  previewData: { host: "yourcompany.com", findings: [{ title: "A private key may be in your page code.", evidence: "Example only.", fix: "Cancel the key now." }] },
};
