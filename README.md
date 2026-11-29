# Algorithm Visualizer

A game for learning how algorithms work. Instead of only watching an animation, you play the algorithm: answer each step, predict what comes next, beat it with fewer swaps, or guess which one wins a race.

> **Status: work in progress.** The sorting part is playable end to end. Merge, quick and heap sort, searching and pathfinding are planned but not built yet. See [Roadmap](#roadmap).
> **Live demo:** [algorithm-visualizer-eight-sand.vercel.app](https://algorithm-visualizer-eight-sand.vercel.app/)

## What you can do today

### Four game modes

| Mode                   | What you do                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Be the algorithm**   | Answer every step the way the algorithm would: swap or keep, or "new smallest" or keep for selection sort. A wrong answer costs a life.      |
| **Predict**            | Pick what the algorithm does next from three options. A wrong answer tells you the correct step.                                             |
| **Beat the algorithm** | Sort the boxes by swapping any two. Use fewer swaps than the algorithm.                                                                      |
| **Race**               | Guess which of two algorithms needs fewer operations (comparisons + swaps), then watch them run side by side. A tie can be the right answer. |

### Progress and extras

- **18 levels** on a winding map, each worth 1 to 3 stars. A level opens when you finish the one before it.
- **Arcade:** endless rounds that get harder. Lives, score and streak carry over, and your best score is saved.
- **Free practice:** pick the algorithm, order (ascending or descending), starting shape and box count.
- **Shareable challenges:** copy a link to a puzzle. Anyone who opens it plays the same boxes.
- **7 badges** in the trophy room, worked out from your stars and best Arcade score.
- **Hints** cost 5 points (never lives or stars) and open the Watch screen.

### Learning tools

- **Watch screen:** play, pause, step back and forward, change speed, jump on a timeline, and click the step log.
- **Code panel** in **TypeScript, Python and Java**. The current line is highlighted, and the variables are shown next to it.
- **Tutor:** after a wrong answer, the code line that explains the right answer is highlighted.
- **About panel** for each algorithm: what it does, an everyday comparison, when to use it, and its complexity.
- **About the sorts:** animated mini sorts, a chart of how the work grows with list size, and a chart of how the starting shape changes the work. Each chart has a data table.

### Algorithms

Bubble sort, selection sort and insertion sort, each in ascending and descending order.

### Comfort and accessibility

- Keyboard shortcuts: `S` / `K` (swap, keep), `N` / `K` (new smallest, keep), `1` to `3` (Predict and Race choices), `H` (hint). In Watch: `Space` plays or pauses, arrow keys step.
- Skip link, labelled boxes and stats, and live feedback for screen readers.
- Animations respect the "reduce motion" setting.
- Sound effects are **off by default** and play at a low, fixed volume.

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
- Web Audio for the optional sound effects
- Progress, sound and language settings are saved in `localStorage`. There is no backend.

## How the code is organised

```
src/
  algorithms/   step generators (bubble, selection, insertion) and the registry
  audio/        sound setting and Web Audio tones
  code/         code listings in TypeScript, Python and Java
  components/   board, code panel, game widgets, learning panels, screens
  game/         core (scoring, presets, stats), modes (the game rules), views
  hooks/        game hooks and shared hooks
  levels/       level data, progress and badges
  schemas/      Zod schemas for boxes, progress and share links
  test/         shared test setup and helpers
```

Each algorithm is a pure function that turns a list into a list of **steps** (compare, swap, select, sorted). Every mode reads the same steps, so adding an algorithm adds it to all the modes at once. The game rules are plain reducers with no React, which keeps them easy to test.

Tests sit next to the code they test. A shared "sort contract" test runs against every algorithm, and level tests check that every level can be finished with a perfect run.

For the full design, decisions and data model, see [`Algorithm_Visualizer_Project_Documentation.md`](./Algorithm_Visualizer_Project_Documentation.md).

## Roadmap

| Phase                                                | Status             |
| ---------------------------------------------------- | ------------------ |
| Sorting: bubble, selection, insertion                | Done               |
| Game modes: Be the algorithm, Predict, Beat, Race    | Done               |
| Levels, stars, badges, Arcade, Practice, share links | Done               |
| Watch screen, step log, About screens and charts     | Done               |
| Code listings in TypeScript, Python and Java         | Done               |
| Merge, quick and heap sort, with a call-stack panel  | Planned            |
| Searching algorithms                                 | Planned            |
| Pathfinding algorithms                               | Planned            |
| Release:                                             | Deployed on Vercel | Done |
| Release polish: demo GIF, security headers (CSP)     | Planned            |

Also planned: `npm audit` in CI, Dependabot, and a stricter security lint rule set.
