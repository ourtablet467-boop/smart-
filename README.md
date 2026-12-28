# REALITY QUEST — Real-World Intelligence Academy

Bilingual (**Bengali / English**), mobile-first, 3D learning platform combining **Practical Intelligence**, **Social & Psychological Intelligence**, and **Intellectual Presence**.

## Implemented Features (Milestone 02)

- **3D Neighbourhood & First Shop Visit (`ExploreWorldView`)**: Direct Three.js WebGL scene (`Rahim Store`) with collision bounds, interior shelf/counter landmarks, branching dialogue tree, validated product selection, strict 8-objective mission gating, honest rule-based assessment, idempotent XP, and active session resume/restart.
- **Smart Room Alpha (`University Seminar`)**: Playable 3D seminar room with **3 distinct clickable seated NPCs** (*Professor Karim*, *Nadia*, *Tanvir*), 9-stage monotonic state machine, 4-part structured argument builder, optional live Gemini NPC & qualitative feedback separated from rule-based scoring, and 6-dimension transparent assessment.
- **10-Stage Skill Learning Player (`U1-S04`)**: Complete learning path for *Questioning & Follow-up Techniques* with interactive SVG conversation map, 7 concepts, guided practice, simulation, challenge, safe optional real mission note, mastery test, reflection, adaptive test linking to Smart Room, persistent resume, and idempotent XP.
- **Upgraded Patrick Jane Lab (`AI Lab`)**: Reusable `ObservationScenario` covering scene context, relevant detail selection, `FACT` / `OBSERVATION` / `INFERENCE` / `HYPOTHESIS` classification, follow-up question choice, alternative explanations, uncertainty & ethics reminders, and accuracy-gated XP (`>= 50%`).
- **Curriculum Registry**: 10 Intelligence Universes and 100 unique skill IDs (`U1-S01` .. `U10-S10`). Only implemented experiences are marked `available`; unbuilt items are honestly labeled `in_development` or `planned`.

## Persistence & AI Status

- **Guest Mode (`localStorage`)**: Active using schema `v2` (`reality_quest_profile_v2`) with automatic `v1` → `v2` migration and raw backup preservation on malformed data.
- **Firebase Auth / Firestore**: **Not yet implemented** in this build (even if `VITE_FIREBASE_*` env vars are present).
- **Gemini API**: Optional server-side proxy (`server.ts`) reading `GEMINI_API_KEY` and configurable `GEMINI_MODEL`. Includes per-IP rate limiting (20 req/min), 18s timeout, and honest status reporting (`unavailable` / `key_configured` / `live_verified`). Deterministic dialogues remain fully playable when Gemini is unavailable.

## Environment Variables

See `.env.example` (never commit secrets):

- `GEMINI_API_KEY` — optional server-side key for live NPC roleplay and qualitative argument feedback.
- `GEMINI_MODEL` — optional server-side model override (defaults to `gemini-helium`).
- `APP_URL` — runtime hosting URL.

## Commands

```bash
npm run dev      # Start Express + Vite dev server on port 3000
npm run test     # Run unit & regression test suite (src/game/core.test.ts)
npm run lint     # TypeScript type-check (tsc --noEmit)
npm run build    # Production Vite build
```

## Architecture

- `src/game/` — pure TypeScript domain engines (`missionEngine.ts`, `smartRoomEngine.ts`, `progressionEngine.ts`, `worldLayout.ts`, `core.test.ts`)
- `src/world/` — direct Three.js scenes (`NeighbourhoodScene.tsx`, `SmartRoomScene.tsx`, `models.ts`, `textures.ts`, `sceneUtils.ts`)
- `src/data/` — bilingual curriculum, shop mission, Smart Room seminar, `U1-S04` course, translations, and observation scenario
- `src/services/` — schema-v2 `localStorage` persistence & AI proxy client
- `src/components/` — 6-section academy views + full-screen `SmartRoomModal` & `SkillLearningPlayer`
- `server.ts` — Express server with hardened Gemini routes & Vite middleware
