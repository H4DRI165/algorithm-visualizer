# Algorithm Visualizer: Project Documentation

Version 0.9 · Draft · Updated December 1, 2026

> **Change summary (0.5 → 0.9).** Phase 16 is built: merge, quick and heap sort, with Be the algorithm for all six sorts, a call-stack panel, Practice modes and Arcade across six sorts. This version is a full document, not a list of edits. Items marked **(decided)** were open questions in earlier versions.

## 1. Overview

- Game types: all four are **built** (Be the algorithm, Predict, Beat the algorithm, Race).
- Progress systems: levels with 1 to 3 stars (**21 levels**), Arcade with personal best, **7 badges (derived from progress, not stored)**.
- Algorithm categories: sorting has **six** algorithms (bubble, selection, insertion, merge, quick, heap). Searching and pathfinding are still planned.
- Extra screens: Free practice, shareable challenge links, About the sorts (charts).
- Code listings in three languages: TypeScript, Python, Java.

## 2. Key Decisions

- **Listings per language.** Each algorithm exposes `listing(order, lang)`. The chosen language is a global setting (`code/language.ts`, `localStorage`, `useSyncExternalStore`).
- **Badges are derived.** `levels/badges.ts` computes them from stars and best Arcade score. The `badges` array in saved progress is kept for compatibility but unused.
- **Hints cost 5 points** (never lives or stars). **(decided)**
- **Predict distractors are deterministic.** Wrong options come from nearby or flipped steps, and the answer sits in slot `cursor % 3`. **(decided)**
- **Race compares operations** (comparisons + swaps + writes), and a tie is a valid answer. **(decided)**
- **Tutor.** After a wrong answer the code panel highlights the line that explains the right answer (`game/views/tutor.ts`).
- **Folders are grouped by feature. (decided)**
- **Tests sit next to the code they test. (decided)** Shared helpers live in `src/test/`. A test that covers several modules stays in their parent folder.
- **No `index.ts` barrel files.**
- **One source for algorithm text.** Explanations live in `algorithms/registry.ts` only.
- **No custom-values editor.** Box values come from presets, levels or validated share links.
- **Not every sort has every mode. (decided)** `playAlgorithms` (Be the algorithm, Predict, Race, Arcade) equals all sorts. `swapAlgorithms` (Beat) excludes merge sort (it writes, never swaps) and heap sort (it swaps through already sorted boxes, so "fewer swaps" has no meaning).
- **Pairing rule for compare and swap.** A compare belongs to the next swap only when that swap's anchor is `'swap'`. Other swaps (heap `extract`, quick sort `place`) are asked as a lone Swap prompt. The rule lives in `resolve` (`beTheAlgorithm.ts`) and `perfectMoves` (`perfectRun.ts`) and **both must stay in sync**.
- **Equal-value swaps are skipped** in quick and heap sort, because they change nothing.

## 3. Screens

1. **Level map:** winding path of 21 levels, world labels, trophy room, Free practice, Arcade, About the sorts, reset progress.
2. **Level screen:** picks Play, Predict, Beat or Race by `level.mode`.
3. **Play / Predict:** board, HUD (lives, score, streak, hint), prompt, code panel with language tabs, variables, call stack (recursive sorts), tutor note, collapsed About panel.
4. **Beat:** click-to-swap `PickBoard`, swap counts versus the algorithm.
5. **Race:** two panels, guess, shared playback clock, "Skip to result".
6. **Watch:** playback controls, timeline, step log, About panel, code, variables and call stack. Opened by hints and "Watch replay".
7. **Arcade:** endless rounds drawn from all six sorts, lives and score carry over, best score saved.
8. **Practice:** pick algorithm, mode (Be the algorithm, Predict, Beat), order, preset and size. The mode is also the share-link mode. Beat is hidden for merge and heap sort.
9. **Challenge:** opens a validated `#algo=...&values=...` link.
10. **About:** six animated mini sorts, complexity chips, scaling line chart, shape bar chart (accessible data tables included). Text comes from the registry.

Language tabs (TypeScript, Python, Java) sit in the code panel header. Arrow keys, Home and End switch tabs.

## 4. Tech Stack

- Build: Vite 8, React 19, TypeScript 6 strict.
- Styling: Tailwind 4 (`@tailwindcss/vite`).
- State: `useReducer` plus small external stores (`useSyncExternalStore`) for sound and language. **Zustand not needed.**
- Charts: hand-written SVG (no chart library).
- Sound: Web Audio, off by default, low fixed volume.
- Code highlighting: **plain text lines** (no Shiki or Prism).
- Validation: Zod 4. Testing: Vitest 5 and React Testing Library.
- CI: GitHub Actions (format, lint, build, test, weekly run) and a separate `npm audit` job. Dependabot is configured for npm and GitHub Actions.
- Not yet added: `eslint-plugin-security`, CSP header.

## 5. Architecture

