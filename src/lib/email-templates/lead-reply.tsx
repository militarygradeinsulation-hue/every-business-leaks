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
              <p style={p}>Thanks for your request. From your answers, you are a fit for a call.</p>
              <p style={p}>Pick a time with Dean now. The call is 20 minutes and free. Bring one job that still bothers you, and we will help you choose the first record to check.</p>
            </>
          )}
          {kind === "tools" && (
            <>
              <p style={p}>Thanks for your request. We will reply to you by email.</p>
              <p style={p}>While you wait, the free Owner Score takes 2 minutes and shows where decisions still depend on you: https://businessforensics.tech/owner-score</p>
              <p style={p}>If you would rather talk now, you can book a free 20-minute call.</p>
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
                  Your biggest gap: <strong>{gap}</strong>. See the fixes for it here: {gapUrl}
                </p>
              )}
              <p style={p}>Three fixes that help at almost any score:</p>
              <ol style={{ margin: "0 0 14px", paddingLeft: 20 }}>
                <li>List the last five decisions that needed you. Give one of them to your team with a written limit.</li>
                <li>Compare your latest software bill with who used each tool last month.</li>
                <li>Pick one recent request. Check who received it, who replied and where the next step was logged.</li>
              </ol>
              <p style={p}>Want help with the first one? Book a free 20-minute call.</p>
            </>
          )}
          <p style={p}>
            <a href={bookUrl} style={button}>
              Pick a time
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
    kind === "score" ? "Your Owner Score results | Aetheris" : kind === "book" ? "Pick a time for your free call | Aetheris" : "We got your request | Aetheris",
  previewData: { greeting: "Hi Sam,", kind: "book", bookUrl: "https://cal.com/aetheristechnology/dean-network-meeting" },
};
