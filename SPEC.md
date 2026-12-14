# RepRoom: Product Spec

**Status:** Draft for review. Nothing has been built yet.
**Date:** 15 December 2026
**Platform:** iPhone and Android, built with Expo (React Native, TypeScript, Expo Router)
**Exercise content:** MoveKit (3D exercise animations and exercise data)

---

## 1. What RepRoom is

RepRoom is a workout app. You tell it your goal, your experience, the equipment you have and how long you want to train. It then gives you a workout for today. Every exercise has a looping 3D animation that shows the movement, so you always know what to do.

While you train, RepRoom counts your sets, runs your rest timer and shows you what comes next. When you finish, the workout goes into your history, where you can see your sessions, your weekly streak and a simple chart.

**Three promises the app keeps:**

1. **Anyone can run it with no account and no key.** Out of the box it uses MoveKit's free sample of 12 exercises.
2. **It grows by itself.** If you add a MoveKit API key, the same import brings in the full licensed library. The app picks up every new exercise without any code changes.
3. **It works offline.** Every animation, poster and piece of exercise text is stored on the phone. The finished app never contacts MoveKit or any other server.

---

## 2. What the MoveKit content looks like

Before writing this spec I studied the free sample and the catalogue filters through the MoveKit MCP server.

### 2.1 The free sample (12 exercises)

| Exercise | Main muscles | Equipment | Movement pattern | Difficulty |
|---|---|---|---|---|
| Dumbbell Goblet Squat | Glutes, Quadriceps | Dumbbell | Squat | Beginner |
| Single Legged Romanian Deadlifts | Glutes, Hamstrings | Bodyweight | Hinge | Beginner |
| Supermans | Lower Back | Bodyweight | Core | Beginner |
| Dumbbell Seated Overhead Press | Shoulders | Dumbbell, Bench | Push | Beginner |
| Dumbbell Decline Skullcrusher | Triceps | Dumbbell, Bench | Isolation | Beginner |
| Dumbbell Single Leg Calf Raise | Calves | Dumbbell, Weight Plate, Squat Rack | Isolation | Beginner |
| Machine Pulldown | Back | Cable Machine | Pull | Beginner |
| Cable Row Bar Standing Row | Back | Cable Machine | Pull | Beginner |
| Machine Pec Fly | Chest | Machine | Isolation | Beginner |
| EZ Bar Preacher Curl | Biceps | Barbell, Bench | Isolation | Beginner |
| Kettlebell Swing | Glutes, Hamstrings | Kettlebell | Hinge | Intermediate |
| Barbell Hip Thrust | Glutes | Barbell, Bench | Hinge, Isolation | Intermediate |

**What this tells us about the app's design:**

- The sample is small and mostly gym equipment. A user with only dumbbells and no bench has just 3 sample exercises they can do (goblet squat, single-leg Romanian deadlift and supermans). The workout generator must still produce a sensible session from a pool that small, and say so honestly (see 5.3).
- Ten of the 12 are beginner and none are advanced. Experience level therefore has to adjust the sets, reps and rest as well as filter exercises, or intermediate and advanced users would get almost nothing.

### 2.2 Fields every exercise record has

Each MoveKit exercise comes with:

| Field | Example | Used for |
|---|---|---|
| `id`, `slug` | `106`, `dumbbell-goblet-squat` | Stable keys. History stores these, so old workouts keep working after the library grows. |
| `name`, `aliases` | "Dumbbell Goblet Squat", "DB Goblet Squat" | Card titles and search |
| `primaryMuscles`, `secondaryMuscles` | Glutes, Quadriceps | Muscle filter and the detail screen |
| `equipment`, `implementsNeeded` | Dumbbell; 1 | Equipment filter, the generator, and the "1 dumbbell" vs "2 dumbbells" label |
| `movementPattern` | Squat, Hinge, Push, Pull, Core, Isolation… | Balancing a workout |
| `difficulty` | beginner / intermediate / advanced | Matching experience level |
| `durationSeconds` | 6.93 | Length of one loop of the clip |
| `description`, `instructions`, `commonMistakes` | Step-by-step cues | Detail screen and player |
| `assets` | the video (MP4) and the poster image | Animation and card image |

