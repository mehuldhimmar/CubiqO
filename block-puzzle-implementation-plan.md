# Block Puzzle Game – Step-by-Step Implementation Plan

Derived from `block-puzzle-functional-requirements-user-stories.md` (26 functional requirements, 15 user stories).

Targets this repo: **CubiqO** – React Native CLI 0.87.1, TypeScript, Yarn, Jest 29.

## How to use this plan

- Work through the **Phases 0 → 12 in order**. Every phase builds on the previous one.
- Each phase lists: goal, files to create, key logic, related requirements, and a verification step.
- After each phase, run the verification command before moving on. Never proceed past a red check.
- Keep the **game engine pure TypeScript** (`src/engine/`) with zero React/React Native imports. The UI layer (`src/ui/`) only calls engine functions and renders state.
- Add tests for the engine at each phase using Jest (`npm test`). UI is verified on a device/emulator via `npm run android` or `npm run ios`.

---

## Phase 0 – Prerequisites & Setup

**Goal:** Confirm tooling works before writing game code.

1. Confirm the app builds and boots on your target device/emulator:
   ```sh
   npm run android   # or: npm run ios
   ```
   You should see the default React Native template screen.
2. Confirm tooling:
   ```sh
   npm test          # default template test passes
   npm run lint      # no errors
   ```
3. Install the runtime libraries used later in this plan:
   ```sh
   yarn add @react-native-async-storage/async-storage react-native-gesture-handler react-native-reanimated react-native-haptic-feedback
   ```
   Link native modules per the library docs (reanimated requires a rebuild: `npm run android` / `npm run ios` again, and its Babel plugin in `babel.config.js`).
4. Create the `src/` folder structure (create directories even if empty):
   ```
   src/
     engine/     # pure TypeScript game logic + unit tests
     storage/    # persistence (AsyncStorage wrappers)
     audio/      # sound + haptics adapters
     hooks/      # React hooks bridging engine & UI
     ui/components/
     ui/screens/
   ```

**Acceptance:** Template app boots, test/lint pass, new deps install without errors.

---

## Phase 1 – Game Data Types & Models (FR-004, FR-003)

**Goal:** Define every data structure the engine will use.

Files:
- `src/engine/types.ts` – all shared types.
- `src/engine/constants.ts` – all configurable values.

Key types to define:

```ts
export interface BoardCell {
  column: number;
  row: number;
}

export type Board = (0 | 1)[];               // length 64, index = row * BOARD_SIZE + column

export interface ShapeDefinition {
  id: string;          // unique identifier              (FR-004)
  cells: BoardCell[];  // 1+ connected cells             (FR-004)
  width: number;
  height: number;
}

export type ShapeId = { id: string; rotation: number };  // if rotation is supported

export type PlacedBlock = { definition: ShapeDefinition; origin: BoardCell };

export interface GameState {
  board: Board;                        // 8x8 grid            (FR-003)
  score: number;
  bestScore: number;
  combo: number;
  highestCombo: number;
  availableBlocks: ShapeDefinition[];  // always 0..3          (FR-005)
  status: 'active' | 'gameOver';
}

export const BOARD_SIZE = 8;                                   // FR-003
export const BLOCKS_PER_SET = 3;                               // FR-005
export const LINE_CLEAR_POINTS = { 1: 100, 2: 250, 3: 450, 4: 700 }; // FR-014
export const COMBO_BONUS = { 1: 0, 2: 0.25, 3: 0.5, 5: 1.0 };  // FR-016 (5+ -> 100%)
export const SCORE_MODE = 'cells-per-block';                   // FR-013 selection
```

**Acceptance:** `npm run lint` and `npx tsc --noEmit` pass. No custom types live in UI files.

---

## Phase 2 – 8×8 Board Engine (FR-003, FR-010, FR-011)

**Goal:** Pure functions to create and mutate the board.

Files:
- `src/engine/board.ts`
- `src/engine/board.test.ts` (tests)

Functions:
- `createEmptyBoard(): Board` – 64 zeroes.
- `indexOf(row, column): number` – `row * 8 + column`.
- `isInsideBoard(cell): boolean` – rejects out-of-bounds (FR-003).
- `setCell(board, row, column)` / `removeCell(board, row, column)`.
- `getRow(board, row): number[]` / `getColumn(board, column): number[]`.

