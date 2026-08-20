# Design Companion

An internal AI workspace prototype for product, brand, UX, and design teams. Design Companion helps a team brainstorm layouts, write UI copy, synthesize usability feedback, and maintain a living, editable project knowledge base — all through a structured chat workspace grounded in project context.

This is a **prototype**. It ships with fictional, synthetic demo content only, runs entirely client-side against `localStorage`, and requires no API key to use.

## Features

- **Guided onboarding** — a multi-step wizard (project basics, audience & goals, platform & stage, brand voice & accessibility, constraints & design system, problem & success criteria) with skip-if-optional, helper text, and a one-click "Load sample content."
- **Session check-in** — every return visit opens a lightweight context check-in: current objective, audience, stage, constraints, open questions, and what changed since the last session, with options to continue, update context, add references, or start a new workstream.
- **Project knowledge base** — 13 structured sections (product overview, personas, JTBD, problems, objectives, goals, brand voice, UX/accessibility, platform constraints, design system, source files, assumptions, open questions), each entry tagged with a confidence level (explicit / inferred / missing) and a source. Includes "What the AI knows," "Assumptions it's making," and "What to provide next" views, plus a computed context-readiness score.
- **Four AI modes** in a three-column chat workspace (mode switcher + knowledge base + files + saved outputs on the left, chat in the center, active context + cited sources + assumptions + quick actions on the right):
  - **Ask Design Companion** — general-purpose, context-grounded Q&A.
  - **Layout Brainstorm** — page hierarchy, IA, 3 layout concepts with text wireframes, module stacks, CTA placement, states (empty/loading/success/error/edge case), accessibility notes, trade-offs, and validation questions. Concepts copy out as Markdown.
  - **UI Copy Studio** — a recommended copy variation plus alternatives, plain-language and accessibility-friendly versions, character counts, rationale, and risky wording to avoid. Handles buttons, errors, empty states, and more, with tone drawn from the project's brand voice.
  - **Feedback Synthesis** — turns raw usability notes into prioritized themes (severity × frequency × strategic importance, weights adjustable live), evidence vs. interpretation, root-cause hypotheses, recommended actions, confidence, and a stakeholder-ready summary.