### 2.3 Catalogue filters (the full library)

- **16 muscles:** Adductors, Back, Biceps, Calves, Chest, Core, Forearms, Glutes, Hamstrings, Lower Back, Neck, Quadriceps, Shoulders, Tibialis, Trapezius, Triceps.
- **29 equipment types**, including Bodyweight, Dumbbell, Barbell, Bench, Kettlebell, Band, Box, Cable Machine, Machine, Pull-up Bar, Suspension Straps, Squat Rack, Weight Plate, Chair, Wall, Towel and others.
- **3 difficulties:** beginner, intermediate, advanced.
- **14 movement patterns.** The sample uses six of them: Squat, Hinge, Push, Pull, Core and Isolation.

**Rule:** the app never hard-codes these lists. Filter chips and onboarding options are built from whatever values appear in the imported exercises. If the library adds a new piece of equipment, it shows up in the app automatically.

### 2.4 The media

- Each clip is a **landscape 16:9, silent, looping H.264 MP4**, paired with a poster image of its first frame.
- MoveKit's rule for showing them: show the poster first, then play the video muted, looping and inline. If the phone has **Reduce Motion** turned on, or the video fails to load, keep showing the poster.
- The sample import is 12 exercises: 24 files, roughly 45 MB.

---

## 3. Media and licensing rules

These rules come from the user's requirements and from MoveKit's own documentation and licence. The build must follow all of them.