Rules to test:
- Board is exactly 64 cells, 8 rows of 8 (FR-003).
- Out-of-bounds cells are rejected (FR-003).
- An occupied cell cannot be overwritten (FR-003).

**Acceptance:** `npm test` – board tests green; `npx tsc --noEmit` green.

---

## Phase 3 – Block Shape Definitions (FR-004)

**Goal:** A reusable, data-driven shape library. Core logic must never change to add shapes.

Files:
- `src/engine/shapes.ts`
- `src/engine/shapes.test.ts`

Create definitions for **all** initial categories (FR-004), each with a unique `id`:
- single cell (`1x1`)
- horizontal line (2, 3, 4… up to width 8)
- vertical line
- 2×2 square
- L-shape (all 4 rotations)
- T-shape (all 4 rotations)

Shape IDs must be deterministic (e.g. `'t-right'`, `'l-tl'`).

Helper you may need:
- `rotateShape(definition, times): ShapeDefinition` – only if rotation is baked in at generation time.

Testing:
- Every shape has ≥1 connected cell (FR-004).
- `width`/`height` match the cell extents.
- All IDs are unique (FR-004).

**Acceptance:** `npm test` – shape tests green.

---

## Phase 4 – Block Set Generation & Random Selection (FR-005)

**Goal:** Pick exactly 3 blocks per set from the library.

Files:
- `src/engine/generator.ts`
- `src/engine/generator.test.ts`

Functions:
- `generateBlockSet(rng?: () => number): ShapeDefinition[]` – returns exactly `BLOCKS_PER_SET` shapes (FR-005).
- `pickRandomShape(availableShapeIds?)` – optionally bias toward small shapes early / large shapes later (configurable; keep simple first, refine in Phase 14).

Rules:
- A new game starts with 3 generated blocks (FR-005).
- A new set is only generated **after all 3 are placed** (FR-005, FR-017) – enforce in the game orchestration (Phase 9), not here.
- Blocks must come only from the configured library (FR-005).

**Acceptance:** `npm test` green. Output always contains exactly 3 shapes.

---

## Phase 5 – Placement Validation (FR-007, FR-008)

**Goal:** Decide whether a block can drop on a given anchor cell.

Files:
- `src/engine/placement.ts`
- `src/engine/placement.test.ts`

Functions:
- `canPlace(board, block: ShapeDefinition, origin: BoardCell): boolean`
  - every block cell must be inside the 8×8 board (FR-008.1)
  - every target cell must be empty (FR-008.2)
- `placeBlock(board, block, origin): Board` – occupies cells only after a successful placement (FR-009).

Rules to test (FR-008 acceptance criteria):
- Partially overlapping placement → invalid.
- Block extending past the right/bottom edge → invalid.
- Invalid placement **does not mutate** the board (return unchanged board / throw).
- Block over an occupied cell → invalid.

**Acceptance:** `npm test` green.

---

## Phase 6 – Line Detection & Clearing (FR-010, FR-011, FR-012)

**Goal:** After a placement, find and clear all completed rows/columns as one move.

Files:
- `src/engine/lines.ts`
- `src/engine/lines.test.ts`

Functions:
- `getFullRows(board): number[]`
- `getFullColumns(board): number[]`
- `getFullLines(board): { type: 'row'|'column'; index: number }[]`
- `clearLines(board, fullRows, fullColumns): Board`

Rules:
- A row is full when all 8 cells are occupied (FR-010).
- A column is full when all 8 cells are occupied (FR-011).
- **All** completed lines are detected before any clearing begins (FR-012).
- Rows and columns are cleared together in the same move; the count is passed to scoring as a single value (FR-012).

Testing: full row clears; full column clears; simultaneous row + column clears; a single placement that clears 2 rows + 1 column reports `3` lines.

**Acceptance:** `npm test` green.

---

## Phase 7 – Score & Combo System (FR-013 → FR-016)

**Goal:** Scoring formulas and combo tracking.

Files:
- `src/engine/scoring.ts`
- `src/engine/combo.ts`
- `src/engine/scoring.test.ts`
- `src/engine/combo.test.ts`

Functions:
- `placementScore(block): number` – number of cells in the placed block (FR-013).
- `lineClearScore(linesCleared): number` – from the `LINE_CLEAR_POINTS` table (FR-014).
- `comboBonus(combo): number` – lookup from `COMBO_BONUS` (FR-016): combo 2 → +25%, combo 3 → +50%, combo 5+ → +100%.
- `totalMoveScore(block, linesCleared, comboAfterMove): number`.

