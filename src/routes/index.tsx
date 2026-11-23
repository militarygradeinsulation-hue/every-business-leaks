import { createFileRoute } from "@tanstack/react-router";
import { InvestigationExperience } from "@/components/forensic-preview/InvestigationExperience";
import "@/components/forensic-preview/investigation.css";

/**
 * IMPORTANT: Preview branch only.
 * The original homepage is preserved at /original, and main is untouched.
 * Making / show the design ensures the visual changes appear in the editor preview.
 */
export const Route = createFileRoute("/")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Every Business Leaks | Forensic Investigation Preview" },
      { name: "description", content: "Aetheris interactive Business X-Ray, evidence review, missing-information triangulation and financial scenario design preview." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Every Business Leaks | Investigation Preview" },
      { property: "og:description", content: "Explore the redesigned Aetheris forensic investigation interface." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap" },
    ],
  }),
  component: InvestigationExperience,
});
