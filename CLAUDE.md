# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This App Is

A Tauri desktop app for tracking running mileage against marathon progress. The frontend is React + Material UI; the backend is Rust. Data is stored as human-readable markdown files on disk (`~/.local/share/RunningCalculator/{YYYY}.md`), one per year.

## Commands

### Frontend (React + Vite)
```bash
npm run dev        # Start Vite dev server on port 5173
npm run build      # Production build → dist/
npm run preview    # Preview built app
```

### Backend (Rust + Tauri)
```bash
cd src-tauri && cargo test          # Run all Rust unit tests
cd src-tauri && cargo test <name>   # Run a single test by name
cd src-tauri && cargo build         # Build Rust backend only
```

### Full App (Tauri)
```bash
npm run tauri dev    # Launch full desktop app (starts Vite + Rust together)
npm run tauri build  # Build distributable binary
```

## Architecture

The app uses Tauri 2's IPC model: the React frontend calls Rust backend functions via `invoke()`, and the Rust backend handles all filesystem I/O.

### Data Flow
1. Frontend calls `invoke('command_name', { args })` from `useRuns.js`
2. Rust handler in `src-tauri/src/main.rs` validates input and delegates to modules
3. `storage.rs` reads/writes the yearly `.md` file and parses `Run` structs
4. `metrics.rs` computes totals from the runs list
5. Updated data is returned to the frontend; the `useRuns` hook refreshes state

### Data Format
Each run is one line in `~/.local/share/RunningCalculator/{YYYY}.md`:
```
- YYYY-MM-DD: distance | shoe | HH:mm
```
Shoe and time are optional. Runs are kept sorted descending by date. The `update_run` command identifies a run by matching all its original fields, then replaces it.

### Key Modules

**`src-tauri/src/storage.rs`** — Core persistence. `parse_line()` handles the markdown format; `add_run()` appends then re-sorts; `update_run()` finds by exact match and replaces. Has the most unit tests.

**`src-tauri/src/metrics.rs`** — Pure calculation: sums distances, divides by 26.2 to get `marathon_count`, and computes `track_progress` (0.0–1.0) as the fractional remainder of the current marathon.

**`src/hooks/useRuns.js`** — Single source of truth for frontend state. All components call `addRun()` / `updateRun()` / `refresh()` from this hook rather than invoking Tauri directly.

**`src/components/TrackVisualization.jsx`** — SVG stadium track with stroke-dasharray animation. Color cycles through Oatmeal (#D4C5A9), Burning Flame (#FF5A35), Truffle Trouble (#6B4226), Blue Fantastic (#2979FF) indexed by `marathonCount % 3`.

### Shoe ID Convention
Shoes are stored as `"NNN:Name"` (e.g., `"001:Nike"`). `LogRunModal.jsx` auto-suggests previous shoes and assigns the next sequential ID to new entries.

## No Linting/Formatting Tooling

There is no ESLint, Prettier, or TypeScript configured. The frontend is plain JSX. Rust formatting follows standard `cargo fmt` conventions.

## No Frontend Tests

Only the Rust backend has unit tests (in `storage.rs` and `metrics.rs`). There are no frontend test files or test framework configured.
