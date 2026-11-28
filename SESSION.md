# TEAM QUEST — Project & Session Context

> Living handoff document capturing the visual theme, typography, UI/UX design rules, Supabase architecture, and the latest session state so future sessions have complete context immediately.

---

## 1. Overview & Stack

- **App Name**: Team Quest — Progress Board
- **Purpose**: Mobile-first, real-time team progress tracker (`250 literature/studies` goal across 5 fixed members) with a public read-only team view (`/`) and an internal admin panel (`/admin`).
- **Frontend Stack**:
  - `react` (`^19.0.0`) + `react-dom` (`^19.0.0`)
  - `vite` (`^7.3.8` / `@vitejs/plugin-react ^4.3.4`) + `typescript` (`~5.7.2`)
  - `tailwindcss` (`^4.0.9`) via `@tailwindcss/vite`
  - `react-router-dom` (`^7.2.0`)
  - `@supabase/supabase-js` (`^2.49.1`)
  - `lucide-react` (`^0.475.0`)
  - `html-to-image` (`^1.11.13`)
- **SPA Routing**: [vercel.json](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/vercel.json) rewrites all routes to `/index.html` so `/admin` resolves cleanly on page reload.

---

## 2. Theme, Font & Design System (Duolingo-Inspired Blue)

### Typography
- **Font Family**: `'Nunito'` (weights `600`, `700`, `800`, `900`) loaded from Google Fonts in [index.html](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/index.html) with `crossOrigin="anonymous"` (required so `html-to-image` can serialize stylesheets without CORS errors).
- **Base CSS** ([src/index.css](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/index.css)):
  - Background: `#f4f9ff`
  - Default text color: `#1d2733`
  - Antialiased rendering, tabular numbers (`tabular-nums`) on all counters/percentages.

### Core Blue Palette & Duolingo Tactile Patterns
- **Page Canvas**: `#F4F9FF` (soft ice-blue), centered mobile-first column `max-w-[440px]`.
- **Primary Sky Blue**: `#1CB0F6` with darker 3D bottom lip `#1899D6` (`border-b-4 border-[#1899D6]` and press animation `active:translate-y-[1px] active:border-b-2`).
- **Soft Blue Surfaces**: `#EBF6FF` / `#F2F8FF` with subtle borders `#C7E4FE` / `#D5EBFF` / `#DCEAF7`.
- **Standard Card Container**: `bg-white rounded-[22px] border-2 border-[#E2EFFA] shadow-[0_4px_0_#E2EFFA]`.
- **Glossy Progress Bar** ([DuoProgressBar.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/DuoProgressBar.tsx)):
  - Capsule track + filled bar (`min-w-[14px]` when `percent > 0`) containing an inner white shine bar (`bg-white/40`).
  - Supports 5 variants (`blue`, `gold`, `silver`, `bronze`, `red`).

### Leaderboard Rank Design (`#1`–`#5`)
Defined in `RANK_THEMES` and `getRankTheme` inside [LeaderboardSection.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/LeaderboardSection.tsx).
**Rule**: Every position card (`#1`–`#5`) keeps a **pure white interior (`bg-white`)**, while borders, 3D shadows, badge pills, icons, counts, percentages, and progress bars reflect rank. For **`#5`**, Red Alert only activates when `#4` leads `#5` by **5 or more** (`fourth.current_count - fifth.current_count >= 5`); when `#5` is tied (`0` gap) or within `1–4` behind `#4`, it uses the `#4` Default Blue styling (still labeled `#5`, with no `!` icon):

| Rank | Theme | Card Border / Shadow | Badge & Icon | Progress Bar | Count & % Color |
| --- | --- | --- | --- | --- | --- |
| **#1** | Gold | `#F59E0B` / `#FDE68A` | `#FEF3C7` pill + Gold `Crown` (`#F59E0B` fill, `#B45309` outline) | `gold` (`#F59E0B`) | `#B45309` / `#D97706` |
| **#2** | Silver | `#94A3B8` / `#CBD5E1` | `#F1F5F9` pill + Silver `Crown` (`#94A3B8` fill, `#475569` outline) | `silver` (`#94A3B8`) | `#475569` |
| **#3** | Bronze | `#CD7F32` / `#FDBA74` | `#FFEDD5` pill + Bronze `Crown` (`#CD7F32` fill, `#9A3412` outline) | `bronze` (`#CD7F32`) | `#9A3412` / `#C26D27` |
| **#4** | Default Blue | `#BAE6FD` / `#E2EFFA` | `#EBF6FF` pill (no icon) | `blue` (`#1CB0F6`) | `#1D2733` / `#1899D6` |
| **#5** (`gap >= 5` behind `#4`) | Red Alert | `#F87171` / `#FECACA` | `#FFE4E6` pill + Red `CircleAlert` (`!`) | `red` (`#EF4444`) | `#DC2626` |
| **#5** (`0–4` gap to `#4`) | Default Blue (labeled `#5`) | `#BAE6FD` / `#E2EFFA` | `#EBF6FF` pill (no icon) | `blue` (`#1CB0F6`) | `#1D2733` / `#1899D6` |