Combo rules (FR-015):
- Placement clears ≥1 line → combo +1.
- Placement clears 0 lines → combo resets to 0.
- Current combo is surfaced for the UI (FR-015).

All constants must be configurable and read from `constants.ts` (FR-014, FR-016).

**Acceptance:** `npm test` green. Verify the table values 1→100, 2→250, 3→450, 4→700, and combos 2/3/5+ bonuses.

---

## Phase 8 – Game Orchestration (FR-001, FR-007, FR-017, FR-018, FR-019, FR-023)

**Goal:** One pure `createGame` module that ties engine pieces together and emits a new `GameState` per move. The UI calls exactly these functions.

Files:
- `src/engine/game.ts`
- `src/engine/game.test.ts`

Functions (each returns a fresh `GameState` – functional, no mutation):
- `startNewGame(): GameState`
  - clears board, score = 0, combo = 0, generates 3 blocks, status `active` (FR-023).
  - does **not** reset best score (FR-023).
- `applyMove(state, blockIndex, origin): GameState`
  1. validate placement (Phase 5) → return unchanged state if invalid (FR-008).
  2. place block, remove it from the tray (FR-009).
  3. detect + clear all full lines in one action (FR-012).
  4. compute placement score + line-clear score + combo bonus; update combo (FR-013→016).
  5. if all 3 blocks placed → generate a new set (FR-017).
  6. run game-over detection (Phase 8 helper below).
  7. update `highestCombo` and `bestScore`.
- `hasAnyValidMove(state): boolean` – scan every tray block × every anchor cell with `canPlace` (FR-018).
  - game over **only** when no remaining block has ≥1 valid placement (FR-018).
- `checkGameOver(state): GameState` – sets `status: 'gameOver'`.

Testing (FR-017, FR-018):
- New set is generated only after all 3 blocks are placed.
- Game does not end while ≥1 available block can still be placed.
- Game ends exactly when all remaining blocks have zero valid placements, across **all** shapes.
- A state with a filled board but no room for any tray block → `gameOver`.

**Acceptance:** `npm test` green for the full Engine suite. The UI can now render and play the game only from `GameState`.

---

## Phase 9 – React Native Game UI (FR-002, FR-003, FR-005, FR-006, FR-019)

**Goal:** Render the game from `GameState`, with no game rules in this layer.

Files:
- `src/ui/screens/HomeScreen.tsx` – Play/New Game, Continue (only if saved), Best Score, Settings (FR-002).
- `src/ui/screens/GameScreen.tsx` – the play scene.
- `src/ui/screens/GameOverScreen.tsx` – final score, best score, highest combo, Play Again / Home (FR-019).
- `src/ui/screens/SettingsScreen.tsx` – sound + haptics toggles (FR-024, FR-025).
- `src/ui/components/Board.tsx` – 8×8 grid of empty/occupied cells (FR-003).
- `src/ui/components/Cell.tsx` – single cell view with state styling.
- `src/ui/components/BlockTray.tsx` – 3 slots (FR-005).
- `src/ui/components/BlockPiece.tsx` – a draggable rendered shape.
- `src/ui/components/ScorePanel.tsx` – score, combo, best score (FR-015, FR-020).
- `src/ui/navigation/AppNavigation.tsx` – lightweight state-based navigation (screen enum), since a router lib is not required by the MVP. React Navigation may be added later; keep navigation history-independent so active game state is never lost (FR-002).

Rules:
- Board renders exactly 8×8 (FR-003).
- Exactly 3 blocks in the tray at the start of each set (FR-005); used blocks disappear (FR-005, US-003).
- Selecting a block gives visual feedback; only unused blocks are selectable (FR-006).
- Game Over screen shows final score, best score, highest combo (FR-019).

**Acceptance:** Manual device check – home renders, game board renders, blocks appear in tray. (Dragging comes in Phase 10.)

---

## Phase 10 – Drag & Drop with Placement Preview (FR-006, FR-007, FR-009)

**Goal:** Gesture-driven placement with live validity preview.

Add `react-native-gesture-handler` + `react-native-reanimated` gestures (as installed in Phase 0).

