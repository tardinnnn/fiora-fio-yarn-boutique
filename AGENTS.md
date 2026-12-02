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
- Home intro "Dentro do Novelo" lives in `src/components/novelo/`: scroll rules are pure TS in `timeline.ts` (tested in `src/test/novelo-timeline.test.ts`), per-frame state in `state.ts` (never React state), scene lazy-loaded client-only. Why: keeps the 3D tunable without touching the store pages and keeps SSR safe.
- Intro scroll uses native sticky + damped progress instead of GSAP/Lenis. Why: same scrub effect without extra libraries hijacking scroll on store pages.
- Header uses `html[data-intro]` (set only by the 3D intro) to float/hide during acts 1–4. Why: no layout gap above the pinned scene.

- The intro's illustration colors are CSS tokens read once after hydration by `readIllustrationTheme`; toon ramps, striped yarn, linear fog and inverted hulls share the same displacement. Why: one theme source prevents the organic/dark style from returning.
- Development checks access live scroll state through `window.__novelo` (installed in the hero effect), and wait for `[data-scene-ready="true"]`. Why: browser probes must inspect the rendered scene, not a freshly imported state copy.
