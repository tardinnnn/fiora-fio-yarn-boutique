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

- Purchase flow is cart → WhatsApp: orders are saved server-side by `createWhatsappOrderFn` (prices recomputed on server, status `enviado_whatsapp`), message built in `src/lib/whatsapp.ts`. Why: no online payment; frete/Pix combined by chat.
- The editorial opening uses a 2D canvas in `src/components/threads/`, with browser-independent motion rules in `motion.ts` and tests beside the existing suite. Why: one lightweight implementation replaces the old 3D intros without changing purchase logic.
- Read thread colors from CSS after hydration; run animation and browser sensors only inside effects, and pause through IntersectionObserver and page visibility. Why: SSR stays safe and offscreen animation does not waste resources.
- Keep the fixed store header visible on all pages, compensate its height in the shared main, and offset the opening by that same height. Why: the opening fills the screen without hiding navigation or covering store content.

- Keep the supplied prototype equations (per-thread random wave parameters, quadratic interpolation, delayed point reveal, spring constants and screen-aware tilt) in the editorial opening. Why: changes should preserve the approved prototype instead of substituting another motion system.
