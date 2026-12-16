import * as React from "react";
import type { TemplateEntry } from "./registry";

// Automatic reply to the person who sent a form. Only fixed text and values the
// server derived itself go in this email, so the form cannot be used to send
// someone else arbitrary content.
type Reply = {
  greeting: string;
  kind: "book" | "tools" | "score";
  bookUrl: string;
  score?: number;
  band?: string;
  gap?: string;
  gapUrl?: string;
};

const p = { margin: "0 0 14px" };
const button = {
  display: "inline-block",
  background: "#fb7024",
  color: "#111",
  padding: "12px 18px",
  borderRadius: 8,
  fontWeight: 700,
  textDecoration: "none",
};

function LeadReply({ greeting, kind, bookUrl, score, band, gap, gapUrl }: Reply) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Arial, sans-serif", lineHeight: 1.5, color: "#201f22" }}>
        <main style={{ maxWidth: 600, margin: "24px auto", borderTop: "4px solid #fb7024", padding: 20 }}>
          <p style={p}>{greeting}</p>
          {kind === "book" && (
            <>
              <p style={p}>Thanks for your enterprise training inquiry. We will review your goals.</p>
              <p style={p}>We will contact you about a short introductory call if the engagement is a fit.</p>
            </>
          )}
          {kind === "tools" && (
            <>
              <p style={p}>Thanks for your request. We will reply to you by email.</p>
              <p style={p}>While you wait, the free Owner Score takes 2 minutes and shows where decisions still depend on you: https://businessforensics.tech/owner-score</p>
              <p style={p}>Choose a paid audit if you need a diagnostic session. Payment comes before booking.</p>
            </>
          )}
          {kind === "score" && (
            <>
              <p style={p}>
                Your Owner Dependency Score: <strong>{`${score} / 100`}</strong>
                {band ? ` (${band})` : ""}.
              </p>
              {gap && (
                <p style={p}>
                  Your biggest gap: <strong>{gap}</strong>. Read more here: {gapUrl}
                </p>
              )}
              <p style={p}>Three self-checks that help at almost any score:</p>
              <ol style={{ margin: "0 0 14px", paddingLeft: 20 }}>
                <li>List the last five decisions that needed you. Give one of them to your team with a written limit.</li>
                <li>Compare your latest software bill with who used each tool last month.</li>
                <li>Pick one recent request. Check who received it, who replied and where the next step was logged.</li>
              </ol>
              <p style={p}>Want help with the first one? Review the paid audit options.</p>
            </>
          )}
          <p style={p}>
            <a href={bookUrl} style={button}>
              View engagement details
            </a>
          </p>
          <p style={{ ...p, fontSize: 13, color: "#6b6670" }}>
            Joseph Toney, founder, Aetheris Technology · businessforensics.tech · (317) 376-2110
            <br />
            You get this email because you sent a form on our site. Reply to this email to reach us.
          </p>
        </main>
      </body>
    </html>
  );
}

export const leadReplyTemplate: TemplateEntry = {
  component: LeadReply,
  displayName: "Aetheris reply to a website request",
  subject: ({ kind }) =>
    kind === "score" ? "Your Owner Score results | Aetheris" : kind === "book" ? "Enterprise training inquiry | Aetheris" : "We got your request | Aetheris",
  previewData: { greeting: "Hi Sam,", kind: "book", bookUrl: "https://businessforensics.tech/enterprise-training" },
};
