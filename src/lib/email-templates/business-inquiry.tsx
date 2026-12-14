import * as React from "react";
import type { TemplateEntry } from "./registry";
import { inbox } from "@/site/forensics/contact";

type Inquiry = {
  name: string;
  email: string;
  topic: string;
  message: string;
  company?: string;
};

function BusinessInquiry({ name, email, company, topic, message }: Inquiry) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "Arial, sans-serif",
          lineHeight: 1.5,
          color: "#201f22",
        }}
      >
        <main
          style={{
            maxWidth: 600,
            margin: "24px auto",
            borderTop: "4px solid #fb7024",
            padding: 20,
          }}
        >
          <p style={{ color: "#963b0e" }}>Aetheris Technology</p>
          <h1 style={{ fontSize: 24 }}>{topic}</h1>
          <p>
            {name}
            {company ? " · " + company : ""}
            <br />
            <a href={"mailto:" + email}>{email}</a>
          </p>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {message}
          </p>
          <hr />
          <p>Reply to this email to contact {name}.</p>
        </main>
      </body>
    </html>
  );
}

export const inquiryTemplate: TemplateEntry = {
  component: BusinessInquiry,
  displayName: "Aetheris business inquiry",
  subject: ({ topic, name }) => `Aetheris | ${topic} | ${name}`,
  to: inbox,
  previewData: {
    name: "Sample owner",
    email: "sample@example.com",
    topic: "Margin Leak Audit",
    message: "Can we check the change orders on one job?",
  },
};