---

## 3. Page Architecture & UX Rules

### `/` — Team View ([TeamBoardPage.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/pages/TeamBoardPage.tsx))
1. **Header**: Blue star square + single-line `TEAM QUEST` heading on the left, with a compact icon-only 2-tab switcher (`Clock` | `Trophy`) in the upper-right via `BoardHeader`'s `rightAction` prop (`Progress Board` removed; `/admin` still displays `Admin Panel`).
2. **Pinned Team Goal** ([TeamGoalCard.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/TeamGoalCard.tsx)): Always visible directly under the header; unit is **`literature/studies`** (e.g. `15 / 250 literature/studies`). No top `SAVE IMAGE` bar, `RefreshCw` button, or full-width tab row.
3. **2-Tab Views** (switched by the upper-right icon pill):
   - **`Deadline`** (`Clock` icon): [DeadlineCard.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/DeadlineCard.tsx) (`DAYS / HRS / MINS / SECS`) + [PaceForecastCard.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/PaceForecastCard.tsx).
   - **`Leaderboard`** (`Trophy` icon): `LEADERBOARD` header row includes `Live Sync` pill + compact icon-only **`ImageDown`** save button; `#1` full-width card + `#2`–`#5` 2-column grid (no footer text underneath).
4. **Save Image Export Rules**:
   - Triggered from the icon-only `ImageDown` button beside `Live Sync` in [LeaderboardSection.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/LeaderboardSection.tsx), and hidden inside the export via `hideStatusBadge`.
   - Exports **only** `TeamGoalCard` and `LeaderboardSection` (`hideStatusBadge` enabled — excludes header, `Live Sync` pill, Save Image icon button, Deadline card, and Pace & Forecast card).
   - Uses an off-layer wrapper `fixed inset-0 z-0 overflow-hidden pointer-events-none` behind `BoardShell` (`relative z-10 min-h-screen bg-[#F4F9FF]`) with a static `exportRef` child (`w-[440px] bg-[#F4F9FF] p-5 space-y-4`) so `html-to-image` never clones `fixed -left-[9999px]` off the SVG canvas.

### `/admin` — Admin Panel ([AdminBoardPage.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/pages/AdminBoardPage.tsx))
- Direct URL access without a login gate (internal team-trusted workflow). Includes a `<- Board` button in [BoardHeader.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardHeader.tsx).
- **Deadline & Start Date**: Inline `EDIT` (`datetime-local`) on `DeadlineCard` and `Change Start` (`date`) on `PaceForecastCard`.
- **Staged Leaderboard Editing**:
  - Each of the 5 fixed members renders as a full-width card with an editable number input + 6 adjustment buttons: **`-10`**, **`-5`**, **`-1`**, **`+1`**, **`+5`**, **`+10`**.
  - **Position Freeze During Editing**: When edits start (`frozenOrderIds`), card positions stay locked so cards do not jump around mid-click; modified cards show a delta pill (`+5`, `-10`, etc.) and live-preview Team Goal and Pace & Forecast.
  - **Sticky Confirmation Bar**: **`Reset`** + **`Save Changes`** at the bottom. Confirming Save sorts members by `current_count DESC` (tie-broken by prior `sort_order ASC`), assigns updated `sort_order` (`1`–`5`), and writes changed `current_count` + `sort_order` rows to Supabase.

---

## 4. Pace & Forecast Math ([questMath.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/lib/questMath.ts))

