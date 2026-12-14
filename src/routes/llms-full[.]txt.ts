import { createFileRoute } from "@tanstack/react-router";
import { llmsFullTxt, textResponse } from "@/site/forensics/llms.server";

export const Route = createFileRoute("/llms-full.txt")({
  staticData: { sitemap: false },
  server: {
    handlers: { GET: () => textResponse(llmsFullTxt) },
  },
});
