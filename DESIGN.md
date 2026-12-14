# RepRoom design system

RepRoom should feel like a training studio at night: dark, calm, and focused, with a single electric colour for energy. The 3D exercise animation is always the hero. Everything else gets out of its way.

All tokens live in `src/theme.ts`. Screens use the components in `src/components/`. A screen never defines its own colours, font sizes or radii.

## 1. Principles

1. **The animation is the hero.** On exercise detail and in the workout player the clip fills most of the screen. Chrome sits around it, never on top of it.
2. **One accent, used sparingly.** Volt marks the next action and progress. If everything is volt, nothing is.
3. **Numbers are loud.** Sets, reps, timers and stats use the condensed display face, big. Labels stay small and quiet.
4. **Thumb first.** The primary action on every screen sits at the bottom, full width, at least 64 pt tall in the player.
5. **Calm motion.** Short fades and slides (250 ms). Nothing bounces except the finish celebration.

## 2. Colour

One dark theme, whatever the system setting. The app is used in gyms and at night, and the studio-grey clips pop against near-black.

| Token | Value | Use |
| --- | --- | --- |
| `background` | `#0A0A09` | Screen background |
| `surface` | `#151513` | Cards, rows, inputs |
| `surfaceAlt` | `#1F1F1C` | Pressed rows, secondary buttons, tracks |
| `border` | `#2A2A26` | Hairlines and card outlines (1 px) |
| `text` | `#F4F4EF` | Primary text |
| `textMuted` | `#9A9A92` | Secondary text and labels |
| `textFaint` | `#5E5E58` | Tertiary text, disabled |
| `accent` | `#D4FF3A` (volt) | The one energetic colour: primary buttons, progress, selection, the current item |
| `accentText` | `#0A0A09` | Text and icons on volt |
| `accentSoft` | `#232B0C` | Selected backgrounds (volt at low strength) |
| `stage` | `#EDEDEA` | Video backdrop. **Exactly** the MoveKit studio colour, so clips blend edge to edge |
| `stageText` | `#1C1C1A` | Text drawn on the stage |
| `success` | `#5BE38B` | Completed states |
| `danger` | `#FF5A4E` | Destructive actions only (Discard, Reset) |

Muscle tags use volt for primary and an outline for secondary. The clips' own red muscle highlight stays the only red near the animation.

## 3. Typography

Two families:

- **Display: Barlow Condensed** (Bold 700, ExtraBold 800), loaded with `expo-font`. Used for numbers, screen titles and exercise names. Uppercase titles get +0.5 letter spacing; numbers use tabular figures.
- **Text: the system font** (SF Pro / Roboto). Used for body copy, labels and buttons.

| Style | Family | Size / line height | Use |
| --- | --- | --- | --- |
| `hero` | Display 800 | 120 / 112 | Player rep count, rest countdown |
| `display` | Display 800 | 56 / 56 | Summary stats, "Set 2 of 3" in the player |
| `title` | Display 800, uppercase | 40 / 42 | Screen titles, exercise names on detail |
| `heading` | Display 700, uppercase | 26 / 30 | Card titles, section heroes |
| `stat` | Display 800 | 34 / 36 | Stat tiles |
| `body` | Text 400 | 16 / 23 | Paragraphs, instructions |
| `bodyStrong` | Text 600 | 16 / 22 | Row titles, option titles |
| `button` | Text 700 | 17 | Button labels |
| `small` | Text 500 | 13 / 18 | Meta lines, captions |
| `label` | Text 700, uppercase | 12, +1.2 spacing | Section labels, overlines |

Text always scales with the user's font-size setting. Give rows `minHeight`, never fixed heights.

## 4. Spacing and radius

A 4-point grid. Screens use `lg` (20) edge padding; sections are separated by `xxl` (40).

| Token | px | | Token | px |
| --- | --- | --- | --- | --- |
| `xs` | 4 | | `lg` | 20 |
| `sm` | 8 | | `xl` | 28 |
| `md` | 12 | | `xxl` | 40 |
| `base` | 16 | | | |

| Radius | px | Use |
| --- | --- | --- |
| `sm` | 10 | Thumbnails, badges |
| `md` | 16 | Rows, inputs, small cards |
| `lg` | 24 | Cards, sheets, video frames inside cards |
| `pill` | 999 | Buttons, chips |

Every non-pill radius uses `borderCurve: 'continuous'`.

## 5. Motion

| Token | ms | Use |
| --- | --- | --- |
| `fast` | 150 | Press feedback |
| `base` | 250 | Enter/exit, switching exercises |
| `slow` | 450 | Celebration entrance |

When Reduce Motion is on, transitions become instant fades and clips show their poster until tapped.

## 6. Components

### Buttons
- **Primary:** volt pill, `accentText` label, 56 pt tall (`lg` size 64 pt in the player). Only one primary per screen.
- **Secondary:** `surfaceAlt` pill, `text` label.
- **Ghost:** no fill, `textMuted` label. For "Skip" style actions.
- **Danger:** `surfaceAlt` pill with a `danger` label. Never a red fill.
- Pressed state: scale 0.97 and 85 % opacity. Disabled: 35 % opacity.
- The primary action is pinned to the bottom of the screen, above the safe area, full width.

### Cards
- `surface` fill, 1 px `border`, radius `lg`, padding `lg`.
- Not everything is a card. Lists of exercises are rows; settings are grouped sections.
- Highlighted cards (today's workout) may use a volt hairline or a volt overline label, never a volt fill.

### Rows
- `surface` fill, radius `md`, 12 pt gap between rows, thumbnail on the left at 16:9 on the `stage` colour.
- Title in `bodyStrong`; meta in `small` `textMuted`; numbers in the display face.

### Chips and option cards
- Chips: pill, `surface` with `border`; selected = volt fill with `accentText`.
- Option cards: `surface`, radius `md`; selected = `accentSoft` fill with a volt border and a volt check.

### Video frames
- The frame background is always `stage` (`#EDEDEA`), and the clip uses `contain`, so there are no letterbox bars: the clip's backdrop and the frame are the same colour.
- **Hero (exercise detail, player):** full width, edge to edge, no radius, at least 55 % of screen height. The exercise name sits below the stage, never on top.
- **Inline (welcome, library cards, rows):** radius `lg` (cards) or `sm` (thumbnails), no border.
- The poster shows until the clip is playing. With Reduce Motion, the poster stays and a "Tap to play" pill appears.

### Workout player
- Always dark chrome around a light stage.
- **Work:** stage on top (≈55 %); below it the exercise name (`title`), "SET 2 / 3" (`display`) and the reps (`hero`). A 64 pt volt **Set done** button sits in the bottom 15 % of the screen, inside the thumb zone. Skip is a ghost button under it.
- **Rest:** a full-width circular countdown (`hero` digits inside a 12 pt volt ring on a `surfaceAlt` track), with +15 s and Skip rest beneath and an "Up next" row with its poster.
- Progress: a segmented bar at the top, one segment per exercise, volt for done and current.
- **Set done** fires a medium haptic. Finishing an exercise slides the next one in (fade + 24 pt rise, 250 ms).
- **Finish:** a celebration screen with a volt ring that draws itself, a burst of volt and white particles, and the stats in the display face.

### Icons
Line icons drawn with `react-native-svg` at 2 pt stroke (`src/components/icons.tsx`). No emoji as icons.
