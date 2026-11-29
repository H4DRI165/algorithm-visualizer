# Algorithm Visualizer: Project Documentation

Version 0.5 · Draft · Updated November 29, 2026

> **Change summary (0.4 → 0.5).** Phases 0 to 15 are built. This version records the folder restructure and cleanups done after 0.4: screens, `game/` and `hooks/` are grouped by feature, shared test helpers moved to `src/test/`, the duplicate explanation file and the unused `BoxEditor` were removed, and the copied `seeded()` test helpers now use `seededRng`. No game rules changed. Items marked **(decided)** were open questions in earlier versions.

## 1. Overview (edits only)

- Game types: all four are **built** (Be the algorithm, Predict, Beat the algorithm, Race).
- Progress systems: levels with 1 to 3 stars (18 levels), Arcade with personal best, **7 badges (derived from progress, not stored)**.
- Algorithm categories: sorting has bubble, selection, insertion. Merge, quick, heap, searching and pathfinding are still planned.
- Extra screens beyond 0.3: Free practice, shareable challenge links, About the sorts (charts).
- Code listings in three languages: TypeScript, Python, Java.

## 2. Key Decisions (additions)

- **Listings per language.** Each algorithm exposes `listing(order, lang)`. TypeScript, Python and Java listings exist. The chosen language is a global setting (`code/language.ts`, `localStorage`, `useSyncExternalStore`).
- **Badges are derived.** `levels/badges.ts` computes them from stars and best Arcade score. The `badges` array in saved progress is kept for compatibility but unused.
- **Hints cost 5 points** (never lives or stars). **(decided)**
- **Predict distractors are deterministic.** Wrong options come from nearby or flipped steps, and the answer sits in slot `cursor % 3`. **(decided)**
- **Race compares operations** (comparisons + swaps), and a tie is a valid answer. **(decided)**
- **Tutor.** After a wrong answer the code panel highlights the line that explains the right answer (`game/views/tutor.ts`).
- **Folders are grouped by feature. (decided)** Screens, `game/` and `hooks/` are split into subfolders so no folder holds dozens of files.
- **Tests sit next to the code they test. (decided)** No separate `tests/` mirror. Shared test helpers live in `src/test/`. A test that covers several modules or screens stays in the parent folder of those modules.
- **No `index.ts` barrel files.** Imports point directly at the file, which avoids extra indirection and circular imports.
- **One source for algorithm text.** Explanations live in `algorithms/registry.ts` only. The About screen and the in-game About panel both read `algorithm.explanation`.
- **No custom-values editor.** `BoxEditor` was removed. Box values come from presets, levels or validated share links.

## 3. Screens

1. **Level map:** winding path of 18 levels, world labels, trophy room, Free practice, Arcade, About the sorts, reset progress.
2. **Level screen:** picks Play, Predict, Beat or Race by `level.mode`.
3. **Play / Predict:** board, HUD (lives, score, streak, hint), prompt, code panel with language tabs and variables, tutor note.
4. **Beat:** click-to-swap `PickBoard`, swap counts versus the algorithm.
5. **Race:** two panels, guess, shared playback clock, "Skip to result".
6. **Watch:** playback controls, timeline, step log, About panel, code and variables. Opened by hints and "Watch replay".
7. **Arcade:** endless rounds, lives and score carry over, best score saved.
8. **Practice:** pick algorithm, order, preset and size. Share as a challenge link.
9. **Challenge:** opens a validated `#algo=...&values=...` link.
10. **About:** animated mini sorts, complexity chips, scaling line chart, shape bar chart (accessible data tables included). Text comes from the registry.

Language tabs (TypeScript, Python, Java) sit in the code panel header. Arrow keys, Home and End switch tabs.

## 4. Tech Stack (edits)

- Build: Vite 8, React 19, TypeScript 6 strict.
- Styling: Tailwind 4 (`@tailwindcss/vite`).
- State: `useReducer` plus small external stores (`useSyncExternalStore`) for sound and language. **Zustand not needed.**
- Charts: hand-written SVG (no chart library).
- Sound: Web Audio, off by default, low fixed volume.
- Code highlighting: **plain text lines** (no Shiki or Prism). Optional later.
- Validation: Zod 4. Testing: Vitest 5 and React Testing Library.
- Not yet added: `eslint-plugin-security`, Dependabot config, CSP header.

## 5. Architecture (additions)

Same four layers, plus **view helpers** in `game/views/`:

- `boardView.ts`: board state for Play (the pair about to be answered is highlighted).
- `watchView.ts`: board state, caption and counters for Watch, Race and MiniSort.
- `prompt.ts`: question and buttons by compare style (`swap` or `smallest`).
- `tutor.ts`, `flash.ts`: code-line feedback after answers.

Game rules (pure reducers, no React) live in `game/modes/`. Shared rules and data helpers live in `game/core/`.

Hooks are split in two:

- `hooks/game/`: `useGame`, `usePredictGame`, `useBeatGame`, `useRaceGame`, `useArcadeGame`, `useGameSounds`, `useFlashAnchor`.
- `hooks/common/`: `usePlayback`, `useProgress`, `useBadgeToast`, `useLanguage`, `useListing`, `keyboard.ts`.

## 6. Project Structure

```
src/
  algorithms/   types.ts, utils.ts, registry.ts (algorithms + explanations)
    sorting/    bubbleSort, selectionSort, insertionSort (+ tests)
  audio/        sound.ts (setting), tone.ts (Web Audio)
  code/         listing.ts, language.ts, bubbleSort/selectionSort/insertionSort.ts (TS)
    python/     the 3 Python listings
    java/       the 3 Java listings
  components/
    about/      BarChart, LineChart, Legend, DataTable, MiniSort, palette
    board/      Board, Box, PickBoard, boxState
    code/       CodePanel (with language tabs), CodeView, VariablesPanel
    game/       Feedback, Hud, PlayControls, PredictCards, RacePanel, SoundToggle
    layout/     SplitLayout
    learn/      AboutPanel, StepLog
    screens/    map/ level/ play/ predict/ beat/ race/ arcade/ practice/
                challenge/ watch/ about/   (each: Screen.tsx + its tests)
                AboutPanel.screen.test.tsx, languages.screen.test.tsx
                (cross-screen tests)
  game/
    core/       types, scoring, presets, stats, perfectRun (+ tests)
    modes/      beTheAlgorithm, predict, beatTheAlgorithm, race, arcade (+ tests)
    views/      boardView, watchView, prompt, tutor, flash (+ tests)
                algorithmGames.test.ts (cross-mode, stays in game/)
  hooks/
    game/       useGame, usePredictGame, useBeatGame, useRaceGame,
                useArcadeGame, useGameSounds, useFlashAnchor
    common/     usePlayback, useProgress, useBadgeToast, useLanguage,
                useListing, keyboard (+ tests)
  levels/       levels.ts, types.ts, progress.ts, badges.ts
  schemas/      boxes.ts, progress.ts, share.ts
  test/         setup.ts, sortContract.ts (shared test helpers)
  App.tsx, main.tsx, index.css
```

## 7. Data Model (changes from 0.3)

```ts
type SortStep = BaseStep &
  (
    | { type: 'compare'; indices: [number, number]; keepMsg?: string }
    | { type: 'swap'; indices: [number, number] }
    | { type: 'select'; index: number } // new: selection sort
    | { type: 'write'; index: number; value: number }
    | { type: 'sorted'; index: number }
  )

type CompareStyle = 'swap' | 'smallest'

interface SortingAlgorithm extends AlgorithmDef<readonly number[], SortStep> {
  category: 'sorting'
  compareStyle: CompareStyle
  listing: (order: Order, lang?: Lang) => CodeListing // replaces `code` record
}

type Move =
  | { type: 'swap'; indices: [number, number] }
  | { type: 'keep' }
  | { type: 'select'; index: number } // new
  | { type: 'choose'; optionId: string }

interface LevelDef {
  /* as 0.3, plus */ rivalId?: string
} // race only

type Rng = () => number // injectable randomness for tests
```

`ShareState` no longer allows `race` (it needs two algorithms). The hash is limited to 200 characters.

`schemas/boxes.ts` now holds only the limits (3 to 10 boxes, values 1 to 99), `DEFAULT_VALUES`, the Zod schemas and `parseBoxValues`. The text-input helpers (`parseBoxText`, `randomBoxValue`) were removed with `BoxEditor`.

## 8. Game Design (current rules)

