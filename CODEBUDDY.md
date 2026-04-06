# CODEBUDDY.md

This file provides guidance to CodeBuddy Code when working with code in this repository.

## Development commands

- Install dependencies: `npm install`
- Start dev server: `npm run dev` (Vite on `http://localhost:5173`)
- Build for production: `npm run build` (runs `tsc && vite build`)
- Preview built app: `npm run preview`

### Linting and tests (current status)

- There is **no dedicated lint script** in `package.json`.
- Type/lint-style checks come from TypeScript strict options in `tsconfig.json`; use `npm run build` to run them.
- There is **no test framework configured** and no `*.test.*` / `*.spec.*` files in the repo.
- Running a single test is currently **not available** in this codebase.

## High-level architecture

This is a browser-only Snake game built with Vite + TypeScript + Canvas. The code is organized by responsibility and connected through a single state-update callback.

### Main runtime flow

1. `src/main.ts` bootstraps DOM (canvas, HUD, overlay, controls), creates `SnakeGame`, and wires input handlers.
2. `SnakeGame` (`src/game.ts`) owns the mutable `GameState` and runs a `requestAnimationFrame` loop.
3. Every state change calls `onStateChange` in `main.ts`, which:
   - renders canvas via `renderGame(...)` (`src/renderer.ts`),
   - updates HUD text via `updateHud(...)` (`src/hud.ts`),
   - updates overlay text/classes for IDLE/PAUSED/RUNNING/OVER.

### State model and state machine

- Core types live in `src/types.ts` (`GameState`, `GamePhase`, `Snake`, `Direction`, etc.).
- Phases: `IDLE -> RUNNING <-> PAUSED -> OVER` with restart back to `RUNNING`.
- `countdownMs` is part of `GameState`; when starting/restarting, game enters RUNNING with a 3s countdown before ticks advance movement.

### Game loop and gameplay rules

- Loop/tick orchestration is in `src/game.ts`:
  - `loop(...)` handles countdown and tick scheduling by `tickInterval`.
  - `tick()` applies queued direction, moves snake, checks food, collision, scoring, and difficulty progression.
- Supporting logic modules:
  - Movement and turn constraints: `src/snake.ts`
  - Collision checks: `src/collision.ts`
  - Food spawn/eaten logic: `src/food.ts`
  - Difficulty and speed curve: `src/difficulty.ts`
  - Initial/reset state + high-score persistence: `src/state.ts`

### Rendering/UI split

- Canvas drawing only: `src/renderer.ts` (grid, snake, food, eye direction, food pulse).
- HUD text only: `src/hud.ts`.
- CSS visuals/animations only: `src/style.css` (overlay visibility, countdown animation, end-shake animation, responsive controls).

### Input system

- Unified input setup in `src/input.ts` via `setupInput(...)`:
  - keyboard (`Arrow`/`WASD`, `Space`, `R`, `Enter`),
  - swipe gestures,
  - touch direction buttons.
- `main.ts` maps these callbacks to `SnakeGame` APIs (`setDirection`, `start`, `togglePause`, `restart`).

### Persistence and constants

- High score persists to `localStorage` key `snake_high_score` in `src/state.ts`.
- Gameplay and visual constants are centralized in `src/constants.ts` (grid size, speed map, score step, swipe threshold, colors).

## Working guidance for common changes

- Gameplay behavior changes (speed, scoring, win/lose logic): start in `src/game.ts` + supporting modules in `snake.ts` / `collision.ts` / `food.ts` / `difficulty.ts`.
- UI text/status/overlay behavior: `src/main.ts` + `src/hud.ts` + `src/style.css`.
- Visual drawing changes: `src/renderer.ts`.
- New state fields: add type in `src/types.ts`, initialize/reset in `src/state.ts`, then thread through `src/game.ts` and UI updates in `src/main.ts`.
