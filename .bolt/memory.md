# Project memory

## Product intent & audience

- SkillSwap: peer-to-peer skill exchange platform — users teach skills they know and learn from others.
- Functional MVP (not a static landing page): registration/login, profiles with teach/learn skills, skill discovery/search, AI-style matching with compatibility %, exchange requests, dashboard, mobile-friendly nav.
- No paid APIs or services; matching is a transparent rule-based JavaScript algorithm (must not fake AI or trained-model claims).
- Ships with 12 realistic sample members seeded so matching works on first visit.

## Brand personality & voice

- Professional startup-style, friendly and transparent; explanations written plainly (e.g., "why you match" breakdowns).

## Visual design & UX direction

- Purple, white, light lavender palette; modern typography, cards, smooth animations.
- Responsive desktop/mobile-first layout; modern navigation with active link highlighting.
- Components: member cards, match cards with percentage badges, request modal pre-filled with overlapping skills, dashboard stats.
- Avoid: fake AI responses, misleading "0%" badges for signed-out visitors.

## Decisions, constraints & rationale

- Vite + React (JavaScript, CSS), reusable component structure.
- Auth: local fallback via browser storage, with Supabase integration auto-activating when env keys are present (keyless env currently; no secrets in code). Local auth stores sessions; sign-out clears them.
- Matching scoring: exact two-way swaps highest, then category overlap, then shared learning goals; capped at 100%; each match includes a written explanation of score components.
- Signed-out users: Discover hides "match" sort option and match badges rather than showing broken data.
- Data layer in `store.js` exports `loadLocal`/`saveLocal` used by `localAuth.js`.
- 8 skill categories; users can pick or add custom skills.

## Open questions & assumptions

- Supabase keys not yet provided; assume local storage is acceptable until then.
- No backend for exchange requests in local mode — requests persist only locally.
- Assumes sample/seeded users are sufficient for demo; no real user verification (email, etc.).