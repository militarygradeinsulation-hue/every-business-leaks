import { createFileRoute } from "@tanstack/react-router";
import { llmsTxt, textResponse } from "@/site/forensics/llms.server";

export const Route = createFileRoute("/llms.txt")({
  staticData: { sitemap: false },
  server: {
    handlers: { GET: () => textResponse(llmsTxt) },
  },
});