- `daysElapsed = max(1, calendarDays(today - start_date) + 1)` (uses `startOfLocalDay(now)` so `daysElapsed` rolls over at 12:00 AM local midnight; `avgPerDay = totalDone / daysElapsed` is the cumulative quest average per day, not a daily-only counter that resets to 0)
- `avgPerDay = totalDone / daysElapsed`
- `daysUntilDeadline = max(0, (deadline - now) / MS_PER_DAY)`
- `needPerDay = remaining / daysUntilDeadline`
- `paceGap = avgPerDay - needPerDay`
- `estDaysToFinish = remaining / avgPerDay`
- `daysDelta = daysUntilDeadline - estDaysToFinish`
- **Units & Status Themes**:
  - Uses **`sources/day`**, **`sources left`**, and **`more sources/day`** throughout `PaceForecastCard` and `questMath.ts`.
  - Status themes: `ON_TRACK` / `COMPLETED` (blue), `BEHIND` (amber — badge text currently customized to `'OUR TEAM PACE IS BEHIND'`), `EXPIRED` (red), `NO_DATA` (neutral ice-blue).
  - Status pill, callout box, middle `EST. FINISH` cell, and pace gap banner all tint together by status.

---

## 5. Supabase Database, Realtime & Loading Behavior

- **Schema** ([supabase/schema.sql](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/supabase/schema.sql)):
  - `quest_settings` (single row `id = 1`: `title`, `subtitle`, `deadline`, `start_date`, `updated_at`)
  - `team_members` (fixed 5 rows `id` 1–5: `Ebron`, `Regato`, `Labaclado`, `Alisna`, `Castino`; default `target_count = 50`, `current_count`, `sort_order`, `updated_at`)
  - RLS enabled with `SELECT` and `UPDATE` policies for `anon, authenticated` (no `INSERT` policy, so client writes must use `.update(...).eq('id', ...)` rather than `.upsert()`).
  - `supabase_realtime` publication enabled on both tables.
- **Data Hook** ([useQuestData.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/hooks/useQuestData.ts)):
  - Subscribes to `postgres_changes` on `quest_settings` and `team_members` via channel `team-quest-live`.
  - **No Hardcoded Data Flash**: When `isSupabaseConfigured` is `true`, state initializes to `settings = null` / `members = []` with `loading = true`, displaying [BoardSkeleton.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardSkeleton.tsx) until Supabase returns live data. Default seed values in [supabase.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/lib/supabase.ts) are only used when `.env` is unconfigured.
- **Environment**: `.env` (gitignored) stores `VITE_SUPABASE_URL` (`https://<project-ref>.supabase.co`, full HTTPS URL required) and `VITE_SUPABASE_ANON_KEY`; template lives in [.env.example](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/.env.example).

---

## 6. Latest Session Log (2026-11-28)

### Completed in This Session
1. Clarified `Pace & Forecast` midnight rollover behavior (`daysElapsed` increments at 12:00 AM local midnight while `avgPerDay` stays cumulative `totalDone / daysElapsed`).
2. Updated `#5` leaderboard rank styling in [LeaderboardSection.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/LeaderboardSection.tsx) (`FIFTH_PLACE_ALERT_GAP = 5`): `#5` now only shows Red Alert (`! #5`) when `#4` leads `#5` by `>= 5`; ties (`0` gap) and `1–4` gaps render with `#4` Default Blue styling while keeping the `#5` label (applied on `/`, `SAVE IMAGE`, and `/admin`).
3. Compacted the `/` header and top area: removed `"Progress Board"` on `/` in [BoardHeader.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardHeader.tsx) (keeping `Admin Panel` on `/admin`), removed the full-width `SAVE IMAGE` bar and `RefreshCw` button from [TeamBoardPage.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/pages/TeamBoardPage.tsx), and updated [BoardSkeleton.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardSkeleton.tsx) to match.
4. Moved image export to a compact icon-only `ImageDown` button beside `Live Sync` in the `LEADERBOARD` header row inside [LeaderboardSection.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/LeaderboardSection.tsx) (automatically excluded from the PNG export via `hideStatusBadge`).
5. Replaced the full-width `Deadline | Leaderboard` tab bar on `/` with a compact icon-only `Clock` / `Trophy` switcher in the upper-right of [BoardHeader.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardHeader.tsx) (via `rightAction` in [TeamBoardPage.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/pages/TeamBoardPage.tsx)) and updated [BoardSkeleton.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardSkeleton.tsx) to match.