Four layers: **algorithms** (pure step generators) → **game rules** (pure reducers in `game/modes/`) → **views** (`game/views/`) → **React screens**. Every mode reads the same `SortStep[]`.

View helpers in `game/views/`:

- `boardView.ts`: board state for Play (the pair about to be answered is highlighted). Applies swaps and writes.
- `watchView.ts`: board state, caption and counters (comparisons, swaps, writes) for Watch, Race and MiniSort.
- `prompt.ts`: question and buttons by compare style (`swap`, `smallest`, `merge`, `partition`, `heap`).
- `tutor.ts`, `flash.ts`: code-line feedback after answers.
- `stackView.ts`: the call stack to show for a step. Empty before the first step of a recursive sort, `undefined` (panel hidden) for other sorts.

Hooks are split in two:

- `hooks/game/`: `useGame`, `usePredictGame`, `useBeatGame`, `useRaceGame`, `useArcadeGame`, `useGameSounds`, `useFlashAnchor`.
- `hooks/common/`: `usePlayback`, `useProgress`, `useBadgeToast`, `useLanguage`, `useListing`, `keyboard.ts`.

## 6. Project Structure

```
src/
  algorithms/   types.ts, utils.ts, registry.ts (algorithms + explanations)
    sorting/    bubble, selection, insertion, merge, quick, heap (+ tests, callStack.test)
  audio/        sound.ts (setting), tone.ts (Web Audio)
  code/         listing.ts, language.ts, one TS listing per sort
    python/     the 6 Python listings
    java/       the 6 Java listings
  components/
    about/      BarChart, LineChart, Legend, DataTable, MiniSort, palette
    board/      Board, Box, PickBoard, boxState
    code/       CodePanel (with language tabs), CodeView, VariablesPanel, StackPanel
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
    views/      boardView, watchView, prompt, tutor, flash, stackView (+ tests)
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

## 7. Data Model

```ts
interface BaseStep {
  anchor: string
  msg: string
  ptr?: Record<string, number>
  vars?: Record<string, number>
  stack?: string[] // recursive sorts only: open calls, oldest first
}

type SortStep = BaseStep &
  (
    | {
        type: 'compare'
        indices: [number, number]
        keepMsg?: string
        take?: { side: 'left' | 'right'; msg: string } // merge, heap children
        partition?: { move: boolean; msg: string } // quick sort
      }
    | { type: 'swap'; indices: [number, number] }
    | { type: 'select'; index: number }
    | { type: 'write'; index: number; value: number }
    | { type: 'sorted'; index: number }
  )

type CompareStyle = 'swap' | 'smallest' | 'merge' | 'partition' | 'heap'

interface SortingAlgorithm extends AlgorithmDef<readonly number[], SortStep> {
  category: 'sorting'
  compareStyle: CompareStyle
  listing: (order: Order, lang?: Lang) => CodeListing
}

type Move =
  | { type: 'swap'; indices: [number, number] }
  | { type: 'keep' }
  | { type: 'select'; index: number }
  | { type: 'take'; side: 'left' | 'right' } // merge, heap children
  | { type: 'move' } // quick sort: move left of the pivot
  | { type: 'choose'; optionId: string } // Predict

interface LevelDef {
  /* id, title, mode, algorithmId, input, order, lives, stars, unlocks, plus */
  rivalId?: string // race only
}

