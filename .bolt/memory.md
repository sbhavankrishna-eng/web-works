# Project memory

## Product intent & audience

- SkillSwap: peer-to-peer skill exchange platform — users teach skills they know and learn from others.
- Functional MVP: registration/login, profiles with teach/learn skills plus proficiency, learning mode, availability; skill discovery/search; rule-based matching with compatibility %; exchange requests; dashboard; mobile-friendly nav.
- No paid APIs; matching is a transparent rule-based JavaScript algorithm that must be clearly distinguished from generative AI (no fake AI responses).
- Ships with 12 realistic seeded demo members so matching works without extra registered users.
- Existing homepage is settled — upgrades must not redesign or break it.

## Brand personality & voice

- Professional startup-style, friendly and transparent; plain-language explanations ("why you match" breakdowns).

## Visual design & UX direction

- Purple, white, light lavender palette; modern typography, cards, smooth animations. Do not alter homepage theme/layout.
- Responsive desktop/mobile-first; modern nav with active link highlighting.
- Components: member cards (now showing proficiency/mode/availability), match cards with % badges, request modal pre-filled with overlapping skills, dashboard stats.
- Profile form includes searchable skill picker (typing filters instantly) with popular skills: Python, JavaScript, React, UI/UX Design, Graphic Design, Video Editing, Photography, Communication, Excel, Digital Marketing; grouped into Technology, Business & Marketing, Design & Media categories; custom skills still supported.
- Avoid: fake AI responses, misleading "0%" badges for signed-out visitors.

## Decisions, constraints & rationale

- Vite + React (JavaScript, CSS), reusable components.
- Auth: local fallback via browser storage; Supabase integration auto-activates when env keys are present (keyless currently; no secrets in code). Sign-out clears sessions. Profile data saves locally for prototype.
- New profile fields (proficiency, learning mode, availability) persisted in both Supabase schema (migration applied) and local storage via data layer.
- Matching scoring: exact two-way swaps highest, then category overlap, then shared learning goals; learning-mode compatibility and teacher proficiency (Advanced/Expert) contribute to score and written explanation; capped at 100%; mode bonus guarded to only apply when skill overlap exists (avoids near-empty matches scoring points).
- Signed-out users: Discover hides "match" sort and match badges rather than showing broken data.
- Data layer in `store.js` exports `loadLocal`/`saveLocal`, used by `localAuth.js`.
- Skill catalog shared between frontend and DB; seeded profiles updated to use "UI/UX Design" naming.
- All buttons/forms must work; "Find your skill match" and "Join SkillSwap" route to sign-up/onboarding.

## Open questions & assumptions

- Supabase keys not yet provided; local storage acceptable until then.
- No backend for exchange requests in local mode — requests persist only locally.
- Seeded demo users assumed sufficient for demos; no real user verification.