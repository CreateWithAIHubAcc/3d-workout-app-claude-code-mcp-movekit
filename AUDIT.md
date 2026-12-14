# RepRoom pre-publication audit

Date: 2026-12-15 · Scope: every screen and flow, performance, secrets and licensed media.
Result: **clean.** All 8 problems are fixed and re-tested.

## Problems found and fixed

| # | Area | Problem | Fix | Re-test |
|---|------|---------|-----|---------|
| 1 | Onboarding / Today | You couldn't pick a 10-minute workout. The shortest was 20 min. | 10 min added to `WORKOUT_LENGTHS`. It runs as a quick circuit: 3 exercises, 2 sets each, rests capped at 20 s (`src/workout/generate.ts`). | Onboarding with no equipment and 10 min gave 3 × 2 sets with 0:20 rests, about 10 min. Played end to end to the summary and into History. |
| 2 | Today generator | Cardio, stretch and mobility moves were planned as sets × reps (for example "Running · 2 × 12 reps"). | The generator leaves out exercises whose only movement patterns are Cardio, Stretch or Mobility (`isStrengthMove`). They stay in the Library. | New unit test. 2,700 plans from the real 697-exercise catalog (3 equipment kits × 3 goals × 3 levels × 5 lengths × 20 seeds): 0 non-strength moves, 0 over length, 0 empty. |
| 3 | Length step | The subtitle "About 4 exercises" was wrong. A 20-min plan can have 2–4. | It now says "Up to N exercises". The 10-min option says "Quick circuit · 3 exercises, short rests". | Real catalog: 20 min gives 2–4 exercises, 30 min gives 4–5, 45 min gives 6, 60 min gives 7. |
| 4 | Accessibility | Option cards and chips didn't tell screen readers whether they were selected or disabled: `accessibilityState.checked` is ignored, so `aria-checked` was missing. | `aria-checked` and `aria-disabled` are now set on OptionCard, Chip and Button (`src/components/ui.tsx`). | Settings DOM: 4 selected radios have `aria-checked=true` and 10 have `false`. The Bodyweight chip has `aria-checked=true`. Save has `aria-disabled=true`. |
| 5 | Settings | Every user saw the developer instruction "Add MOVEKIT_API_KEY to .env.local…", even with the licensed library. | It now shows only in development builds (`__DEV__`) and only when the free sample is loaded. | Settings with the licensed library shows "697 exercises from MoveKit (licensed library)" and no developer note. |
| 6 | Equipment step | The locked "Bodyweight (always)" chip was faded to 45 % opacity, so its dark text on volt was hard to read. | A chip that is locked and selected stays at full opacity. | Screenshot checked. |
| 7 | Tests | Length tests didn't cover 10 min. | The length test loop now includes 10. A test was added that a 10-min circuit has exactly 3 exercises at 2 sets each and ≤ 20 s rest. | jest 33/33. |
| 8 | Git | Three files the app imports (`celebration.tsx`, `fade-in.tsx`, `icons.tsx`) were untracked, along with DESIGN.md and AUDIT.md. 23 staged files held older content than the working tree. A commit at that point would have published code that does not build. | Staged the current tree with `git add -A`, which respects .gitignore. Nothing was committed. | 76 files tracked, 0 forbidden paths, 0 secrets or media in 177 git objects. |

## Flows checked (first-time user, 375 × 812)

- **Fresh install to onboarding with no equipment:** "Bodyweight only" is preselected, 103 of 697 exercises are available, and Continue is enabled. OK.
- **10-minute workout:** Start, set done, rest, set done, then through all 3 exercises to the summary ("3 exercises, 6 sets"). History shows "Full Body · 10 min, Complete". Today shows "Done for today". OK.
- **Leaving the player mid-workout:** Back during a rest showed Today with "Workout in progress" and Resume. Resuming continued the rest clock in real time (0:19 → 0:09 after 10 s). A reload after the rest had expired restored the next set. A workout left open from a previous day is saved to History and cleared on the next launch (`store.tsx`). OK.
- **Airplane mode:**
  - App code: `src/` contains no `fetch`, XHR, WebSocket or `http(s)://` URL. The generated catalog contains 0 URLs.
  - Every resource the app loaded came from one host, the local dev server.
  - Clips, posters, fonts and the rest sound are bundled with `require()`, and data is stored on the device.
  - So nothing needs a network at runtime. *Limit:* the web preview can't be taken offline while Metro serves it, so this was checked in code and from request logs, not on a phone in airplane mode.
- **Library, exercise detail, History, Settings and Reset:** checked during the full-library task and again here. No console errors on current pages.

## Performance

| Check | Result |
|-------|--------|
| App start (web, dev build, unminified 7 MB bundle) | Today is interactive about 0.83 s after reload. DOMContentLoaded at 0.39 s. JS heap 40 MB. |
| Memory with many videos | 8 rounds of opening an exercise detail and going back: at most 1 `<video>` mounted and 1 playing at any time, and 0 left after each back. JS heap went 26 → 29 MB with no growth trend. During rest the clip is unmounted. |
| Library scroll (697 items) | Virtualized: about 15 cards mounted at the top, and the list extends about 1.4k px per batch while scrolling. 0 long tasks (> 50 ms) while scrolling to the end of the rendered window. Search takes 14–71 ms per keystroke (earlier run). |

*Limit:* the browser pane ran in the background, so frame rate couldn't be measured, and there was no physical device for native profiling. Run `npx expo run:android --variant release` or a TestFlight build to profile on hardware before a store release.

## Secrets and licensing

The scan covered the working tree, all 177 git objects, `git ls-files` and the served JS bundle. It printed paths and counts only, never values.

| Check | Result |
|-------|--------|
| API key value | Only in `.env.local`, which is git-ignored. Not in any git object or the bundle. |
| Live-key prefix (`mk_live`…) | Same: only in `.env.local`. |
| `.env*` tracked by git | Only `.env.example`, which has no value. |
| MoveKit MP4 / WebP / poster files tracked | 0. `movekit/` is ignored. 0 of 177 git blobs have MP4/WebP signatures and 0 are over 5 MB. |
| MoveKit account ID in the bundle | 0. The index builder writes only `"licensed"` or `"sample"`. |
| Git history | No commits yet. Everything is only staged, so nothing secret is in history. |

Re-importing on a fresh clone is documented in README: run `npm install`, then `npm run import`. Without a key it falls back to the free 12-exercise sample.

## Release notes (not defects in the source)

- A store build bundles every clip in the licensed library, about 1.3 GB. Before a store release, decide whether to ship a subset or download clips on first run. MoveKit's license and its 20-downloads-per-file-version-per-month limit apply.
