# Algorithm Visualizer: Project Documentation

Version 0.11 · Draft · Updated December 4, 2026

> **Change summary (0.10 → 0.11).** Completed Phase 17 (searching algorithms: linear and binary search across listings in TS/Python/Java, board/watch views, Be the algorithm, Predict, Race, Free practice, share links, 6 campaign levels, and the Search Explorer badge). Also updated security status to reflect CSP and security headers already deployed in `vercel.json`.

## 1. Overview

- Game types: all four are **built** (Be the algorithm, Predict, Beat the algorithm, Race).
- Progress systems: levels with 1 to 3 stars (**27 levels**, 81 stars), Arcade with personal best, **8 badges (derived from progress, not stored)**.
- Algorithm categories: sorting has **six** algorithms (bubble, selection, insertion, merge, quick, heap) and searching has **two** (linear, binary). Pathfinding is still planned.
- Extra screens: Free practice, shareable challenge links, About the sorts (charts).
- Code listings in three languages: TypeScript, Python, Java (for all six sorts and both searches).
- Optional audio: sound effects and a background music loop. Both are **off by default**.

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
- **Not every sort has every mode. (decided)** `playAlgorithms` (Be the algorithm, Predict, Race, Arcade) equals all sorts. `swapAlgorithms` (Beat) excludes merge sort (it writes, never swaps) and heap sort (it swaps through already sorted boxes, so "fewer swaps" has no meaning). The exclusion is driven by `compareStyle`.
- **Pairing rule for compare and swap.** A compare belongs to the next swap only when that swap's anchor is `'swap'`. Other swaps (heap `extract`, quick sort `place`) are asked as a lone Swap prompt. The rule lives in `resolve` (`beTheAlgorithm.ts`) and `perfectMoves` (`perfectRun.ts`) and **both must stay in sync**.
- **Equal-value swaps are skipped** in quick and heap sort, because they change nothing.
- **Audio is a bonus, never a dependency. (decided)** Sound effects (`audio/tone.ts`) and music (`audio/music.ts`) are off by default, play at a low fixed volume, remember only an explicit "on", and swallow every Web Audio error so the game never breaks.
- **Fast op counters for the charts.** The About charts go up to 1000 boxes, so `algorithms/sorting/opCounts.ts` counts operations without building steps. A test proves each counter equals `countWork(run(input))`, and another fails if a sort has no counter.
- **Prompts use the board values.** `getPrompt` gets the values before the step, so questions read "Is 2 bigger than 1?" with Yes/No details. Without values it falls back to the long wording ("Compare 2 and 1. Should these two swap?").
- **Searching is a parallel track, not a generalization of sorting. (decided)** `SearchStep` (`algorithms/searching/types.ts`), `searchRegistry.ts`, `searchPlay.ts`, `searchPredict.ts`, `searchPrompt.ts`, and `searchView.ts` sit beside the sorting modules. Both searches share four moves: `compare`, `discard` (an inclusive range), `found`, `missing`. Linear search discards one box at a time, so every view treats both searches the same way. `LevelDef`, `ShareState`, `Board`, `WatchScreen`, `PlayScreen`, `PredictScreen`, `RaceScreen`, and `PracticeScreen` support both categories via `getAlgorithm`.

## 3. Screens