| # | Rule | Why |
|---|---|---|
| L1 | All exercise media comes from `npx movekit import`, and nowhere else. | One source of truth for clips, posters and data |
| L2 | **With no API key**, the import brings in the free 12-exercise sample. No signup is needed. | Anyone can clone the project and run it |
| L3 | **If `MOVEKIT_API_KEY` is set in `.env.local`**, the same command brings in every exercise the account owns. | Upgrading means adding the key and re-running the import, with no code changes |
| L4 | Raw clips, posters and `catalog.json` are **never committed to git**. The `movekit/` folder and `.env.local` are listed in `.gitignore`. | MoveKit's licence forbids redistributing raw media, and the key is a secret |
| L5 | The app reads its exercises **only from the imported `catalog.json`**. There is no exercise list written into the code. | The app grows with the library |
| L6 | The finished app **never calls the MoveKit API** and never uses MoveKit's watermarked preview links (`previews.movekit.com`). | MoveKit's rule. Previews are for planning only and must not ship. |
| L7 | The API key is **never printed, committed or bundled into the app**. Only the import command on the developer's computer reads it. | It is a secret |
| L8 | The app never offers clips as downloads and never lets users save or share the raw files. | Licence terms (https://movekit.com/license) |
| L9 | The full `catalog.json` is not bundled as-is. A build step copies only the fields the app needs into a generated file, which is also git-ignored (see 8.2). | MoveKit asks that `catalog.json`, which lists every licensed file, stays out of client code |
| L10 | Don't re-run the import needlessly. Each version of a file can be downloaded **20 times a month** per account. The importer skips files that are already present. | MoveKit download limit |
| L11 | Never set `MOVEKIT_REPLACE_IMPORT` automatically. If the importer refuses to overwrite an existing import, a person decides. | MoveKit's safeguard against losing an owned import |

---

## 4. Screens and navigation

### 4.1 Screen list

| # | Screen | What it's for |
|---|---|---|
| 1 | Welcome | First launch only. One sentence about RepRoom and a "Get started" button. |
| 2 | Onboarding: Goal | Build muscle, Get stronger or General fitness |
| 3 | Onboarding: Experience | Beginner, Intermediate or Advanced |
| 4 | Onboarding: Equipment | Choose what you have (presets plus individual toggles) |
| 5 | Onboarding: Workout length | 20, 30, 45 or 60 minutes |
| 6 | Today (tab) | Today's generated workout and a Start button |
| 7 | Library (tab) | Every exercise as a card, with search and filters |
| 8 | History (tab) | Past workouts, total sessions, weekly streak and a chart |
| 9 | Exercise detail | Animation, muscles, instructions and common mistakes |
| 10 | Workout player | Full-screen guided workout |
| 11 | Workout summary | Shown after finishing. Saves the session to History. |
| 12 | Settings | Edit your onboarding answers, see the library status and reset data |
| 13 | "Library not imported" | Shown instead of everything else if the import hasn't been run (developer-facing) |

### 4.2 Navigation map

```
App opens
 ├─ No exercises imported? ─────────────► "Library not imported" screen (how to run the import)
 ├─ No saved profile? ──────────────────► Welcome → Goal → Experience → Equipment → Length ─┐
 │                                                                                           │
 └─ Profile saved ──────────────────────► Tabs ◄─────────────────────────────────────────────┘
                                           │
        ┌──────────────────────────────────┼───────────────────────────────┐
        ▼                                  ▼                               ▼
      TODAY                             LIBRARY                         HISTORY
        │  tap an exercise ──► Exercise detail ◄── tap a card             │  tap a session
        │                                                                  ▼
        │  ⚙ (header) ──► Settings ──► edit answers (reuses onboarding)   Session detail (read-only)
        │
        └─ "Start workout" ──► Workout player (full screen)
                                   │  finish  ──► Workout summary ──► back to Today (+ History updated)
                                   └─ quit    ──► "End workout?" → save partial / discard
```

---

## 5. Features in detail

### 5.1 Onboarding

**What the user sees:** four short steps, one question each, with a progress bar and a Back button. Every option is a large tappable card.

1. **Goal:** Build muscle · Get stronger · General fitness
2. **Experience:** Beginner (new or returning) · Intermediate (training regularly for 6 months or more) · Advanced (2 years or more)
3. **Equipment:** three quick presets, then a list of toggles for fine-tuning.
   - *Bodyweight only*
   - *Home* (Bodyweight, Dumbbell, Bench, Band, Kettlebell)
   - *Full gym* (everything)
   - The toggles list every equipment type found in the imported library. **Bodyweight is always on.**
   - A live line under the list shows how many exercises are available, for example "18 of 24 exercises available with this equipment."
4. **Workout length:** 20 · 30 · 45 · 60 minutes

**Rules:**
- The answers are saved **on the phone only**. There is no account and no cloud.
- The answers can be changed later in Settings. Changing them regenerates today's workout if it hasn't been started.
- If the chosen equipment leaves no exercises at all, the user sees: "None of the current exercises match this equipment. Add Bodyweight or more equipment." Continue is disabled until that's fixed.

### 5.2 Today screen

**What the user sees:**
- A greeting with the date, and the workout's title, such as "Full Body · 30 min · 5 exercises."
- A list of exercises. Each row shows the poster thumbnail, the name, the main muscles and the target, such as **3 × 10 · rest 90 s**.
- A big **Start workout** button.
- A small **Shuffle** button that generates a different workout from the same rules.
- If a workout was already completed today, a "Done for today ✓" banner appears, with an option to do another.

Tapping a row opens Exercise detail. Today's workout stays the same for the whole day until the user shuffles it or changes Settings.

### 5.3 How the workout is generated

1. **Find the exercises you can do.** Keep only the exercises whose equipment you have.
   - Default rule: you need *every* item listed for the exercise. See open question Q1.
2. **Match your experience.**
   - Beginners get beginner exercises.
   - Intermediate users get beginner and intermediate.
   - Advanced users get all levels.
   - If that leaves fewer than 3 exercises, the next level down is allowed in.
3. **Decide how many exercises.** 20 min → 4 · 30 min → 5 · 45 min → 6 · 60 min → 7.
4. **Balance the session.** Choose in rotating order: a lower-body move (Squat or Hinge), a Push, a Pull, then Core or Isolation, then repeat. No exercise appears twice. Exercises not done in the last few workouts are preferred, so sessions vary.
5. **Set the targets from the goal:**

| Goal | Sets | Reps | Rest |
|---|---|---|---|
| Build muscle | 3–4 | 8–12 | 90 s |
| Get stronger | 4–5 | 4–6 | 150 s |
| General fitness | 2–3 | 12–15 | 60 s |

   - **Experience adjusts it:** beginners use the lower end of sets, and advanced users the upper end.
   - Isolation and Core exercises take 30 s less rest, with a minimum of 45 s.
   - Exercises done one side at a time (for example "Single Leg…") show reps as "per side."

6. **Check the time.** The estimated duration is (sets × 45 s of work) + rest time + 60 s per exercise for setup. If it runs past the chosen length, drop sets, then drop an exercise.
7. **Too few exercises.** If fewer exercises are available than the length calls for, use them all and add a set to each, up to the maximum for the goal. Show a gentle note: "Your library has N exercises for your equipment. Add a MoveKit key or more equipment for more variety."

All of this runs on the phone, from the imported exercises only. The same inputs on the same day give the same workout, unless the user shuffles.

### 5.4 Exercise library

**What the user sees:**
- A search box at the top. It matches the name, aliases and muscles, ignores capital letters and tolerates partial words.
- Two rows of filter chips: **Muscle** and **Equipment**. The chips are built from the imported data. Multiple chips can be selected, and a "Clear" link resets them.
  - Within one row, chips mean *any of* (Chest or Back).
  - Across rows, they mean *both* (Chest and Dumbbell).
- An optional **"Only what I can do"** toggle that applies your saved equipment.
- A grid of cards, two per row. Each card shows the **poster image** (16:9), the name, the main muscle and an equipment icon or label.
- A result count ("12 exercises"). If nothing matches, the empty state offers "Clear filters."

Cards show the poster only. They never play video, which keeps scrolling smooth and saves battery.

### 5.5 Exercise detail

**What the user sees, from top to bottom:**
1. **The animation:** 16:9, looping, muted and inline. The poster shows first, then the video plays. With Reduce Motion on, or if the video can't load, the poster stays.
2. Name, difficulty badge and equipment (for example "Dumbbell × 1").
3. **Muscles:** primary muscles as solid chips, secondary as outlined chips. If there are no secondary muscles, that row is hidden.
4. **How to do it:** the numbered steps from `instructions`.
5. **Common mistakes:** a list from `commonMistakes`, each with a warning icon.
6. A short description at the top of the text, if MoveKit provides one.

All text comes straight from the MoveKit data. RepRoom writes no exercise text of its own.

### 5.6 Workout player

**What the user sees:** a dark full-screen view.

- **Top:** the exercise's animation filling the width, 16:9, looping.
- **Middle:** the exercise name in large type, then **"Set 2 of 3"** and **"10 reps"** (or "10 reps per side").
- **Bottom:** a big **Set done** button.
- **Small controls:** ✕ (end workout), a list icon (see the whole workout), and "Skip exercise."

**Flow:**
1. The user taps **Set done** and the rest timer starts on its own, counting down from the rest time.
2. **During rest:**
   - A large countdown ring.
   - "+15 s" and "Skip rest" buttons.
   - An **Up next** card with the poster and name of the next exercise and its target. If it's another set of the same exercise, it says "Set 3 of 3 · same exercise."
3. **When rest ends:** a short vibration and sound, then the next set or exercise appears.
4. After the last set of the last exercise, the **Workout summary** opens.

**Rules:**
- The timer uses clock time, not a running counter. If the phone locks or the user switches apps, the timer is still correct when they come back.
- The screen stays awake during a workout.
- The video runs muted, so it never interrupts the user's music.
- Ending early asks "Save what you've done?" with the options **Save** and **Discard**.
- If the app is closed during a workout, it offers to resume when reopened. The workout can be resumed until midnight.

### 5.7 Workout summary

- "Workout complete 🎉", the duration, exercises completed and total sets.
- The updated weekly streak.
- **Done** saves the session and returns to Today.

### 5.8 History

**What the user sees:**
- **Three numbers at the top:** Total sessions · Current weekly streak · This week (for example "2 workouts").
- **A chart:** bars showing the number of workouts in each of the last 8 weeks, with the current week highlighted.
- **A list of past workouts,** newest first. Each shows the date, title, duration and number of exercises. Tapping one opens a read-only view of what was done.
- **Empty state:** "No workouts yet. Your first one is on the Today tab."

**How the weekly streak works:**
- A week runs Monday to Sunday, in the phone's local time.
- A week counts if it has at least one completed workout.
- The streak is the number of counted weeks in a row, ending this week or last week. An unfinished current week doesn't break the streak until it's over.

Partially saved workouts count toward totals and the streak, and are marked "Ended early."

If a past workout includes an exercise that is no longer in the imported library, it still shows with its saved name and a grey placeholder instead of the poster.

---

## 6. Data model

All data lives on the phone. Exercise data is read-only and comes from the import. User data is saved with the phone's local storage.

### 6.1 Exercise (read-only, generated from `catalog.json`)

```ts
type Difficulty = "beginner" | "intermediate" | "advanced";

interface Exercise {
  id: string;                  // MoveKit id, e.g. "106"
  slug: string;                // MoveKit slug, e.g. "dumbbell-goblet-squat"
  name: string;
  aliases: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string[];
  implementsNeeded: number | null;
  movementPattern: string[];
  difficulty: Difficulty;
  durationSeconds: number;
  description?: string;
  instructions: string[];
  commonMistakes: string[];
  video: number;               // bundled asset (Metro require() id)
  poster: number;              // bundled asset (Metro require() id)
}
```

### 6.2 User data (saved on the phone)

```ts
type Goal = "build_muscle" | "get_stronger" | "general_fitness";
type Experience = "beginner" | "intermediate" | "advanced";

interface Profile {
  version: 1;
  goal: Goal;
  experience: Experience;
  equipment: string[];         // MoveKit equipment names; always includes "Bodyweight"
  workoutMinutes: 20 | 30 | 45 | 60;
  createdAt: string;           // ISO date
  updatedAt: string;
}

interface PlannedExercise {
  slug: string;                // join key back to the catalog
  name: string;                // copied, so history survives library changes
  sets: number;
  reps: string;                // "10", "8 per side"
  restSeconds: number;
}

interface PlannedWorkout {
  id: string;
  date: string;                // "2026-12-15" local date
  title: string;               // "Full Body · 30 min"
  seed: number;                // makes Shuffle reproducible
  items: PlannedExercise[];
}

interface CompletedSet { slug: string; setNumber: number; completedAt: string; }

interface ActiveSession {      // present only while a workout is in progress
  workout: PlannedWorkout;
  startedAt: string;
  completedSets: CompletedSet[];
  restEndsAt: string | null;   // clock-based rest timer
}

interface WorkoutLog {
  id: string;
  workout: PlannedWorkout;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  completedSets: CompletedSet[];
  endedEarly: boolean;
}
```

### 6.3 Where it's stored

| Key (AsyncStorage) | Contents |
|---|---|
| `reproom.profile.v1` | `Profile` |
| `reproom.today.v1` | today's `PlannedWorkout` |
| `reproom.active.v1` | `ActiveSession` (deleted when the workout ends) |
| `reproom.history.v1` | `WorkoutLog[]` |

Stats (totals, streak, chart) are always **calculated** from history, never stored separately, so they can't drift out of sync. Settings has a "Reset all data" button, which asks for confirmation.

---

## 7. File structure

```
RepRoom/
├─ SPEC.md                         ← this document
├─ README.md                       ← setup + import instructions (section 8)
├─ app.json                        ← Expo config (name "RepRoom", portrait)
├─ package.json                    ← scripts: import, start, test …
├─ tsconfig.json
├─ .gitignore                      ← includes movekit/, .env.local, src/generated/
├─ .easignore                      ← same as .gitignore but KEEPS movekit/ (see 8.4)
├─ .env.example                    ← MOVEKIT_API_KEY= (empty; safe to commit)
├─ .env.local                      ← your key, optional — NEVER committed
│
├─ movekit/                        ← written by `npx movekit import` — NEVER committed
│  ├─ catalog.json                 ← the exercise records
│  ├─ status.json                  ← what was imported, missing, unused
│  ├─ README.md                    ← MoveKit's own notes
│  └─ assets/                      ← MP4 clips + poster images
│
├─ scripts/
│  └─ build-exercise-index.mjs     ← reads movekit/catalog.json → writes src/generated/
│
├─ app/                            ← Expo Router screens
│  ├─ _layout.tsx                  ← root: checks library + profile, redirects
│  ├─ not-imported.tsx             ← "Library not imported" screen
│  ├─ onboarding/
│  │  ├─ _layout.tsx
│  │  ├─ index.tsx                 ← Welcome
│  │  ├─ goal.tsx
│  │  ├─ experience.tsx
│  │  ├─ equipment.tsx
│  │  └─ length.tsx
│  ├─ (tabs)/
│  │  ├─ _layout.tsx               ← Today · Library · History
│  │  ├─ index.tsx                 ← Today
│  │  ├─ library.tsx
│  │  └─ history.tsx
│  ├─ exercise/[slug].tsx          ← Exercise detail
│  ├─ history/[id].tsx             ← Past session (read-only)
│  ├─ workout/
│  │  ├─ player.tsx                ← full-screen modal
│  │  └─ summary.tsx
│  └─ settings.tsx
│
├─ src/
│  ├─ generated/                   ← written by the script — NEVER committed
│  │  └─ exercises.ts
│  ├─ catalog/
│  │  ├─ index.ts                  ← getExercises(), getBySlug(), getFilters()
│  │  └─ search.ts                 ← search + filter logic
│  ├─ workout/
│  │  ├─ generate.ts               ← the generator (5.3), pure function
│  │  ├─ targets.ts                ← goal × experience → sets/reps/rest
│  │  └─ timer.ts                  ← clock-based rest timer
│  ├─ history/
│  │  └─ stats.ts                  ← totals, weekly streak, weekly chart data
│  ├─ storage/
│  │  └─ store.ts                  ← load/save profile, today, active, history
│  └─ components/
│     ├─ ExerciseVideo.tsx         ← poster-first, muted, looping, reduced-motion aware
│     ├─ ExerciseCard.tsx
│     ├─ FilterChips.tsx
│     ├─ RestTimer.tsx
│     └─ WeeklyChart.tsx
│
└─ __tests__/                      ← unit tests for generate, stats, search, timer
```

**Main libraries:** `expo-router`, `expo-video` (the animations), `expo-image` (posters), `@react-native-async-storage/async-storage`, `expo-keep-awake`, `expo-haptics`, `react-native-svg` (the chart), and Jest with `jest-expo` for tests.

---

## 8. Importing the exercises: exact steps

### 8.1 First time (free sample, no key)

From the project folder:

```powershell
npm install
```

```powershell
npm run import
```

`npm run import` runs two things:

1. `npx movekit import` downloads the 12 sample clips, their posters and `catalog.json` into `movekit/`. Expected output: "MoveKit import complete (sample): 12 exercises, 24 files …"
2. `node scripts/build-exercise-index.mjs` reads `movekit/catalog.json` and writes `src/generated/exercises.ts`.

Then start the app:

```powershell
npx expo start
```

`npm start` also runs step 2 first, so the generated file is always up to date.

### 8.2 What the index script does (and why it exists)

The phone can't open a folder and look around at runtime. Every bundled video and image has to be listed for the bundler ahead of time. The script:

1. Reads `movekit/catalog.json`. This is the **only** source of exercises.
2. For each exercise, finds its video and poster files in `movekit/assets/` and **skips any exercise whose files are missing**, with a warning.
3. Writes `src/generated/exercises.ts`. That file holds each exercise's display fields (section 6.1) plus a `require("../../movekit/assets/…")` line for its video and poster. It leaves out asset hashes, versions and licence details, which follows L9.
4. If `catalog.json` doesn't exist, it writes an empty list instead of failing. The app then shows the "Library not imported" screen, which explains how to run the import.

Because this file is generated from whatever was imported, adding exercises never requires a code change.

### 8.3 Upgrading to the full licensed library

1. Buy a MoveKit pack or clips. The key is on your MoveKit purchases page.
2. Create a file named `.env.local` in the project folder containing:
   ```
   MOVEKIT_API_KEY=your-key-here
   ```
   (`.env.example` shows the format. `.env.local` is git-ignored.)
3. Run the import again:
   ```powershell
   npm run import
   ```
   It now downloads everything the account owns into the same `movekit/` folder. Files already there are skipped.
4. Restart the app. The new exercises appear in the library, filters and generated workouts.

**Notes:**
- If the importer stops and says it would replace an existing import, read its message and decide yourself. Don't force it (L11).
- Removing the key and re-importing will *not* wipe a licensed import. The importer refuses rather than replace owned files.

### 8.4 Re-importing on a new computer or after a fresh clone

The media isn't in git, so every fresh copy of the project needs `npm install` then `npm run import`. Re-running on a machine that already has the files downloads nothing new. Remember the limit of **20 downloads per file version per month** (L10).

**Cloud builds (EAS):** EAS uploads the project but skips git-ignored files by default, so the clips would be missing from the app. The project therefore includes an `.easignore` file that copies `.gitignore` but *keeps* `movekit/` and `src/generated/`. It still excludes `.env.local`. Run the import on your computer before building, and the files travel with the build upload without ever entering git.

### 8.5 `.gitignore` entries (required)

```
# MoveKit media and data: licensed, re-import with `npm run import`
movekit/
src/generated/

# Secrets
.env.local
.env*.local
```

---

## 9. Test checklist

Tick each item before calling a version done.

### Setup and licensing
- [ ] Fresh clone, no `.env.local`, then `npm install && npm run import` imports exactly 12 exercises and the app runs.
- [ ] `git status` after importing shows **nothing** inside `movekit/` or `src/generated/`, and no `.env.local`.
- [ ] `git ls-files` contains no `.mp4`, `.webp`, `.jpg` or `catalog.json`.
- [ ] Searching the code for any sample exercise name (for example "Goblet") finds nothing outside `movekit/`, `src/generated/` and tests.
- [ ] Searching the app code for `previews.movekit.com` and `api.movekit.com` finds nothing.
- [ ] With the import deleted, the app shows the "Library not imported" screen instead of crashing.
- [ ] With a valid key in `.env.local`, `npm run import` brings in more than 12 exercises, and the library count rises with no code change.
- [ ] The key never appears in the console output, the built app or git.
- [ ] Airplane mode: every screen, video and poster still works.

### Onboarding
- [ ] The first launch shows Welcome. After finishing, relaunching goes straight to Today.
- [ ] Each step blocks Continue until something is chosen, and Back keeps the previous answers.
- [ ] Equipment options match the equipment found in the imported data, and Bodyweight can't be turned off.
- [ ] The available-exercise counter updates live as equipment is toggled.
- [ ] Changing answers in Settings updates today's workout (if it hasn't started).

