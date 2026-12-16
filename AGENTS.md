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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Pricing lives in `src/lib/pricing.ts` (pure, tested in `src/test/pricing.test.ts`); UI and the booking server function both import it, so totals never diverge.
- Fleet, places and contact numbers live in `src/lib/fleet.ts`; components never hard-code a car or price.
- Site UI lives in `src/components/site/`; shared page state (language, currency, dates, selected car, add-ons) comes from `useApp()` in `app-context.tsx`, and copy is written inline with `tr(fr, en)`.
- The 3D showroom (`showroom-scene.tsx`) is loaded with `React.lazy` behind `<ClientOnly>` because WebGL cannot render on the server; its car is a glTF model repainted in a shader, and text for hotspots is passed in as props because `<Html>` does not inherit React context.
- Booking requests are written only by `submitBookingRequest` (`src/lib/booking.functions.ts`) with the admin client; the `booking_requests` table has no visitor policies on purpose.
- Performance on phones: the 3D stage mounts after first paint, stops rendering while off screen (`active`) and drops the mirror floor on phones (`lite`); `glass` has no backdrop blur below 768px and section links jump instantly (no smooth scroll) — keep these, they are why scrolling stays fluid on mobile.
