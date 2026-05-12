## Problem Statement
I want to track my running distances throughout the year in a simple, lightweight desktop application that stores data locally in a human‑readable format (markdown) so I can see my progress, stay motivated, and optionally integrate with tools like Obsidian. The app should show the total distance run so far, visualize progress toward marathon milestones, and allow quick entry of each run (distance, date, shoe, time) via a modal.

## Solution
A native desktop app built with Rust (backend) and Tauri (frontend) that:
- Stores each run as a line in a yearly markdown file (e.g., `2026.md`) located in the platform‑specific app‑support folder.
- Displays the yearly total distance, marathon count, and an Olympic‑track visualization that fills incrementally with color cycles for each marathon completed.
- Provides a modal “Log Run” form with fields for distance (required), date (defaults to today, editable), shoe (optional), and time (optional, stored but not emphasized).
- Updates the total and track visualization in real time after each entry, persisting data by appending to the markdown file.
- Uses React + Vite + Material UI for the UI, styled with Futura (headings) and Inter (body) fonts, and implements the track shape with smooth fill animation.

## User Stories
1. As a runner, I want to see the total distance I have run this year on the home screen so I can gauge my overall progress.
2. As a runner, I want a visual track that fills as I accumulate distance, with each marathon represented by a distinct color, so I can see milestones at a glance.
3. As a runner, I want to click a “Log Run” button to open a modal where I can quickly enter the distance of my run.
4. As a runner, I want the date field in the log modal to default to today’s date but be editable so I can log past runs if needed.
5. As a runner, I want to optionally specify which shoes I wore for a run, stored alongside the distance, so I can track shoe usage.
6. As a runner, I want to optionally log the time of my run, stored in the data file but not highlighted in the UI, so I keep the focus on distance.
7. As a runner, I want the log modal to clear after submission (except the date resetting to today) so I can log another run quickly.
8. As a runner, I want the app to store data in a plain markdown file per year (e.g., `2026.md`) with lines formatted as `- YYYY-MM-DD: distance | shoe | HH:mm` so the data is portable, human‑readable, and editable outside the app.
9. As a runner, I want the app to parse the markdown file on start, compute totals, marathon count, and track fill progress, so the UI reflects all previously logged runs.
10. As a runner, I want the track visualization to animate smoothly when a new run is added, showing the filled portion growing from the previous total to the new total.
11. As a runner, I want the track’s base color to cycle through my defined palette (Oatmeal → Burning Flame → Truffle Trouble → Blue Fantastic → …) each time a marathon milestone is reached.
12. As a runner, I want the total distance displayed in miles and the marathon count shown as a percentage (or raw count) in the center of the track.
13. As a runner, I want the app to use Futura for headings and Inter for all other text to match my typographic preference.
14. As a runner, I want the app to be packaged as a lightweight native binary for Windows, macOS, and Linux via Tauri, so I can install and run it without external dependencies.
15. As a runner, I want the app to have no external database or server; all state resides in the local markdown file, ensuring privacy and simplicity.
16. As a runner, I want the app to handle missing shoe or time fields gracefully (e.g., empty fields) when reading or writing the markdown file.
17. As a runner, I want the app to validate that distance is a positive number and the date is not in the future before accepting a run entry.
18. As a runner, I want the app to provide clear feedback (e.g., toast or inline message) if the run entry fails validation.
19. As a runner, I want the app to support keyboard shortcuts (e.g., Enter to submit, Escape to close modal) for faster interaction.
20. As a runner, I want the app to be usable immediately after launch, with no configuration required beyond the first run creating the data directory and file.

## Implementation Decisions
- **Backend (Rust)**: 
  - Module `storage`: handles locating the app‑support directory, creating/reading/writing the yearly markdown file, parsing lines into run structs, and appending new entries.
  - Module `metrics`: computes total distance, marathon count (distance / 26.2), and track fill progress (percentage of current marathon).
  - Module `date_time`: utilities for defaulting to today’s date, parsing ISO dates, and formatting times.
  - Module `tauri_handler`: defines Tauri commands exposed to the frontend (e.g., `get_runs`, `add_run`, `get_total`, `get_marathon_percentage`).
- **Frontend (React + Vite + Material UI)**:
  - Component `TrackVisualization`: SVG or Canvas rendering of an Olympic‑track shape with dynamic fill based on progress, color cycling per marathon, and smooth animation on update.
  - Component `HomeScreen`: displays total distance, marathon percentage, and the TrackVisualization; contains the “Log Run” button.
  - Component `LogRunModal`: modal form with distance input (numeric), date picker, shoe input (text), time picker (time-only), and submit/clear logic; uses Material UI components.
  - State management via React hooks (or Context) to hold runs list, totals, and UI flags.
  - Styling: CSS imports for Futura and Inter fonts; Material UI theme overrides to use these fonts.
  - Animation: CSS transitions or Framer Motion for smooth fill growth.
- **Tauri Configuration**:
  - Build configuration to produce a single binary per platform.
  - Allowlist for filesystem (read/write app‑support directory) and dialogs if needed.
  - Window size set to a fixed dimension suitable for the track UI.
- **Data Format**:
  - Each line: `- YYYY-MM-DD: distance | shoe | HH:mm`
  - Trailing empty fields allowed (e.g., `| |` or `|`).
  - Parser splits by `|` and trims whitespace; missing shoe or time results in empty strings.
- **Testing Decisions**:
  - Unit tests for Rust `storage` module: test file creation, parsing various line formats, appending entries, and handling malformed lines.
  - Unit tests for Rust `metrics` module: test total calculation, marathon percentage, and edge cases (zero runs, exact marathon multiples).
  - Frontend unit tests (using Vitest/react-testing-library) for:
    - `LogRunModal`: validates input, calls the appropriate Tauri command on submit, resets form.
    - `TrackVisualization`: computes correct fill percentage and color based on given progress and marathon count.
  - Integration tests (end‑to‑end with Tauri’s API) to verify that adding a run via the UI updates the displayed total and persists to the markdown file.
  - Snapshot tests for rendered UI components to ensure visual regressions are caught.
  - Prior art: similar tests exist in the Tauri examples and the existing Rust calculator project (if any) can be referenced for command‑handler patterns.
- **Out of Scope**:
  - Tracking additional metrics beyond distance, shoe, and time (e.g., heart rate, elevation, route mapping).
  - Social sharing, cloud sync, or online leaderboards.
  - Advanced analytics (pie charts, heatmaps, trends over months).
  - Voice entry or integration with wearable APIs.
  - Customization of color palette or typography beyond the provided values.
  - Localization/internationalization.
  - Automated backup or versioning of the markdown file.
- **Further Notes**:
  - The app follows a “file over app” philosophy: data remains accessible and editable in any text editor or Obsidian vault, encouraging long‑term portability.
  - Color palette and marathon‑based cycling are fixed per user request; future versions could expose settings if desired.
  - The track shape is an elongated oval (stadium) composed of two straight sides and two semicircular ends; precise SVG path can be derived from standard track dimensions (84.39 m straights, radius 36.5 m for curves).
  - Because the data is append‑only, file rewrites are unnecessary, keeping I/O lightweight.
  - Error handling: if the yearly file cannot be read or written, the app should display an error notification and allow the user to choose an alternate data folder.
