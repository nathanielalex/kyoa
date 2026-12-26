# Kyoa

Kyoa is a desktop habit tracker for building consistent routines. It helps you visualize daily progress through contribution heatmaps, track streaks over time, and earn milestone achievements inside a playful interface.

## Screenshots

### Dashboard

![Kyoa Dashboard](screenshots/home-dashboard.png)

### Habit Detail & Contribution Heatmap

![Kyoa Habit Detail and Heatmap](screenshots/habit-detail.png)

### Milestones

![Kyoa Milestones](screenshots/milestones.png)

## Features

- **Habit Management**: Create, edit, archive/unarchive, and delete habits with icons, colors, categories, and schedules (daily, weekly target, or specific days).
- **Daily Check-ins & Heatmaps**: Log daily completions with intensity levels, view GitHub-style contribution heatmaps, and inspect monthly breakdowns (`HabitDetailPage`).
- **Streaks & Overview**: Monitor active streaks and overall completion stats, search habits, filter by category, and switch between Active and Archived views (`HomePage`, `HeroStats`).
- **Milestones**: Unlock and track per-habit streak milestone achievements (7, 30, 60, 100, and 365 days) (`MilestonesPage`).
- **Local Authentication & Storage**: Local user accounts backed by per-user SQLite databases via `better-sqlite3`.
- **Preferences & Account Settings**: Configure Habit & Tracking, Appearance & Feedback, and Profile & Account options on `/settings` (`SettingsPage`).

## Tech Stack

- **Desktop**: Electron (`electron-vite`)
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router, `lucide-react`
- **Database**: `better-sqlite3`

## Project Structure

```text
src/
├── main/       # Electron main process, local auth, SQLite repositories, IPC handlers
├── preload/    # Typed IPC bridge exposed to the renderer
├── renderer/   # React UI, pages, components, styles, and utilities
└── shared/     # Shared TypeScript types, IPC channels, schedule/settings/milestone helpers
```

## Getting Started

### Prerequisites

- Node.js and npm

### Install

```bash
npm install
```

### Development & Checks

```bash
# Start the Electron app in development mode
npm run dev

# Run TypeScript typechecks (node + web)
npm run typecheck

# Run ESLint
npm run lint

# Format code with Prettier
npm run format

# Preview the built app
npm run start
```

### Building

```bash
# Typecheck and build the Electron bundle
npm run build

# Platform-specific installers / packages
npm run build:win
npm run build:mac
npm run build:linux
```
