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

<!-- AGENT-MEMORY:BEGIN -->
- All portfolio content lives in src/content/site.ts; pages only render it (single place to edit copy).
- 3D viewer is lazy-loaded behind ClientOnly so three.js never runs during SSR.
- Measure immutable model bounds and scale its enclosing group against the initial camera; use a stable viewport height and scroll-independent canvas sizing to prevent resize feedback, with OrbitControls pinch and delta-normalized cursor-anchored wheel zoom.
- Render the home model on a full-hero transparent layer above decorations, projecting from its layout slot with camera view offsets so zoom and rotation are not clipped by the slot while the initial framing stays unchanged.
- Shared editorial layouts use Shell and semantic CSS classes in src/styles.css; route-specific selectors preserve a consistent visual system without duplicating page styles.
- Public GitHub contributions use a live ghchart image with a profile-link fallback; do not bundle a static chart or require private credentials for public activity.
- Decorative flower placements share LilyBloom and one transparent asset pointer to keep the bloom consistent across pages.
- Use router-native view transitions and intent preloading for page navigation; animate only the page content and respect reduced motion to keep the shared header stable.
<!-- AGENT-MEMORY:END -->