type Rng = () => number // injectable randomness for tests
```

`AlgorithmDef` is generic over input and step, and has `category: 'sorting' | 'searching' | 'pathfinding'`, so new categories can reuse it.

`ShareState` is `{ algo, values, order, mode }` with mode one of `be-the-algorithm`, `predict`, `beat-the-algorithm`. Race is not shareable (it needs two algorithms) and the hash is limited to 200 characters.

`schemas/boxes.ts` holds the limits (3 to 10 boxes, values 1 to 99), `DEFAULT_VALUES`, the Zod schemas and `parseBoxValues`.

## 8. Game Design (current rules)

- **Points:** 10 per correct move plus 2 per streak step, bonus capped at 10 (so 10, 12, ... 20). A wrong move costs a life, resets the streak and gives no points.
- **Lives:** from the level (3 or 4). **Stars:** per-level thresholds `{two, three}` of max mistakes. Beat uses extra swaps.
- **Hint:** costs 5 points and opens Watch (Play: at the current pair. Predict: before the question).
- **Be the algorithm**, by sort:
  - Bubble and insertion: Swap or Keep (`S` / `K`).
  - Selection: New smallest (largest) or Keep (`N` / `K`), then a lone Swap prompt.
  - Merge: Take left or Take right (`L` / `R`). The writes that follow are skipped.
  - Quick: Move left or Keep (`M` / `K`) against the pivot, then a lone Swap for the pivot placement.
  - Heap: Left or Right child (`L` / `R`) for the bigger child, then Swap or Keep for the parent. The top-to-end extract is a lone Swap.
- **Predict:** 3 options, with a wrong answer naming the correct step.
- **Beat:** free swaps of any two boxes, stars by extra swaps over the algorithm. Not for merge or heap sort.
- **Race:** one guess. Right = 3 stars, wrong = 1 star. Operations = comparisons + swaps + writes. Levels never tie.
- **Arcade:** all six sorts, sizes 3 to 8, harder presets later, round bonus of 10 x round, lives, score and streak carry over. No hints.
- **Levels (21):** 12 Be the algorithm (bubble, insertion, selection, merge, quick, heap), 3 Predict, 3 Beat, 3 Race, in one chain.
- **Badges:** First Win, Perfect Run, All Sorts Complete, Mind Reader, Race Winner, Arcade Hero, Full Marks.

## 9. Roadmap and Phases

| Phase   | Name                                                           | Status                                                                              |
| ------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 0 to 4  | Setup, algorithm layer, board, engine, first playable          | Done                                                                                |
| 5       | Playback and Watch                                             | Done                                                                                |
| 6       | Code panel, split layout                                       | Done                                                                                |
| 7       | More sorts, presets, asc/desc                                  | Done                                                                                |
| 8       | Levels and stars                                               | Done                                                                                |
| 9 to 11 | Predict, Beat, Race                                            | Done                                                                                |
| 12      | Arcade                                                         | Done                                                                                |
| 13      | Polish (sound, badges, share links, flash, a11y, tutor)        | Done                                                                                |
| 14      | Learning extras (About panel, step log, About screen)          | Done                                                                                |
| 15      | More languages (Python, Java)                                  | Done                                                                                |
| 15b     | Restructure and cleanup                                        | Done                                                                                |
| 16      | Merge, quick, heap, call-stack panel, Be the algorithm for all | Done                                                                                |
| 17      | Searching (linear, binary)                                     | Next                                                                                |
| 18      | Pathfinding                                                    | To do                                                                               |
| 19      | Release                                                        | Partly done: README, Vercel deploy, CI audit and Dependabot done. GIF and CSP to do |

Playable milestone: Phase 4. Game complete: Phase 11. All sorting content: Phase 16.

## 11. Backend and Database

None. `localStorage` keys: `algorithm-visualizer:progress:v1`, `:sound:v1`, `:lang:v1`. All reads are guarded and validated.

## 12. Security and Robustness (status)

Done: Zod on box values (share links), progress and share hash. No `eval` or `dangerouslySetInnerHTML`. Guarded `localStorage`. Reducers ignore moves after the game ends. `npm audit` in CI and Dependabot.
To do: `eslint-plugin-security`, CSP on the host.

## 13. Testing Strategy

- Tests sit next to the code they test. Shared helpers live in `src/test/`.
- Shared **sort contract** (`src/test/sortContract.ts`) runs for every algorithm. It also exports `sortCases`, `replay` and `countInversions`.
- Seeded randomness in tests uses `seededRng` from `game/core/stats.ts`.
- Registry-driven tests cover predict, race, Beat, listings, perfect runs and call stacks. Level tests prove every level is solvable.
- `listing.test.ts` holds an expectations table per language and algorithm. A new sort or language must add its rows.
- Screen tests use Testing Library with real clicks and keys. Queries must be specific: for example `/^swap/i`, because Predict cards also contain the word "swap".
- Cross-module tests (`algorithmGames.test.ts`, `AboutPanel.screen.test.tsx`, `languages.screen.test.tsx`) stay in the parent folder of the modules they cover.

## 14. Restructure Notes

- The move was done with `git mv` so file history is kept. After each move, `npm run format`, `build`, `test` and `lint` were run.
- Test files follow their subject by name (for example `scoring.test.ts` and `scoring.hints.test.ts` both sit with `scoring.ts`).
- Rule for new code: a new screen goes in its own folder under `screens/`, a new game rule in `game/modes/`, a new view helper in `game/views/`, and a hook in `hooks/game/` if it drives a game, otherwise `hooks/common/`.
- Adding a sort means: step generator, three listings, a registry entry (and the right registry list), a palette entry, a `listing.test.ts` row, a map world name if it has levels.

## 17. Open Questions and Risks

- **Resolved:** scoring defaults, hint cost, predict distractors, race metric, predict scoring, duplicate explanation text, `BoxEditor`, duplicated test helpers, Be the algorithm for merge, quick and heap, `getBoardView` applying `write`.
- **Searching generalization (Phase 17):** the Data Model, Practice setup, share schema, `LevelDef` (`algorithmId` is looked up with `getSortingAlgorithm`) and `BoxState` all assume sorting. Decide what to generalize before coding.
- **Step volume for pathfinding,** and two boards on phones.
- **Python selection listing uses `min` as a variable name** (shadows a built-in). Cosmetic.
- **`badges` array in saved progress is unused.** Kept for compatibility. It can be removed with a progress version bump (`v2`).