1. **Level map:** a grid of **world cards** (one per sort, plus Predict, Beat and Race), each with its blurb, star total and a row of level nodes. An **Up next** card with a Continue button points at the first open level without stars. Tapping a node opens a **level details sheet** (algorithm, order, box count, lives, star goals, best result, Play). Other buttons: trophy room (sheet), Free practice, Arcade (shows best score), About the sorts, and Reset progress (asks first). Sheets close with Close, a click on the backdrop, or Escape.
2. **Level screen:** picks Play, Predict, Beat or Race by `level.mode`. Adds a "Next level" end action when the next level is open.
3. **Play / Predict:** board, HUD (lives, score, streak, mistakes, hint), prompt card, code panel with language tabs, variables, call stack (recursive sorts), tutor note, collapsed About panel.
   - **Board extras:** pointer labels (`ptr`) under the boxes, quick sort pivot zones (a coloured bar and legend for left and right of the pivot), and for heap sort a **heap tree** drawn under the boxes (`HeapTree`, hidden from screen readers because the boxes carry the same information).
   - **Prompt card:** an eyebrow title for the kind of decision, the question, the buttons, and a collapsible "Need a reminder?" rule (hidden on small screens). The card sticks to the bottom of the viewport.
   - **Play only:** the code line of a correct swap flashes briefly (`useFlashAnchor`).
   - **Code panel on small screens** starts collapsed, but a wrong answer opens it so the tutor line is never out of sight.
4. **Beat:** click-to-swap `PickBoard`, swap counts versus the algorithm, "Start over", and a "Watch the algorithm" replay after the win.
5. **Race:** two panels, guess, shared playback clock, Pause or Play, "Skip to result".
6. **Watch:** playback controls, timeline, speed, step log, code, variables and call stack. The **About panel is shown when the caller passes `algorithm`**, which Play, Predict and Beat all do (see section 16). Opened by hints, "Watch replay" and "Watch the algorithm".
7. **Arcade:** endless rounds drawn from all six sorts, lives and score carry over, best score saved. No hints, tutor or About panel. Shows a heap tree on heap sort rounds.
8. **Practice:** a one-line summary of the setup with Edit setup and New puzzle. The setup sheet picks algorithm (sorting or searching), order (sorting) or target (`First box`, `Middle box`, `Last box`, `Missing` for searching), starting shape (restricted to sorted shapes for `binary-search`), box count and mode (Be the algorithm, Predict, Beat). The mode is also the share-link mode. Beat is hidden for merge sort, heap sort, and searching. "Copy challenge link" builds the URL, tries the clipboard, and always shows the link in a read-only box. Escape closes the sheet.
9. **Challenge:** opens a validated `#algo=...&order=...&mode=...&values=...` (plus optional `&target=...`) link. Unsupported algorithm/mode pairs or unsorted `binary-search` links show an alert. "Back to map" clears the hash.
10. **About:** six animated mini sorts (static finished state when "reduce motion" is on), complexity chips, explanation text, a scaling line chart (linear or log), and a shape bar chart. Each chart has an accessible data table.

Language tabs (TypeScript, Python, Java) sit in the code panel header. Arrow keys, Home and End switch tabs.

**App shell:** skip link, a badge toast (`role="status"`, 4 seconds), and Music and Sound toggles in the header.

## 4. Tech Stack

- Build: Vite 8, React 19, TypeScript 6 strict.
- Styling: Tailwind 4 (`@tailwindcss/vite`).
- State: `useReducer` plus small external stores (`useSyncExternalStore`) for **sound, music and language**. **Zustand not needed.**
- Charts: hand-written SVG (no chart library).
- Audio: Web Audio for effects and for the music loop (oscillators only, no audio files).
- Code highlighting: **plain text lines** (no Shiki or Prism).
- Validation: Zod 4. Testing: Vitest 5 and React Testing Library (jsdom).
- CI: GitHub Actions (format, lint, build, test, weekly run) and a separate `npm audit` job. Dependabot is configured for npm and GitHub Actions.
- Hosting: Vercel (with CSP and security headers in `vercel.json`).
- Not yet added: `eslint-plugin-security`.

## 5. Architecture

Four layers: **algorithms** (pure step generators) → **game rules** (pure reducers in `game/modes/`) → **views** (`game/views/`) → **React screens**. Every mode reads the same `SortStep[]`.

View helpers in `game/views/`:

