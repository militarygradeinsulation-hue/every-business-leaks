import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/scans")({
 staticData: { sitemap: true },
 server: { handlers:{ GET:({request})=>marketingDocument("/scans",true,new URL(request.url).searchParams.get("report")) } },
});
