<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- The homepage and three guides serve HTML from src/site/forensics/ with static assets in public/forensics/. Keep the original WebGL portfolio at /archive outside the public sitemap.
- Generate sitemap URLs from explicit staticData.sitemap route decisions using the versioned helper and server handler, so new public pages follow routing without maintaining a separate URL list; omit lastmod without authoritative page-specific dates.
- Resolve legacy and modern entities subpaths to concrete ESM files before the root alias in Vite, so email rendering and HTML parsers bundle without nonexistent dependency paths.
- Keep SEO analysis in server-only helpers behind a separate encrypted administrator session; client portal access never authorizes AI spending or search analysis.
- Validate separate query/page CSV exports and structured AI output with shared schemas; never infer query-to-page joins or indexing status from independent exports.
- Use the generated AI Gateway SDK model declarations and server-side Responses calls for SEO recommendations; never expose credentials or call providers from the browser.
- App email transport prefers the linked Gmail connector (GOOGLE_MAIL_API_KEY) when present; EMAIL_TRANSPORT overrides. Why: the workspace has no verified Lovable sender domain for this project.
- Entity kit (AEO/GEO): Joseph's public strings live once in content.ts `entity` (title, who, inventor, hook, proof, origin, canonical facts, coined terms, sameAs) and are reused word for word by /who-is-joseph-toney (ProfilePage + FAQPage + DefinedTermSet + ScholarlyArticle AIFM), the homepage Person, llms.txt and learn bylines. Joseph's Person @id is https://josephtoneymsbaibm.com/#person on every site. Retired claims (3,000+ businesses, Chaos Theory Forensics, Quantum Brain, IQ/personality types) stay off public pages; /learn/chaos-theory-forensics 301s to /learn/business-forensics. Why: AI answer engines trust a fact when sources repeat it exactly.
