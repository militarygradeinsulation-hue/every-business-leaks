import { createFileRoute } from "@tanstack/react-router";
import { InvestigationExperience } from "@/components/forensic-preview/InvestigationExperience";
import "@/components/forensic-preview/investigation.css";

export const Route = createFileRoute("/investigate")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Forensic Investigation Preview | Aetheris Technology" },
      {
        name: "description",
        content: "Explore a design preview of Aetheris Business X-Ray, missing information triangulation and evidence-led financial scenarios.",
      },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Aetheris Forensic Investigation Preview" },
      {
        property: "og:description",
        content: "A branch-only design preview using clearly labeled historical data and interactive sample workflows.",
      },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap",
      },
    ],
  }),
  component: InvestigationExperience,
});