- **Structured, actionable output** — every AI response includes a concise answer, rationale, assumptions, the exact knowledge-base entries used (with confidence badges), risks/open questions, and a recommended next action. Responses can be copied, edited inline, regenerated, saved as a reusable artifact, or followed up on in the same thread.
- **Dedicated feedback workspace** — paste, upload (CSV/TXT), or load a sample dataset of usability feedback; a live severity chart; an adjustable, transparent prioritization formula; a filterable raw-evidence table; and the full synthesis view.
- **Realistic demo project** — "Mesa Market," a fictional local-food marketplace, with a complete brief, a fully seeded knowledge base, and 20 synthetic usability feedback records covering discovery, filtering, availability, basket, delivery, checkout, and confirmation.
- **Privacy-first by design** — a persistent in-app notice to use only public/synthetic data, local-only storage, one-click JSON export, and a full data reset.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, React 19)
- TypeScript
- Tailwind CSS v4
- Radix UI primitives (Dialog, Tabs, Progress, Slider, Switch) wrapped in small local `components/ui` primitives (button, card, badge, input/textarea/select, skeleton, separator) — a lightweight, accessible, shadcn-style component layer
- [Zustand](https://github.com/pmndrs/zustand) with the `persist` middleware for local-first state (projects, knowledge base, chat history, saved artifacts, feedback records, settings)
- [Zod](https://zod.dev) for schema-shaped types and live-mode response validation
- Lucide icons

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables or API key are required — the app defaults to mock AI mode.

To type-check, lint, or build for production:

```bash
npx tsc --noEmit
npx eslint .
npm run build
```

## Environment variables

Copy `.env.example` to `.env.local` if you want to customize anything (optional):

| Variable | Default | Purpose |
|---|---|---|
| `AI_PROVIDER` | `mock` | `mock` or `anthropic`. Selects the default AI provider used by the `/api/ai-response` route. |
| `ANTHROPIC_API_KEY` | _(unset)_ | Only needed for live mode. Read server-side only in `src/lib/ai/provider.ts`; never sent to the browser. |
| `NEXT_PUBLIC_APP_MODE` | `demo` | Informational public flag; not used to gate any security-sensitive behavior. |

The in-app **Settings** page also has a Mock/Live toggle per browser session, which is sent as `preferredProvider` on each request and takes precedence over `AI_PROVIDER` for that request — handy for demoing the fallback behavior without restarting the server.

## How mock AI mode works

Mock mode (`src/lib/ai/`) is a deterministic, context-aware response engine — not static filler:

- `keywords.ts` extracts a "focus area" (checkout, delivery, basket, discovery, etc.) or UI element type from the user's prompt.
- `layout.ts`, `copy.ts`, and `feedback.ts` hold hand-written scenario templates for each focus area / element type / feedback theme, each parameterized by the current project's brief and knowledge base (brand voice, constraints, design-system notes, target audience, business goal, accessibility requirements).
- `context.ts` computes a context-readiness score, gaps, and improvement suggestions from the knowledge base, shared by the check-in screen, the knowledge base page, and the "Project Context" AI mode.
- `engine.ts` dispatches by mode and assembles the full `StructuredResponse` (headline, answer, rationale, assumptions, risks, next action, cited context) that every mode renders through the same `ResponseCard` component.
- `feedback.ts` also implements a small CSV parser and the transparent `Severity × Frequency × Strategic importance` prioritization model used on the Feedback page.

Because everything is template + real project data (no network calls, no randomness beyond deterministic template selection), the same input always produces the same output, and different projects/prompts produce meaningfully different results.

## How live (Anthropic) mode works

Set `AI_PROVIDER=anthropic` and `ANTHROPIC_API_KEY` (or flip the Settings toggle), and the `/api/ai-response` route (`src/app/api/ai-response/route.ts`) calls `getAiResponse` in `src/lib/ai/provider.ts`, which:

1. Builds a mode-specific system prompt and a user prompt containing the full project brief, knowledge base, and any attached feedback records / existing copy (`src/lib/ai/prompts.ts`).
2. Calls the Anthropic Messages API directly (no SDK dependency) and requests a single structured JSON object.
3. Validates and repairs the JSON response with Zod, extracting it from markdown fences if needed.
4. **Automatically falls back to mock mode** with a `fallbackReason` if the API key is missing, the request fails, or the response doesn't validate — the app always produces a usable response.

The API key never leaves the server; the client only ever talks to `/api/ai-response`.

## Data privacy and limitations

- All project data (brief, knowledge base, chat history, saved artifacts, feedback records, settings) lives only in this browser's `localStorage`, under the key `design-companion-storage`. Nothing is sent anywhere except the content of a single request to the AI response route.
- A persistent in-app notice reminds users to use only public, dummy, synthetic, or approved non-confidential information — never real customer, employee, or proprietary data.
- File "upload" is prototype-grade: full text is indexed for `.txt`, `.md`, `.csv`, and `.json`; `.pdf`, `.docx`, and images are indexed as references with an optional user-written annotation (no binary parsing library is included in this prototype).
- Every AI response is visibly labeled **AI-generated draft** and is meant to require human review before use.
- Settings → **Export project data** downloads a project's full state as JSON; **Reset all local prototype data** / **Delete project** clear local storage. There is no backend, no account system, and no external integrations (Figma, Slack, Notion, analytics, etc.).

## Project structure

```
src/
  app/
    page.tsx                        Dashboard: demo entry, new project, recent projects
    api/ai-response/route.ts        Server route: provider selection, live/mock dispatch
    project/[id]/
      onboarding/page.tsx           New project wizard
      check-in/page.tsx             Session context check-in
      workspace/page.tsx            Main 3-column AI chat workspace
      knowledge/page.tsx            Full knowledge base editor
      feedback/page.tsx             Feedback input + synthesis dashboard
      settings/page.tsx             Provider mode, privacy notice, export, reset
  components/
    ui/                             Local accessible primitives (button, card, badge, ...)
    shared/                         Cross-page pieces (badges, states, privacy notice, nav)
    onboarding/ checkin/ workspace/ knowledge/ feedback/ settings/
  lib/
    types.ts                        Core types + Zod schemas
    demo-data.ts                    Mesa Market demo project + 20 feedback records
    store.ts                        Zustand store (localStorage-persisted)
    kb-seed.ts                      Onboarding-brief -> knowledge-base seeding
    file-parsing.ts                 Client-side file intake / text extraction
    ai/                             Mock engine, prompts, provider abstraction, context scoring
```

## Known limitations / recommended next improvements

- No real PDF/DOCX text extraction (indexed as reference + manual annotation only).
- Mode is not persisted across a workspace reload (chat history and saved artifacts are; the currently-selected mode resets to "Ask" on next visit).
- No collaboration/multi-user support — state is per-browser, not shared.
- The live-mode Anthropic integration has not been exercised against a real API key in this environment; the mock-fallback path has been verified.
- A natural next step would be adding real document parsing (e.g. `pdf-parse`), IndexedDB for larger file content instead of `localStorage`, and a lightweight undo/version history for knowledge-base edits.