Files:
- `src/ui/components/BlockPiece.tsx` (extend) – pan gesture, block follows finger (FR-007).
- `src/ui/components/Board.tsx` (extend) – highlight the anchor cell / tile under the finger and render the block ghost at that origin.
- `src/hooks/usePlacementPreview.ts` – converts finger → anchor cell, calls `canPlace` from `src/engine/placement.ts` for live validity.

Behavior:
- Valid placement → green/valid preview style (FR-007).
- Invalid placement → red/invalid preview style (FR-007).
- Release on invalid location → block returns to its tray slot (FR-007).
- Release on valid location → `applyMove(state, blockIndex, origin)` and update UI (FR-009).
- Cross-component state: keep `state`, `selectedBlockIndex`, `dragOrigin` in a single `useGame` hook (Phase 11) so the board, tray, and score stay in sync.

**Acceptance:** Manual test – drag a block onto the board; valid spots highlight; invalid spots warn; invalid releases snap back; valid releases place the block and consume the tray slot.

---

## Phase 11 – Game State Hook, Animations & Polish (FR-006, FR-007, FR-015)

**Goal:** Centralize engine↔UI bridging and add feel.

Files:
- `src/hooks/useGame.ts` – holds the current `GameState` + `selectedBlockIndex`, exposes:
  - `startNewGame()`, `continueGame()`, `onPlace(blockIndex, origin)`, `onSelect(blockIndex)`.
  - On every `applyMove`, also trigger **autosave** (Phase 12) and persist the new best score.
- `src/ui/components/board` animations with Reanimated:
  - cell fill animation on placement.
  - line-clear collapse/fade.
  - block snap-back tween on invalid release.
- Score update animations and combo counter pulse (FR-015).

**Acceptance:** Animations play on placement, clearing, and snap-back; combo increments/decrements visually; game state remains correct after every animated transition.

---

## Phase 12 – Local Persistence: Save/Resume, High Score & Settings (FR-001, FR-020 → FR-023, FR-024, FR-025)

**Goal:** Everything persists locally via AsyncStorage. No backend (MVP scope).

Files:
- `src/storage/keys.ts` – storage key constants.
- `src/storage/gameSave.ts` – serialize/deserialize `GameState`.
  - `saveGame(state)` – after every successful placement (FR-021).
  - `loadGame(): GameState | null` / `clearSave()`.
  - Saved payload: board, current score, available blocks, combo count, current game status (FR-021).
  - Restore must reproduce identical board/score/blocks/combo (FR-022, US-002).
- `src/storage/highScore.ts`
  - `loadBestScore()` / `saveBestScore(score)` – persists across app close & device restart (FR-020).
  - Best score is **never** reset by a new game (FR-023).
- `src/storage/settings.ts`
  - `loadSettings()` / `saveSettings()` for sound + haptics booleans (FR-024, FR-025).

App launch flow (FR-001):
1. Initialize local data.
2. `loadGame()` → if a valid unfinished game exists, enable **Continue Game** on Home (FR-002).
3. Otherwise the player starts fresh.

Home screen rules (FR-002):
- Continue Game hidden when no active save exists.
- Starting New Game initializes an empty board.
- Navigating between screens must never lose the in-memory active game (keep it in the `useGame` hook above screen state).

**Acceptance:** Play, kill the app, relaunch → Continue restores board/score/blocks/combo (FR-022, US-002). Kill the app then relaunch → best score intact (FR-020). Toggling sound/haptics survives restart (FR-024/FR-025).

---

## Phase 13 – Sound & Haptic Feedback (FR-024, FR-025)

**Goal:** Make feedback configurable and tied to settings.

Files:
- `src/audio/sound.ts` – plays placement/clear/game-over sounds. Respects the stored sound setting (FR-024). Audio must be short local assets (start with a bundled `.mp3`; do not stream).
- `src/audio/haptics.ts` – wraps `react-native-haptic-feedback`; respects the stored haptic setting (FR-025).
- `src/audio/feedback.ts` – orchestrates sound+haptics calls at the right moments: block picked, placed, line cleared, game over.

Settings screen toggles call `saveSettings` and immediately affect feedback (FR-024, FR-025). Since sounds are local and no network is needed, offline behavior is guaranteed (FR-026).

**Acceptance:** Sounds/haptics play on moves; disabling each in Settings stops it immediately and the preference persists.

---

