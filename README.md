# Build a 3D Workout App with Claude Code, MCP and MoveKit

**RepRoom** is a mobile workout app built with Expo and React Native. Tell it your goal, experience, equipment and how much time you have, and it builds today's workout. It then guides you through it set by set, with a looping 3D animation of every exercise.

- MoveKit API & free sample (no key): https://movekit.com/api-access?utm_source=createwithai&utm_medium=youtube&utm_campaign=workout-build
- Free 600+ exercise JSON/CSV dataset on GitHub (open source): https://github.com/movekit-dev/exercise-database
- MoveKit Agent Skills & MCP (GitHub): https://github.com/movekit-dev/agent-skills

> The 3D clips are **not** in this repo. You import them yourself (free sample or your own MoveKit license). See [Licensing](#licensing).

<p align="center">
  <img src="docs/screenshots/today.jpg" width="200" alt="Today: a 45-minute full-body workout with the plan below" />
  <img src="docs/screenshots/player.jpg" width="200" alt="Workout player: 3D clip of Barbell Lunges, set 3 of 3, 8 reps per side" />
  <img src="docs/screenshots/rest.jpg" width="200" alt="Rest timer at 1:30 with the next exercise shown" />
  <img src="docs/screenshots/complete.jpg" width="200" alt="Workout complete: 6 exercises, 18 sets, 1-week streak" />
</p>

## What the app does

- **Onboarding:** pick your goal (build muscle, get stronger, general fitness), experience level, the equipment you have (or none) and a workout length (10 to 60 minutes).
- **Today:** a workout made for you, balanced across legs, push, pull and core, with sets, reps and rest that match your goal. Shuffle it for a fresh one.
- **Workout player:** a full-screen 3D clip of each exercise, a set counter, a rest timer with a sound and vibration when rest ends, and a celebration screen at the end. Leave mid-workout and pick up where you left off.
- **Library:** search and filter every exercise by muscle and equipment, with form steps and common mistakes.
- **History:** past workouts, your weekly streak and a workouts-per-week chart.
- **Private and offline:** everything is stored on your phone. There's no account, no server, and the app never calls the internet.

## Setup, step by step (for beginners)

### 1. Install the tools

- **Node.js** LTS (version 20 or newer): https://nodejs.org
- **Git**: https://git-scm.com
- **Expo Go** on your phone, from the App Store or Google Play. Use the latest version (this app uses Expo SDK 58).

### 2. Get the code

```bash
git clone https://github.com/CreateWithAIHubAcc/3d-workout-app-claude-code-mcp-movekit.git
cd 3d-workout-app-claude-code-mcp-movekit
npm install
```

### 3. Import the free 12-exercise sample (no key needed)

```bash
npx movekit import
```

This downloads the free MoveKit sample (12 exercises with their 3D clips, posters and metadata) into a `movekit/` folder. You don't need an account or an API key.

### 4. Start the app

```bash
npm start
```

This first builds the exercise index from `movekit/catalog.json`, then starts the Expo dev server and shows a QR code in the terminal.

### 5. Open it in Expo Go

- **iPhone:** scan the QR code with the Camera app.
- **Android:** open Expo Go and tap **Scan QR code**.

Your phone and computer must be on the same Wi-Fi network. If the app won't load, stop the server (Ctrl+C) and run `npx expo start --tunnel`.

You can also press `w` in the terminal to open the web version in your browser.

> **Tip:** the free sample has only 2 bodyweight exercises, so "Bodyweight only" gives a very short workout. With the free sample, choose **Full gym** in onboarding to see a full workout. You can change your equipment later in Settings.

## Using your full MoveKit library (optional)

If you've bought MoveKit exercises:

1. Copy `.env.example` to `.env.local`. Git ignores `.env.local`, so it is never committed.
2. Paste your key after `MOVEKIT_API_KEY=`.
3. Run `npm run import`, then `npm start` again.

| You have | The import brings in |
| --- | --- |
| No key | The free 12-exercise sample |
| `MOVEKIT_API_KEY` in `.env.local` | Every exercise your MoveKit account owns |

Notes:
- Only the import command reads the key. It never goes into the app, and the app never calls the MoveKit API.
- Each file version can be downloaded a limited number of times per month (currently 20), so re-import only when you need to.
- The full library is about 1.3 GB. If a slow download stops with `delivery_expired`, run `npm run import` again: it keeps the files it already has and carries on.

## Licensing

**The code in this repo** is under the [LICENSE](LICENSE) file.

**The MoveKit exercise clips are not part of this repo**, and you must import them. They are covered by MoveKit's license:

- MoveKit packs are a **one-time commercial purchase**. You don't need a subscription to keep your files.
- A pack covers **600+ consistent 3D exercise animations, posters and structured metadata**, with **12 months of new releases included**.
- **One commercial license** covers your own apps, websites, courses and client projects, with **no attribution required**.
- You can **self-host the clips** or use optional **MoveKit Hosted URLs**.
- You **cannot** redistribute or resell the raw clip files in public repos or stock libraries, or use them to train AI models.

So please never commit `movekit/`, `src/generated/` or `.env.local`. `.gitignore` already excludes them.

## How it was built

RepRoom was built with **Claude Code**. The **MoveKit MCP server** let Claude search the exercise catalog, list its muscle and equipment filters and read form cues while designing the workout generator. The product spec is in [SPEC.md](SPEC.md), the visual design in [DESIGN.md](DESIGN.md), and the pre-release QA and security audit in [AUDIT.md](AUDIT.md).

Built with Expo SDK 58, Expo Router, TypeScript, expo-video and expo-image.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Builds the exercise index and starts the dev server (Expo Go / dev builds) |
| `npm run import` | Runs `npx movekit import` and rebuilds the exercise index |
| `npm run web` | Opens the web version |
| `npm test` | Unit tests (workout generator, search, history stats, session, index script) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Building for the app stores (EAS)

`.easignore` sends `movekit/` and `src/generated/` to EAS Build (git ignores them, but the app needs them) and keeps `.env.local` out. Run `npm run import` before `npx eas-cli@latest build`. A build with the full licensed library includes every clip (about 1.3 GB), so consider shipping a subset.

## Project layout

```
src/app/            screens (Expo Router): onboarding, tabs (Today, Library, History),
                    exercise/[slug], workout/player, workout/summary, history/[id], settings
src/catalog/        reads the generated index: search, filters, equipment rules
src/workout/        workout generator, sets/reps targets, session state, rest timer, cues
src/history/        streaks and weekly stats
src/storage/        on-device storage and the app store
src/components/     exercise video player, cards, chart, shared UI
scripts/            build-exercise-index.mjs (movekit/catalog.json → src/generated/exercises.ts)
movekit/            imported MoveKit data and media (git-ignored)
```