- `boardView.ts`: board state for Play and Arcade (the pair about to be answered is highlighted). Applies swaps and writes.
- `watchView.ts`: board state, caption and counters (comparisons, swaps, writes) for Watch, Race, Predict and MiniSort. Shows the step just done.
- `prompt.ts`: title, question and buttons by compare style (`swap`, `smallest`, `merge`, `partition`, `heap`), plus `getFallbackHint`.
- `searchView.ts`: board and watch views for `SearchStep[]` (`discarded`, `found`, `comparing`, comparison and crossed-out counts).
- `searchPrompt.ts`: Be the algorithm prompts for searching (`Found` / `Move on` for linear search; `Go left` / `Found` / `Go right` for binary search).
- `tutor.ts`, `flash.ts`: code-line feedback after answers (including searching `found`, `discard`, `discardLeft`, `discardRight`).
- `stackView.ts`: the call stack to show for a step. Empty before the first step of a recursive sort, `undefined` (panel hidden) for other sorts.
- `zones.ts`: quick sort only. Which side of the pivot each box is on so far. `undefined` for other sorts.

Hooks are split in two:

- `hooks/game/`: `useGame`, `usePredictGame`, `useBeatGame`, `useRaceGame`, `useArcadeGame`, `useSearchGame`, `useSearchPredictGame`, `useGameSounds`, `useFlashAnchor`.
- `hooks/common/`: `usePlayback`, `useProgress`, `useBadgeToast`, `useLanguage`, `useListing`, `keyboard.ts`.

Settings stores (`sound.ts`, `music.ts`, `language.ts`) share one pattern: a module-level value read once from `localStorage` (guarded), a setter that saves and notifies listeners, and a `subscribe` function for `useSyncExternalStore`.

Music details: a 92 BPM loop over four chords (A minor, F, C, G) with a triangle-wave arpeggio and a sine bass, scheduled a little ahead with `setInterval`. It pauses when the tab is hidden (`visibilitychange`) and waits for the first tap or key press when the browser blocks audio. `MusicToggle` calls `syncMusic()` on mount so a saved "on" starts the loop.

## 6. Project Structure

```
src/
  algorithms/   types.ts, utils.ts, registry.ts (algorithms + explanations)
    sorting/    bubble, selection, insertion, merge, quick, heap (+ tests, callStack.test)
                opCounts.ts (fast operation counters, + test)
    searching/  linear, binary, types.ts (+ tests)
    searchRegistry.ts (searching algorithms + explanations)
  audio/        sound.ts (setting), tone.ts (effects), music.ts (setting + loop)
  code/         listing.ts, language.ts, TS listings (6 sorts + 2 searches)
    python/     Python listings (6 sorts + 2 searches)
    java/       Java listings (6 sorts + 2 searches)
  components/
    about/      BarChart, LineChart, Legend, DataTable, MiniSort,
                ScalingSection, palette
    board/      Board, Box, PickBoard, HeapTree, boxState, zoneStyle
    code/       CodePanel (with language tabs), CodeView, VariablesPanel, StackPanel
    game/       EndPanel, Feedback, Hud, MusicToggle, PlayControls,
                PredictCards, PromptCard, RacePanel, SoundToggle
    layout/     SplitLayout
    learn/      AboutPanel, StepLog
    screens/    map/ level/ play/ predict/ beat/ race/ arcade/ practice/
                challenge/ watch/ about/   (each: Screen.tsx + its tests)
                AboutPanel.screen.test.tsx, languages.screen.test.tsx
                (cross-screen tests)
  game/
    core/       types, scoring, presets, stats, perfectRun (+ tests)
    modes/      beTheAlgorithm, predict, beatTheAlgorithm, race, arcade,
                searchPlay, searchPredict (+ tests)
    views/      boardView, watchView, searchView, prompt, searchPrompt,
                tutor, flash, stackView, zones (+ tests)
                algorithmGames.test.ts (cross-mode, stays in game/)
  hooks/
    game/       useGame, usePredictGame, useBeatGame, useRaceGame,
                useArcadeGame, useSearchGame, useSearchPredictGame,
                useGameSounds, useFlashAnchor
    common/     usePlayback, useProgress, useBadgeToast, useLanguage,
                useListing, keyboard (+ tests)
  levels/       levels.ts, types.ts, progress.ts, badges.ts
  schemas/      boxes.ts, progress.ts, share.ts
  test/         setup.ts, sortContract.ts, searchContract.ts (shared test helpers)
  App.tsx, main.tsx, index.css
```