## Phase 14 – Offline Confirmation, Testing & Polish (FR-026)

**Goal:** Prove the MVP fully offline and harden the gameplay loop.

1. **Offline test (FR-026):** enable **Airplane Mode** on the device and verify every MVP feature works: board, block generation, scoring, combo, high score, save/resume, settings. No network calls anywhere in code (no `fetch`/`axios`).
2. **Balance pass:** tune shape generation weights (early small blocks, later large ones) in `src/engine/generator.ts` for a good difficulty curve.
3. **Full test suite:** run and keep green:
   ```sh
   npm test
   npm run lint
   npx tsc --noEmit
   ```
4. **Edge-case sweep:**
   - Place a block that completes a row and column simultaneously (FR-012).
   - Fill the board leaving no tray block placeable → Game Over (FR-018).
   - Kill the app mid-game on all screens → resume works (FR-022).
   - Invalid drags never mutate state (FR-008).
5. **Optional quality items** (only after everything above is green): animations easing, sound on remain-for-later, iOS platform check, app icon/splash.

**Acceptance:** All of the above passes on a device with no network. Full test/lint/typecheck suite green.

---

## Traceability Matrix

| Requirement | Where it is implemented |
|---|---|
| FR-001 App launch flow | `src/storage/gameSave.ts`, `src/ui/screens/HomeScreen.tsx` (Phase 12) |
| FR-002 Home screen | `src/ui/screens/HomeScreen.tsx` (Phase 9, 12) |
| FR-003 8×8 board | `src/engine/board.ts`, `src/ui/components/Board.tsx` (Phases 2, 9) |
| FR-004 Shape library | `src/engine/shapes.ts` (Phase 3) |
| FR-005 Block set generation | `src/engine/generator.ts`, tray (Phases 4, 9) |
| FR-006 Block selection | `src/ui/components/BlockTray.tsx`, `src/hooks/useGame.ts` (Phases 9, 11) |
| FR-007 Drag & drop preview | `src/ui/components/BlockPiece.tsx`, `src/hooks/usePlacementPreview.ts` (Phase 10) |
| FR-008 Placement validation | `src/engine/placement.ts` (Phase 5) |
| FR-009 Block placement | `src/engine/game.ts applyMove` (Phase 8) |
| FR-010 Row detection | `src/engine/lines.ts` (Phase 6) |
| FR-011 Column detection | `src/engine/lines.ts` (Phase 6) |
| FR-012 Multi-line clearing | `src/engine/lines.ts` (Phase 6) |
| FR-013 Placement score | `src/engine/scoring.ts` (Phase 7) |
| FR-014 Line-clear score | `src/engine/scoring.ts` + `constants.ts` (Phases 1, 7) |
| FR-015 Combo tracking | `src/engine/combo.ts`, `src/ui/components/ScorePanel.tsx` (Phases 7, 9) |
| FR-016 Combo bonus | `src/engine/combo.ts` (Phase 7) |
| FR-017 New block set | `src/engine/game.ts applyMove` (Phase 8) |
| FR-018 Available-move detection / game over | `src/engine/game.ts hasAnyValidMove` (Phase 8) |
| FR-019 Game over screen | `src/ui/screens/GameOverScreen.tsx` (Phase 9) |
| FR-020 High score | `src/storage/highScore.ts` (Phase 12) |
| FR-021 Autosave | `src/storage/gameSave.ts` (Phase 12) |
| FR-022 Resume | `src/storage/gameSave.ts`, Home (Phases 8, 12) |
| FR-023 New game | `src/engine/game.ts startNewGame` (Phase 8) |
| FR-024 Sound setting | `src/audio/sound.ts`, `src/storage/settings.ts` (Phases 12, 13) |
| FR-025 Haptic setting | `src/audio/haptics.ts`, `src/storage/settings.ts` (Phases 12, 13) |
| FR-026 Offline support | verified end-to-end (Phase 14) |
| US-001 … US-015 | covered by their corresponding FR entries above |

## Definition of Done (whole MVP)

1. `npm test`, `npm run lint`, `npx tsc --noEmit` all pass.
2. Playable loop on an Android device: Start → place → clear → score → combo → game over → play again.
3. Save/resume survives an app kill; best score and settings persist across restarts.
4. Entire MVP works in Airplane Mode.
5. Game engine is pure TypeScript with no React imports (per Architecture Principle).