- **Points:** 10 per correct move plus 2 per streak step, bonus capped at 10 (so 10, 12, ... 20). A wrong move costs a life, resets the streak and gives no points.
- **Lives:** from the level (3 or 4). **Stars:** per-level thresholds `{two, three}` of max mistakes. Beat uses extra swaps.
- **Hint:** costs 5 points and opens Watch (Play: at the current pair. Predict: before the question).
- **Be the algorithm:** swap/keep for bubble and insertion. "New smallest/largest" or keep for selection, then a lone "swap" prompt.
- **Predict:** 3 options, with a wrong answer naming the correct step.
- **Beat:** free swaps of any two boxes, stars by extra swaps over the algorithm.
- **Race:** one guess. Right = 3 stars, wrong = 1 star. Levels never tie.
- **Arcade:** sizes 3 to 8, harder presets later, round bonus of 10 x round, lives, score and streak carry over.
- **Badges:** First Win, Perfect Run, All Sorts Complete, Mind Reader, Race Winner, Arcade Hero, Full Marks.

## 9. Roadmap and Phases

| Phase   | Name                                                       | Status                                                        |
| ------- | ---------------------------------------------------------- | ------------------------------------------------------------- |
| 0 to 4  | Setup, algorithm layer, board, engine, first playable      | Done                                                          |
| 5       | Playback and Watch                                         | Done                                                          |
| 6       | Code panel, split layout                                   | Done                                                          |
| 7       | More sorts, presets, asc/desc                              | Done                                                          |
| 8       | Levels and stars                                           | Done                                                          |
| 9 to 11 | Predict, Beat, Race                                        | Done                                                          |
| 12      | Arcade                                                     | Done                                                          |
| 13      | Polish (sound, badges, share links, flash, a11y, tutor)    | Mostly done (see 17)                                          |
| 14      | Learning extras (About panel, step log, About screen)      | Done                                                          |
| 15      | More languages (Python, Java)                              | Done                                                          |
| 15b     | Restructure and cleanup (folders, test helpers, dead code) | Done                                                          |
| 16      | Merge, quick, heap + call-stack panel                      | To do                                                         |
| 17      | Searching                                                  | To do                                                         |
| 18      | Pathfinding                                                | To do                                                         |
| 19      | Release (README, GIF, deploy, CSP)                         | Partly done: README and Vercel deploy done. GIF and CSP to do |

Playable milestone: Phase 4. Game complete: Phase 11.

## 11. Backend and Database

Unchanged. `localStorage` keys: `algorithm-visualizer:progress:v1`, `:sound:v1`, `:lang:v1`. All reads are guarded and validated.

## 12. Security and Robustness (status)

Done: Zod on box values (share links), progress and share hash. No `eval` or `dangerouslySetInnerHTML`. Guarded `localStorage`. Reducers ignore moves after the game ends.
To do: `npm audit` in CI, Dependabot, `eslint-plugin-security`, CSP on the host.

## 13. Testing Strategy (addition)

- Tests sit next to the code they test. Shared test helpers live in `src/test/`.
- Shared **sort contract** (`src/test/sortContract.ts`) is run for every algorithm, including bubble sort. It also exports `sortCases`, `replay` and `countInversions`.
- Seeded randomness in tests uses `seededRng` from `game/core/stats.ts`. There are no private copies.
- Registry-driven tests cover predict, race, Beat, listings and perfect runs. Level tests prove every level is solvable.
- Screen tests use Testing Library with real clicks and keys.
- Cross-module tests (`algorithmGames.test.ts`, `AboutPanel.screen.test.tsx`, `languages.screen.test.tsx`) stay in the parent folder of the modules they cover.

## 14. Restructure Notes

- The move was done with `git mv` so file history is kept. After each move, `npm run format`, `build`, `test` and `lint` were run.
- Test files follow their subject by name (for example `scoring.test.ts` and `scoring.hints.test.ts` both sit with `scoring.ts`).
- Rule for new code: put a new screen in its own folder under `screens/`, a new game rule in `game/modes/`, a new view helper in `game/views/`, and a hook in `hooks/game/` if it drives a game, otherwise `hooks/common/`.

## 17. Open Questions and Risks

- **Resolved:** scoring defaults, hint cost, predict distractors, race metric, predict scoring, duplicate explanation text, `BoxEditor`, duplicated test helpers.
- **Be the algorithm for merge/quick/heap:** needs a new interaction and `write` steps. `getBoardView` (`game/views/boardView.ts`) does not apply `write` yet (`watchView` does). Plan this before starting Phase 16.
- **Step volume for pathfinding,** and two boards on phones.
- **Python listing uses `min` as a variable name** (shadows a built-in). Cosmetic.
- **`badges` array in saved progress is unused.** Kept for compatibility. It can be removed with a progress version bump (`v2`).