Other files: `.github/workflows/ci.yml`, `.github/dependabot.yml`, `vercel.json`, `public/favicon.svg`, `docs/`.

## 7. Data Model

```ts
interface BaseStep {
  anchor: string
  msg: string
  ptr?: Record<string, number> // pointer labels drawn under the boxes
  vars?: Record<string, number> // shown in the variables panel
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

interface GameState {
  cursor: number // index of the step the player must answer now
  lives: number
  score: number
  streak: number
  mistakes: number
  status: 'playing' | 'won' | 'lost'
  lastResult?: { correct: boolean; msg: string }
}

interface PromptOption {
  id: 'swap' | 'keep' | 'select' | 'left' | 'right' | 'move'
  label: string
  detail?: string // "Yes", "91 goes first", ...
  shortcut: string
  move: Move
}

interface Prompt {
  title: string // the kind of decision, shown above the question
  question: string
  options: PromptOption[]
}

interface LevelDef {
  /* id, title, mode, algorithmId, input, order, lives, stars, unlocks, plus */
  rivalId?: string // race only
}

type Rng = () => number // injectable randomness for tests
```

`AlgorithmDef` is generic over input and step, and has `category: 'sorting' | 'searching' | 'pathfinding'`, so new categories can reuse it.

`ShareState` is `{ algo, values, order, mode }` with mode one of `be-the-algorithm`, `predict`, `beat-the-algorithm`. Race is not shareable (it needs two algorithms) and the hash is limited to 200 characters.

`schemas/boxes.ts` holds the limits (3 to 10 boxes, values 1 to 99), `DEFAULT_VALUES`, the Zod schemas and `parseBoxValues`.

`schemas/progress.ts` holds `{ stars: Record<string, 0..3>, bestArcadeScore, badges }`. Corrupted or unexpected saved data resets to empty instead of crashing.

## 8. Game Design (current rules)

- **Points:** 10 per correct move plus 2 per streak step, bonus capped at 10 (so 10, 12, ... 20). A wrong move costs a life, resets the streak and gives no points.
- **Lives:** from the level (3 or 4). **Stars:** per-level thresholds `{two, three}` of max mistakes (default `{2, 0}`). Beat uses extra swaps over the algorithm.
- **Hint:** costs 5 points (never below 0) and opens Watch (Play: after the current pair. Predict: before the question, so the answer stays hidden). Free once the game is over. Key `H`.
- **Be the algorithm**, by sort:
  - Bubble and insertion: Swap or Keep (`S` / `K`).
  - Selection: New smallest (largest) or Keep (`N` / `K`), then a lone Swap prompt.
  - Merge: Take left or Take right (`L` / `R`). The writes that follow are skipped.
  - Quick: Move left or Keep (`M` / `K`) against the pivot, then a lone Swap for the pivot placement.
  - Heap: Left or Right child (`L` / `R`) for the bigger child, then Swap or Keep for the parent. The top-to-end extract is a lone Swap.
