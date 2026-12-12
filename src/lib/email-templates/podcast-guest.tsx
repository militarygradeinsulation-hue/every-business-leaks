import * as React from "react";
import type { TemplateEntry } from "./registry";
import { inbox } from "@/site/forensics/contact";

export interface Pitch {
  name: string;
  email: string;
  story: string;
}

function GuestInquiry({ name, email, story }: Pitch) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "Arial, sans-serif",
          color: "#212024",
          lineHeight: 1.55,
        }}
      >
        <main
          style={{
            maxWidth: 580,
            margin: "24px auto",
            padding: 22,
            borderTop: "4px solid #fb7024",
          }}
        >
          <p style={{ color: "#a03c04", fontWeight: 700 }}>
            The ExtraOrdinary Podcast
          </p>
          <h1 style={{ fontSize: 24, margin: 0 }}>Guest inquiry from {name}</h1>
          <p>
            <a href={`mailto:${email}`}>{email}</a>
          </p>
          <h2 style={{ fontSize: 17 }}>What they want to share</h2>
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {story}
          </p>
          <hr />
          <p style={{ fontSize: 14 }}>
            Reply to this email to contact the guest.
          </p>
        </main>
      </body>
    </html>
  );
}

export const guestTemplate: TemplateEntry = {
  component: GuestInquiry,
  displayName: "Podcast guest inquiry",
  subject: ({ name }) => `Podcast guest inquiry | ${name}`,
  to: inbox,
  previewData: {
    name: "Sample guest",
    email: "guest@example.com",
    story: "I want to share the call that changed how I run my business.",
  },
};
