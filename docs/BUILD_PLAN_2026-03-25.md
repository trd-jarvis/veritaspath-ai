# VeritasPath AI — Milestone 1 Build Plan (2026-03-25)

## Repo audit
- Actual Next.js app lives in `veritaspath-ai/` inside the repo root.
- Current state was mostly starter scaffold (`src/app/page.tsx`) plus unrelated static marketing artifacts in `public/`.
- No verified AI orchestration layer exists.
- No simulator/player exists.
- No red-flag routing or compliance logging exists.
- No env contract exists for xAI + Gemini.

## Milestone 1 objective
Ship a credible production foundation that replaces the starter experience and proves the core user journey:
1. Premium homepage shell
2. Real simulator skeleton
3. Red-flag emergency detection path
4. xAI + Gemini provider contract / orchestration abstraction
5. Verified build + lint + git milestone

## Deliverables in this milestone
- Replace starter homepage with product-grade landing experience
- Add `/simulator` experience with guided intake flow
- Add red-flag evaluation using local safety heuristics plus provider abstraction hooks
- Add `/api/redflag/log` endpoint for compliance event logging
- Add environment validation / contract for xAI and Gemini credentials
- Add implementation log under `logs/`

## Architecture decisions
- Keep milestone 1 database-free to avoid fake production persistence.
- Red-flag logs append to a local NDJSON file under `logs/` until Prisma/Postgres arrives in a later phase.
- AI orchestration is introduced as a real fetch-based provider layer with graceful unavailable responses when keys are absent.
- Homepage and simulator use real product messaging and disclaimers; no placeholder demo copy.

## Deferred to next milestone
- Prisma schema + PostgreSQL persistence
- Attorney path builder with versioning
- Dossier/PDF generation
- Sponsored directory fed by database
- Payments / sponsorship checkout
- Analytics dashboard and A/B reporting

## Verification standard
Do not mark milestone complete until:
- `npm run lint` passes
- `npm run build` passes
- changes are committed to git with milestone message