- **Predict:** 3 options (keys `1` to `3`), with a wrong answer naming the correct step. The board shows the state after the previous step, never the one being asked.
- **Beat:** free swaps of any two boxes, stars by extra swaps over the algorithm. Not for merge or heap sort. Lives are not used.
- **Race:** one guess (keys `1` to `3`). Right = 3 stars, wrong = 1 star. Operations = comparisons + swaps + writes. Levels never tie. Both sides run on one clock counted in operations.
- **Arcade:** all six sorts, sizes 3 to 8 (growing every two rounds), harder presets later, descending order from round 3, round bonus of 10 x round, lives, score and streak carry over. No hints. The best score is saved when the run ends.
- **Levels (27):** 12 sorting Be the algorithm (3 bubble, 3 insertion, 3 selection, 1 merge, 1 quick, 1 heap), 3 sorting Predict, 3 Beat, 3 sorting Race, 2 Linear Search, 2 Binary Search, 1 Search Predict, and 1 Search Race, in one chain. A level opens when the one before it has at least 1 star.
- **Badges:** First Win, Perfect Run, All Sorts Complete (sorting Be the algorithm levels), Mind Reader, Race Winner, Search Explorer (all searching levels), Arcade Hero (100 points), Full Marks. A toast appears when a new one is earned.
- **Presets** (Practice and Arcade): random, nearly sorted (exactly one inversion), reversed, duplicates, already sorted.
- **Keyboard:** `S` / `K`, `N` / `K`, `L` / `R`, `M` / `K`, `F` / `N` (from each prompt option's shortcut), `1` to `3` (Predict, Race), `H` (hint). Watch: `Space` plays or pauses, arrow keys step (ignored while a language tab has focus). Shortcuts are ignored while typing and with Ctrl, Meta or Alt held.
- **Accessibility:** skip link, labelled boxes ("Box 2: 3, comparing"), labelled stats, live feedback, step log is not a live region, Watch caption is quiet while auto-playing, animations respect "reduce motion".

## 9. Roadmap and Phases

| Phase   | Name                                                           | Status                                                                                   |
| ------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 0 to 4  | Setup, algorithm layer, board, engine, first playable          | Done                                                                                     |
| 5       | Playback and Watch                                             | Done                                                                                     |
| 6       | Code panel, split layout                                       | Done                                                                                     |
| 7       | More sorts, presets, asc/desc                                  | Done                                                                                     |
| 8       | Levels and stars                                               | Done                                                                                     |
| 9 to 11 | Predict, Beat, Race                                            | Done                                                                                     |
| 12      | Arcade                                                         | Done                                                                                     |
| 13      | Polish (sound, music, badges, share links, flash, a11y, tutor) | Done                                                                                     |
| 14      | Learning extras (About panel, step log, About screen)          | Done                                                                                     |
| 15      | More languages (Python, Java)                                  | Done                                                                                     |
| 15b     | Restructure and cleanup                                        | Done                                                                                     |
| 16      | Merge, quick, heap, call-stack panel, Be the algorithm for all | Done                                                                                     |
| 17      | Searching (linear, binary)                                     | Done                                                                                     |
| 18      | Pathfinding                                                    | To do                                                                                    |
| 19      | Release                                                        | Partly done: README, Vercel deploy, CSP headers, CI audit and Dependabot done. GIF to do |

Playable milestone: Phase 4. Game complete: Phase 11. All sorting content: Phase 16.

## 10. Backend and Database

None. `localStorage` keys, all read inside `try/catch` and validated:

| Key                                | Holds                                       |
| ---------------------------------- | ------------------------------------------- |
| `algorithm-visualizer:progress:v1` | Stars, best Arcade score, `badges` (unused) |
| `algorithm-visualizer:sound:v1`    | `on` or `off`                               |
| `algorithm-visualizer:music:v1`    | `on` or `off`                               |
| `algorithm-visualizer:lang:v1`     | `ts`, `python` or `java`                    |

## 11. Security and Robustness (status)

Done: Zod on box values (share links), progress and share hash (also length-capped). No `eval` or `dangerouslySetInnerHTML`. Guarded `localStorage`. Guarded Web Audio. Reducers ignore moves after the game ends. `npm audit` in CI and Dependabot. CSP and security headers in `vercel.json`.
To do: `eslint-plugin-security`.

## 12. Testing Strategy

- Tests sit next to the code they test. Shared helpers live in `src/test/`. `setup.ts` loads jest-dom and, after every test, cleans up the DOM and clears `localStorage`.
- Shared **sort contract** (`src/test/sortContract.ts`) runs for every algorithm. It also exports `sortCases`, `replay` and `countInversions`.
- Seeded randomness in tests uses `seededRng` from `game/core/stats.ts`.
- Registry-driven tests cover predict, race, Beat, listings, perfect runs, call stacks and op counters. Level tests prove every level is solvable.
- `opCounts.test.ts` checks that every sort has a counter and that each counter equals `countWork(run(input))` on many inputs, in both orders.
- `listing.test.ts` holds an expectations table per language and algorithm. A new sort or language must add its rows.
- `arcade.test.ts` checks that `ARCADE_ALGORITHM_IDS` equals the registry's sort ids and that every generated round is solvable.
- Screen tests use Testing Library with real clicks and keys. Queries must be specific: for example `/^swap/i`, because Predict cards also contain the word "swap".
- Fake timers are used for playback tests, and a fake `AudioContext` for sound tests.
- Cross-module tests (`algorithmGames.test.ts`, `AboutPanel.screen.test.tsx`, `languages.screen.test.tsx`) stay in the parent folder of the modules they cover.
- CI order: format check, lint, build, test.

## 13. Restructure Notes

- The move was done with `git mv` so file history is kept. After each move, `npm run format`, `build`, `test` and `lint` were run.
- Test files follow their subject by name (for example `scoring.test.ts` and `scoring.hints.test.ts` both sit with `scoring.ts`).
- Rule for new code: a new screen goes in its own folder under `screens/`, a new game rule in `game/modes/`, a new view helper in `game/views/`, and a hook in `hooks/game/` if it drives a game, otherwise `hooks/common/`.

**Adding a sort, checklist:**

1. Step generator in `algorithms/sorting/` with a test that calls `describeSortContract`.
2. **Op counter** in `algorithms/sorting/opCounts.ts` (`opCounters`). The op counter test fails without it.
3. Three listings (`code/`, `code/python/`, `code/java/`).
4. Registry entry in `algorithms/registry.ts`: add it to `sortingAlgorithms`. `playAlgorithms` follows automatically. `swapAlgorithms` is filtered by `compareStyle`.
5. Add its id to `ARCADE_ALGORITHM_IDS` in `game/modes/arcade.ts` (a test requires the lists to match).
6. Palette entry in `components/about/palette.ts`.
7. Rows in `code/listing.test.ts` for all three languages.
8. A world name and blurb in `WORLD_INFO` in `LevelMap.tsx` if it has levels.
9. A new `CompareStyle`, or a new kind of move, also needs changes in `prompt.ts`, `PlayControls` (button tone), `beTheAlgorithm.ts` (`resolve`), `perfectRun.ts` (kept in sync), `tutor.ts` and the Practice mode list.

## 14. Documentation Notes

- The README and this document should change together. The README is the short public version, this file holds the decisions and rules.
- When a feature is added, update: section 3 (screens), section 8 (rules), section 6 (structure) and the phase table.

## 15. Open Questions and Risks

- **Resolved:** scoring defaults, hint cost, predict distractors, race metric, predict scoring, duplicate explanation text, `BoxEditor`, duplicated test helpers, Be the algorithm for merge, quick and heap, `getBoardView` applying `write`, op counters for large charts.
- **Step volume for pathfinding,** and two boards on phones.
- **Python selection listing uses `min` as a variable name** (shadows a built-in). Cosmetic.
- **`badges` array in saved progress is unused.** Kept for compatibility. It can be removed with a progress version bump (`v2`).

## 16. Known Gaps

- **Hint and replay differences.** Predict opens Watch at the step before the question, Play after the current pair. This is intended. All three games now show the About panel in Watch (covered by `AboutPanel.screen.test.tsx`).