### Today and the generator
- [ ] Every exercise in the workout uses only equipment the user selected. Test Bodyweight-only, Home and Full gym.
- [ ] Bodyweight-only on the sample gives a short workout and shows the "add more equipment or a key" note.
- [ ] Number of exercises and estimated time fit the chosen length.
- [ ] Sets, reps and rest match the goal table, with the experience adjustments.
- [ ] One-sided exercises show "per side."
- [ ] Shuffle gives a different valid workout, and reopening the app the same day keeps the same workout.

### Library
- [ ] All imported exercises appear as cards with posters, and the count is correct.
- [ ] Search finds by name, alias ("DB Goblet Squat") and muscle, and ignores capital letters.
- [ ] Muscle and equipment filters combine correctly, and "Clear" resets them.
- [ ] The empty state appears when nothing matches.
- [ ] No videos play in the grid, and scrolling stays smooth.

### Exercise detail
- [ ] The animation shows its poster first, then loops silently and smoothly.
- [ ] With Reduce Motion on, only the poster shows.
- [ ] If a video file is deleted, the poster stays and nothing crashes.
- [ ] Primary and secondary muscles, instructions and mistakes match the MoveKit data for that exercise.

### Workout player
- [ ] Set done → the rest timer starts automatically with the right duration.
- [ ] +15 s and Skip rest work. A vibration plays when rest ends.
- [ ] "Up next" shows the right exercise, or "same exercise" between sets.
- [ ] Lock the phone for 30 seconds during rest, unlock, and the timer has kept the right time.
- [ ] The screen doesn't sleep during a workout.
- [ ] Music from another app keeps playing.
- [ ] ✕ → Save stores a partial workout marked "Ended early," and Discard stores nothing.
- [ ] Force-quit mid-workout, reopen, and the user is offered a resume.

