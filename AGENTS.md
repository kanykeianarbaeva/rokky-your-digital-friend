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

- Timer/scene rules live in src/lib/pomodoro.ts with tests in src/test/pomodoro.test.ts — keeps logic testable apart from UI.
- Task, unlocked pets, bonus stars and language persist in localStorage key `rokky-state-v1`, read in useEffect — avoids SSR hydration mismatch.
- Pet list and reward odds live in src/lib/collection.ts (tested in src/test/collection.test.ts); sprites map in src/components/rokky/sprites.ts.
- AI step helper: server fn src/lib/steps.functions.ts (gateway SDK, openai/gpt-6-astra, structured JSON) — keeps prompts and key server-side.
- Step-plan progression (complete step, next active, finished) lives in src/lib/plan.ts, tested in src/test/plan.test.ts; plan persists in `rokky-state-v1` under `plan` — keeps logic testable.
- Theme (dark/light) persists in `rokky-state-v1` under `theme`; light palette is a `.light` override block in src/styles.css toggled on <html> — reuses the same tokens.
- Multi-task list (add/toggle/remove/focus, any order) lives in src/lib/tasks.ts, tested in src/test/tasks.test.ts; persists in `rokky-state-v1` under `list` — keeps logic testable.
- What a finished focus session pays lives in src/lib/reward.ts (tested in src/test/reward.test.ts); the timer pays it once per session via a `paid` ref — keeps the reward rule testable apart from UI.
- Focus lengths the user may pick live in src/lib/pomodoro.ts (`FOCUS_CHOICES`, `isFocusChoice`, tested in src/test/pomodoro.test.ts) and the pick persists in `rokky-state-v1` under `focusMin` — keeps the choice validated and restorable apart from the UI.
- Scope readable Russian UI typography through `.font-pixel:lang(ru)` and use the sans token for duration choices — fixes small glyph readability without changing Latin branding, the large timer or pixel frames.
- Keep the timed star-sky intro and bilingual guided bubbles in WelcomeBubble; match GUIDE_TARGETS to data-guide attributes for highlight and scroll — onboarding must not change timer, tasks or reward state.
