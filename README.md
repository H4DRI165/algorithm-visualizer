# Algorithm Visualizer

A game for learning how algorithms work. Instead of only watching an animation, you play the algorithm: answer each step, predict what comes next, beat it with fewer swaps, or guess which one wins a race.

> **Status: work in progress.** All six sorting algorithms and both searching algorithms (linear and binary search) are playable end to end. Pathfinding is planned next. See [Roadmap](#roadmap).
>
> **Live demo:** [algorithm-visualizer-eight-sand.vercel.app](https://algorithm-visualizer-eight-sand.vercel.app/)

## What you can do today

### Four game modes

| Mode                   | What you do                                                                                                                                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Be the algorithm**   | Answer every step the way the algorithm would. The questions fit each algorithm (swap or keep, new smallest, take left or right, move left of the pivot, which child, found or move on, go left or right). A wrong answer costs a life. |
| **Predict**            | Pick what the algorithm does next from three options. A wrong answer tells you the correct step.                                                                                                                                        |
| **Beat the algorithm** | Sort the boxes by swapping any two. Use fewer swaps than the algorithm. Offered for bubble, selection, insertion and quick sort.                                                                                                        |
| **Race**               | Guess which of two algorithms needs fewer operations (comparisons, swaps and writes), then watch them run side by side. A tie can be the right answer.                                                                                  |

### Progress and extras

- **27 levels** on a map of world cards (sorting worlds, Predict, Beat, Race, Linear Search, Binary Search and Search Challenges), each worth 1 to 3 stars. An "Up next" card takes you to the next level. A level opens when you finish the one before it.
- **Arcade:** endless rounds that get harder, drawn from all six sorts. Lives, score and streak carry over, and your best score is saved.
- **Free practice:** pick the algorithm, mode, order (ascending or descending for sorts) or target (for searches), starting shape and box count.
- **Shareable challenges:** copy a link to a puzzle. Anyone who opens it plays the same boxes (and target) in the same mode.
- **8 badges** in the trophy room, worked out from your stars and best Arcade score.
- **Hints** cost 5 points (never lives or stars) and open the Watch screen.

### Learning tools

- **Watch screen:** play, pause, step back and forward, change speed, jump on a timeline, and click the step log.
- **Code panel** in **TypeScript, Python and Java**. The current line is highlighted, and the variables are shown next to it.
- **Call-stack panel** for the recursive sorts (merge and quick sort).
- **Board extras:** pointer labels under the boxes, target badge when searching, left and right bars around the pivot in quick sort, and a heap tree drawn next to the boxes in heap sort.
- **Prompts with real numbers:** questions like "Is 2 bigger than 1?" with Yes or No buttons, plus a "Need a reminder?" rule.
- **Tutor:** after a wrong answer, the code line that explains the right answer is highlighted.
- **About panel** for each algorithm: what it does, an everyday comparison, when to use it, and its complexity.
- **About the sorts:** animated mini sorts, a chart of how the work grows with list size, and a chart of how the starting shape changes the work. Each chart has a data table.

### Algorithms

- **Sorting:** Bubble sort, selection sort, insertion sort, merge sort, quick sort and heap sort, each in ascending and descending order.
- **Searching:** Linear search and binary search.

### Comfort and accessibility

- Keyboard shortcuts: `S` / `K` (swap, keep), `N` / `K` (new smallest, keep), `L` / `R` (take left or right box, pick the left or right child, or go left or right in binary search), `M` / `K` (move left of the pivot, keep), `F` / `N` (found or move on in search), `1` to `3` (Predict and Race choices), `H` (hint). In Watch: `Space` plays or pauses, arrow keys step.
- Skip link, labelled boxes and stats, and live feedback for screen readers.
- Animations respect the "reduce motion" setting.
- Sound effects and background music are **off by default**, play at a low, fixed volume, and the music pauses when the tab is hidden.

## Getting started

You need a current version of [Node.js](https://nodejs.org/) and npm.

```bash
npm install
npm run dev
```

Then open the address shown in the terminal.

### Scripts

| Command                | What it does                            |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Start the dev server                    |
| `npm run build`        | Type-check and build for production     |
| `npm run preview`      | Preview the production build            |
| `npm test`             | Run all tests once                      |
| `npm run test:watch`   | Run tests in watch mode                 |
| `npm run lint`         | Run ESLint                              |
| `npm run format`       | Format the code with Prettier           |
| `npm run format:check` | Check formatting without changing files |

## Tech stack

- [React](https://react.dev/) 19 and TypeScript 6 (strict), built with [Vite](https://vite.dev/) 8
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Zod](https://zod.dev/) 4 to validate share links and saved progress
- [Vitest](https://vitest.dev/) 5 and React Testing Library for tests
- Hand-written SVG charts and plain-text code listings, so there is no chart or highlighting library
- Web Audio for the optional sound effects and music loop (no audio files)
- Progress, sound, music and language settings are saved in `localStorage`. There is no backend.
- GitHub Actions runs format, lint, build, tests and `npm audit` on every push, pull request and weekly. Dependabot keeps dependencies current.

## How the code is organised

```
src/
  algorithms/   step generators (six sorts, two searches) and registries
  audio/        sound and music settings, Web Audio tones and music loop
  code/         code listings in TypeScript, Python and Java
  components/   board, code panel, game widgets, learning panels, screens
  game/         core (scoring, presets, stats), modes (the game rules), views
  hooks/        game hooks and shared hooks
  levels/       level data, progress and badges
  schemas/      Zod schemas for boxes, progress and share links
  test/         shared test setup and helpers
```

Each algorithm is a pure function that turns a list into a list of **steps** (compare, swap, select, write, sorted). Every mode reads the same steps, so adding an algorithm adds it to all the modes at once. The game rules are plain reducers with no React, which keeps them easy to test.

Tests sit next to the code they test. A shared "sort contract" test runs against every algorithm, and level tests check that every level can be finished with a perfect run. Fast operation counters used by the charts are tested against the step generators, so the two cannot drift apart.

For the full design, decisions and data model, see [`docs/Algorithm_Visualizer_Project_Documentation.md`](./docs/Algorithm_Visualizer_Project_Documentation.md).

## Roadmap

| Phase                                                     | Status  |
| --------------------------------------------------------- | ------- |
| Sorting: bubble, selection, insertion, merge, quick, heap | Done    |
| Game modes: Be the algorithm, Predict, Beat, Race         | Done    |
| Levels, stars, badges, Arcade, Practice, share links      | Done    |
| Watch screen, step log, call-stack panel, About screens   | Done    |
| Code listings in TypeScript, Python and Java              | Done    |
| Sound effects and background music                        | Done    |
| Deploy on Vercel, CI with `npm audit`, Dependabot         | Done    |
| Searching algorithms (linear, binary)                     | Done    |
| Pathfinding algorithms                                    | Planned |
| Security headers (CSP) on Vercel                          | Done    |
| Release polish: demo GIF                                  | Planned |

Also planned: a stricter security lint rule set (`eslint-plugin-security`).