### Previous Session (2026-11-27)
1. Scaffolded the Vite + React + TypeScript + Tailwind v4 app from an empty workspace and created `.env`, `.env.example`, `vercel.json`, and idempotent `supabase/schema.sql`.
2. Fixed `.env` `VITE_SUPABASE_URL` from bare project ID to full `https://gfmvktzmfedmficlqgrw.supabase.co` URL and verified live queries against `quest_settings` and `team_members`.
3. Rebuilt `/admin` editing to freeze card positions during edits, added `-10 / -5 / -1 / +1 / +5 / +10` + numeric input per member, and added the sticky `Reset` / `Save Changes` confirmation bar that updates `sort_order` + counts to Supabase.
4. Replaced initial hardcoded-data flash with animated `BoardSkeleton` loading on both `/` and `/admin`.
5. Split `/` into 2 tabs (`Deadline` and `Leaderboard`) with `TeamGoalCard` (`250 literature/studies`) pinned above both tabs and removed the sync footer text.
6. Enhanced `PaceForecastCard` with status-colored callout/cells, `CURRENT PACE` / `EST. FINISH` / `NEEDED PACE`, `sources/day` units, and pace gap banner (`questMath.ts` `BEHIND` copy also customized to `OUR TEAM PACE IS BEHIND`).
7. Styled `#1`–`#5` leaderboard cards with pure white interiors (`bg-white`) and rank colors: Gold (`#1`, crown), Silver (`#2`, crown), Bronze (`#3`, crown), Blue (`#4`, no crown), Red (`#5`, `CircleAlert` exclamation badge).
8. Scoped `SAVE IMAGE` to capture only `TeamGoalCard` + `LeaderboardSection`, and fixed the blank PNG bug caused by `fixed -left-[9999px]` on `exportRef` by placing static `exportRef` inside a `z-0` backdrop behind `z-10 BoardShell`.

### Verification State at Handover
- `npm run build` (`tsc -b && vite build`) passed cleanly after the final code changes.
- Manual browser confirmation of `SAVE IMAGE` PNG export and the updated `#5` conditional blue/red state recommended on the live UI.

---

## 7. File Map

- [index.html](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/index.html) — App shell & `Nunito` font import
- [src/index.css](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/index.css) — Tailwind v4 entry & base body styles
- [src/App.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/App.tsx) — Routes (`/`, `/admin`, fallback `* -> /`)
- [src/types.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/types.ts) — TypeScript interfaces
- [src/lib/supabase.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/lib/supabase.ts) — Supabase client, config detection, preview defaults
- [src/lib/questMath.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/lib/questMath.ts) — Countdown, date formatting, sorting, Pace & Forecast math
- [src/hooks/useQuestData.ts](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/hooks/useQuestData.ts) — Supabase fetch, Realtime sync, mutations
- [src/pages/TeamBoardPage.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/pages/TeamBoardPage.tsx) — Public `/` view (`Deadline` / `Leaderboard` tabs + `SAVE IMAGE`)
- [src/pages/AdminBoardPage.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/pages/AdminBoardPage.tsx) — Admin `/admin` view (staged edits + Save confirmation)
- [src/components/BoardShell.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardShell.tsx) — Centered responsive container (`z-10`) & banners
- [src/components/BoardHeader.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardHeader.tsx) — Star emblem, title, `/admin` back button
- [src/components/BoardSkeleton.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/BoardSkeleton.tsx) — Loading skeleton placeholders
- [src/components/DeadlineCard.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/DeadlineCard.tsx) — Live countdown + admin deadline editor
- [src/components/TeamGoalCard.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/TeamGoalCard.tsx) — Pinned `literature/studies` progress card
- [src/components/PaceForecastCard.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/PaceForecastCard.tsx) — Pace metrics, forecast callout, start date editor
- [src/components/LeaderboardSection.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/LeaderboardSection.tsx) — `#1`–`#5` podium/status cards & admin controls
- [src/components/DuoProgressBar.tsx](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/src/components/DuoProgressBar.tsx) — Glossy capsule progress bar (`blue | gold | silver | bronze | red`)
- [supabase/schema.sql](file:///c:/Users/ADMIN/Desktop/Folder1/TEAM-QUEST/supabase/schema.sql) — Database schema, seed rows, RLS policies, Realtime setup