### History
- [ ] A completed workout appears at the top, and the total goes up by one.
- [ ] Streak: workouts in this week and last week give 2. A gap week resets it. No workout yet this week still shows last week's streak.
- [ ] The chart shows 8 weeks with correct counts and this week highlighted.
- [ ] A past workout whose exercise is no longer in the library still displays with a placeholder.

### Automated tests (unit)
- [ ] `generate.ts`: equipment filtering, experience fallback, length fitting, small pools and the same seed giving the same result.
- [ ] `stats.ts`: totals, streaks across week and year boundaries, and the chart buckets.
- [ ] `search.ts`: name, alias and muscle search, and combined filters.
- [ ] `timer.ts`: remaining time is correct after a simulated background gap.
- [ ] `build-exercise-index.mjs`: handles a missing catalog, missing asset files, and an empty or extra field.

---

## 10. Open questions (decisions before or during the build)

| # | Question | Proposed default |
|---|---|---|
| Q1 | Does MoveKit's `equipment` list mean "needs all of these" or "any of these"? For example, the calf raise lists Dumbbell, Weight Plate and Squat Rack. | Treat it as **all required**, so the app never suggests something you can't do. Confirm against MoveKit's docs or sample data at build time. |
| Q2 | What exact field names does the imported `catalog.json` use for asset file paths? | Check after the first `npm run import` and match the index script to them. |
| Q3 | Portrait only, or allow landscape in the player (the clips are landscape)? | Portrait only for v1. The video spans the full width at the top. |
| Q4 | Do workouts need weight tracking (kg/lb per set)? | Not in v1. Sets and reps only. |
| Q5 | A local notification when rest ends while the app is in the background? | Not in v1, which avoids a permission prompt. Vibration and sound play when the app is open. |
| Q6 | The repository must stay private or public? | Either works, because media and keys are never committed. |

---

## 11. Out of scope for v1

Accounts, cloud sync, social features, custom workout builder, weight and progress tracking per exercise, Apple Health / Google Fit, paid features, push notifications, and any exercise content not from MoveKit.
