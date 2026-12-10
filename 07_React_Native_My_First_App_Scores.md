# React Native My First App — Scores

- Rubric: StarterKit README — 6 categories = 60 pts (10/10/12/10/8/10, no bonus)
- Due: 2026-10-31 (late penalty prorated daily: 12.5%/7 days, max 62.5%)
- Verified via docker compose (Expo web, localhost:8081) + headless Playwright
  harness (all external API traffic mocked with fixtures — zero live calls)
- Last evaluated: 2026-12-10T16:22:25+08:00

## Summary

| Student Folder | Hooks/10 | Life/10 | Map/12 | Async/10 | Theme/8 | Tabs/10 | Earned/60 | Days Late | Deduction | Final | Notes |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --- |
| 07_React_Native_My_First_App_Asiab_May-anne | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Buslay_Manuel | 10 | 7.5 | 9 | 10 | 8 | 10 | 54.5 | 0 | 0% | 54.5 | literal `${quote.text}` renders instead of quote |
| 07_React_Native_My_First_App_Carretero_Janily_II | 10 | 10 | 12 | 5 | 8 | 10 | 55 | 0 | 0% | 55 | no `?tags=` interpolation; no `/tags` endpoint |
| 07_React_Native_My_First_App_David_Grace | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Dayaoen_Keziah | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Demis_Julie_Anne_Kate | 10 | 8 | 9.5 | 8.5 | 8 | 10 | 54 | 36.89 | 62.5% | 20.25 | dropdown picker instead of chips; tags not on mount |
| 07_React_Native_My_First_App_Ente_Faith | 10 | 10 | 9 | 5 | 8 | 10 | 52 | 13.05 | 23.3% | 39.88 | dummyjson + hardcoded tags; late |
| 07_React_Native_My_First_App_Fabro_Jonhel | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | refresh/save work; harness timing flagged flip delay |
| 07_React_Native_My_First_App_Guinid_EdgarJr | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Guminiguin_Joemer | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Icad_Jamiell | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Kila-an_Karyll | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 6.62 | 11.82% | 52.91 | late |
| 07_React_Native_My_First_App_Lapas_Grylle | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 32.68 | 58.36% | 24.98 | complete; late |
| 07_React_Native_My_First_App_Lawa_Elsa | 10 | 10 | 12 | 9 | 8 | 10 | 59 | 0 | 0% | 59 | prefetch races harness; 500 fallback not surfaced |
| 07_React_Native_My_First_App_Lumang-ay_Ruel | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 8.84 | 15.79% | 50.53 | late |
| 07_React_Native_My_First_App_Mendoza_Cheeyene | 10 | 10 | 12 | 10 | 4 | 3 | 49 | 0 | 0% | 49 | no favorites screen; broken createTheme; no tab icons |
| 07_React_Native_My_First_App_Micael_Jessica_Angela | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Panpanico_Glen | 0 | 4 | 0 | 0 | 0.5 | 1.5 | 6 | 0 | 0% | 6 | starter skeleton; TODOs unimplemented |
| 07_React_Native_My_First_App_Sibayan_Christine | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |
| 07_React_Native_My_First_App_Sumerbang_Marvin | 10 | 10 | 12 | 10 | 8 | 10 | 60 | 0 | 0% | 60 | on time |

## Details

### 07_React_Native_My_First_App_Asiab_May-anne

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Asiab_May-anne/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — quote/tags/selectedTag state ✅, `selectTagRef` written by filter handlers and read by the loader ✅, root `isDarkMode` ✅
- 2. Lifecycle: 10/10 — effect with `[]` calls both loaders ✅, quote and 7 filter tags on mount ✅, no request loop ✅, clean console ✅
- 3. Mapping: 12/12 — text/author ✅, quote chips = `quote.tags` ✅, filter chips from `getTags()` ✅, conditional chip colour ✅, Next Quote replaces text ✅
- 4. Async: 10/10 — quote GET ✅, `?tags=<tag>` captured ✅, `/tags` ✅, 500 fallback ✅, axios + try/catch + payload mapping ✅
- 5. Theme: 8/8 — `createTheme({ palette: { mode } })` ✅, both providers wrap Stack ✅, settings row wiring ✅, toggle flips colours ✅, 375 px ok ✅
- 6. Tabs & Favorites: 10/10 — 3 tabs + icons ✅, heart saves ✅, routes to Favorites ✅, list maps text/author ✅
- Submission commits: 3 student commits; first 2026-10-24T11:39:09+08:00, last 2026-10-27T21:36:11+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete implementation; no deductions.

### 07_React_Native_My_First_App_Buslay_Manuel

- Harness: 47 passed / 3 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Buslay_Manuel/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — quote/tags/selectedTag state ✅, ref written on filter and read in loader ✅, root dark-mode state ✅
- 2. Lifecycle: 7.5/10 — effect + deps and both loader calls ✅, 7 tags on mount ✅, no loop ✅, clean console ✅; `life.quote_on_mount` ✗ — JSX renders the literal string `"${quote.text}"` (QuoteOfTheDay.tsx line 51)
- 3. Mapping: 9/12 — chips/`quote.tags` ✅, filter chips ✅, conditional colour ✅; `map.text_author_mapped` half (author line renders, quote text does not), `map.refresh_updates_quote` ✗ (literal text never changes despite state updating)
- 4. Async: 10/10 — quote GET, `?tags=`, `/tags`, fallback and try/catch all ✅
- 5. Theme: 8/8 — theme factory, providers, settings wiring, toggle, 375 px ✅
- 6. Tabs & Favorites: 10/10 — 3 tabs + icons ✅, heart saves the real quote object ✅, routing ✅, list renders text/author ✅
- Submission commit: 1 student commit 2026-10-28T03:54:22+08:00
- Late penalty: 0 days → 0% → final 54.5/60
- Remarks: `life.quote_on_mount`, `map.text_author_mapped`, `map.refresh_updates_quote` fail from the single-quoted `${quote.text}` placeholder; everything else works.

### 07_React_Native_My_First_App_Carretero_Janily_II

- Harness: 46 passed / 4 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Carretero_Janily_II/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — states + ref write/read + dark-mode state ✅
- 2. Lifecycle: 10/10 — both loaders on mount ✅, quote/tags populate ✅, no loop ✅, clean console ✅
- 3. Mapping: 12/12 — text/author, quote chips, filter chips, conditional colour, refresh all ✅
- 4. Async: 5/10 — quote GET ✅, error fallback ✅, axios + try/catch + mapping ✅; `async.tags_param_interpolated` ✗ 0 (no `?tags=` built; `getRandomQuote` always calls the bare `API_URL`), `async.tags_endpoint_called` ✗ 0 (`getTags()` calls `/api/quotes` and derives tags instead of `/tags`; `static.tags_*` also fail)
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commit: 1 student commit 2026-10-24T16:11:16+08:00
- Late penalty: 0 days → 0% → final 55/60
- Remarks: tag criteria never reaches the request URL and the global tags list is derived from quotes, so the tag-filter architecture is genuinely incomplete.

### 07_React_Native_My_First_App_David_Grace

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_David_Grace/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — state + ref write/read + dark-mode state ✅
- 2. Lifecycle: 10/10 — both loaders on mount, quote + tags rendered, no loop, clean console ✅
- 3. Mapping: 12/12 — text/author, quote chips, filter chips, conditional colour, refresh ✅
- 4. Async: 10/10 — `?tags=` captured, `/tags` called, fallback ✅, try/catch + mapping ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 — tabs/icons, save, routing, list ✅
- Submission commits: 2; first 2026-10-24T11:38:23+08:00, last 2026-10-28T14:36:03+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Dayaoen_Keziah

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Dayaoen_Keziah/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 — both datasets on mount, no loop, clean console ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 — `?tags=`, `/tags`, fallback, try/catch ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commits: 2; first 2026-10-27T23:07:49+08:00, last 2026-10-29T21:51:56+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Demis_Julie_Anne_Kate

- Harness: 45 passed / 5 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Demis_Julie_Anne_Kate/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — quote/tags/selectedTag state ✅, `selectTagRef` written by `chooseTag` ✅, loader reads `selectTagRef.current` via its default parameter (`loadRandomQuote(tag = selectTagRef.current)`; harness `static.ref_read_in_loader` false negative) ✅, root `isDarkMode` ✅
- 2. Lifecycle: 8/10 — effect calls both loaders ✅, quote on mount ✅, no request loop ✅, clean console ✅; `life.tags_on_mount` ✗ — `getTags()` data is only rendered inside a dropdown `Modal`, so no filter chips appear on mount
- 3. Mapping: 9.5/12 — text/author ✅, quote chips = `quote.tags` ✅, Next Quote replaces text ✅; `map.filter_chips_from_tags` half and `map.conditional_color` half — tags render as selectable dropdown menu items (with active styling) rather than inline filter chips
- 4. Async: 8.5/10 — quote GET ✅, `/tags` GET ✅, 500 fallback ✅, axios + try/catch + payload mapping ✅; `async.tags_param_interpolated` half — the service builds `?tags=` and `chooseTag` passes the tag, but the harness cannot click a chip in the dropdown
- 5. Theme: 8/8 ✅ — `createTheme` mode, both providers, settings wiring, computed colour flip, 375 px ok
- 6. Tabs & Favorites: 10/10 ✅ — 3 tabs + icons, heart saves/routes, list maps text/author
- Submission commit: 1 student commit 2026-12-07T21:21:49+08:00
- Late penalty: 36.89 days → 62.5% → final 20.25/60
- Remarks: working data flow, but the filter UI is a modal dropdown instead of inline chips, so tags don't populate on mount and the chip-colour / `?tags=` behaviour is unobservable to the harness (`life.tags_on_mount`, `map.filter_chips_from_tags`, `map.conditional_color`, `async.tags_param_interpolated`). Submission is 36.89 days late, hitting the 62.5% cap.

### 07_React_Native_My_First_App_Ente_Faith

- Harness: 45 passed / 5 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Ente_Faith/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — states + ref write/read + dark-mode state ✅
- 2. Lifecycle: 10/10 — both loaders on mount, quote + hardcoded tags render, no loop, clean console ✅
- 3. Mapping: 9/12 — text/author 2, filter chips 2.5, conditional colour 2.5, refresh 2; `map.chips_from_quote_tags` ✗ 0 — quote chips are fabricated `["random","life"]` (`tags: selectedTag ? [selectedTag] : ["random","life"]`) instead of mapping `quote.tags` (fixture `tags: []`)
- 4. Async: 5/10 — quote GET ✅, 500 fallback ✅, axios + try/catch + mapping ✅; `async.tags_param_interpolated` ✗ 0 (endpoint is always `/quotes/random`, no `?tags=`), `async.tags_endpoint_called` ✗ 0 (`getTags()` returns a hardcoded array; `static.tags_*` also fail)
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commit: 1 student commit 2026-11-14T01:06:15+08:00
- Late penalty: 13.05 days → 23.3% → final 39.88/60
- Remarks: dummyjson design cannot carry a real tag list or tag-filtered quote request; `map.chips_from_quote_tags` is a genuine consequence of the fabricated tags. Late by 13.05 days.

### 07_React_Native_My_First_App_Fabro_Jonhel

- Harness: 47 passed / 3 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Fabro_Jonhel/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 — both datasets on mount, no loop, clean console ✅
- 3. Mapping: 12/12 — text/author, chips, filters, conditional colour ✅; `map.refresh_updates_quote` reported false only because the 500 ms flip animation delays the swap — screenshots `01_initial` (#1) and `02_after_refresh` (#3) prove the quote changed
- 4. Async: 10/10 — `?tags=`, `/tags`, fallback, try/catch ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 — `favorites.heart_saves`/`list_mapped` harness false negatives from flip timing; screenshot `04_favorites` shows the saved current quote with author rendered
- Submission commit: 1 student commit 2026-10-29T05:49:37+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; the flip-card extra delays the DOM update past the harness's immediate read. No core deduction.

### 07_React_Native_My_First_App_Guinid_EdgarJr

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Guinid_EdgarJr/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 — mount effect calls both loaders; calling `getTags()` directly (commented-out `loadTags`) is valid ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commits: 2; first 2026-10-26T18:15:30+08:00, last 2026-10-28T19:07:21+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Guminiguin_Joemer

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Guminiguin_Joemer/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commit: 1 student commit 2026-10-25T23:56:34+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Icad_Jamiell

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Icad_Jamiell/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commit: 1 student commit 2026-10-27T21:36:37+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Kila-an_Karyll

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Kila-an_Karyll/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commits: 2; first 2026-10-24T12:05:39+08:00, last 2026-11-07T14:51:27+08:00
- Late penalty: 6.62 days → 11.82% → final 52.91/60
- Remarks: complete but submitted 6.62 days after the deadline.

### 07_React_Native_My_First_App_Lapas_Grylle

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Lapas_Grylle/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — quote/tags/selectedTag state ✅, `selectTagRef` written in filter handlers and read by the loader ✅, root `isDarkMode` ✅
- 2. Lifecycle: 10/10 — mount effect calls both loaders ✅, fixture quote + 7 tags render on mount ✅, no request loop ✅, clean console ✅
- 3. Mapping: 12/12 — text/author ✅, quote chips = `quote.tags` ✅, filter chips from `getTags()` ✅, conditional chip colour ✅, Next Quote replaces text ✅
- 4. Async: 10/10 — quote GET ✅, `?tags=<tag>` captured ✅, `/tags` ✅, 500 fallback ✅, axios + try/catch + payload mapping ✅
- 5. Theme: 8/8 ✅ — `createTheme({ palette: { mode } })`, both providers, settings row wiring, computed colour flip, 375 px ok
- 6. Tabs & Favorites: 10/10 ✅ — 3 tabs + icons, heart saves, routes to Favorites, list maps text/author
- Submission commits: 4; first 2026-11-10T19:31:31+08:00, last 2026-12-03T16:24:05+08:00
- Late penalty: 32.68 days → 58.36% → final 24.98/60
- Remarks: complete implementation, no functional deductions. (First harness attempt hit a transient build/port conflict and loaded a stale container; clean re-run scored 50/50.) Submission is 32.68 days late.

### 07_React_Native_My_First_App_Lawa_Elsa

- Harness: 43 passed / 7 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Lawa_Elsa/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 — both loaders on mount, quote/tags render, clean console; `life.no_request_loop` reports 10 GETs but these come from the deliberate prefetch chain, not an effect-dependency loop (deps `[]`)
- 3. Mapping: 12/12 — screenshot shows exactly 2 quote chips (`wisdom`, `inspiration`) and 7 filters, so `map.chips_from_quote_tags` is a DOM-read false negative; Next Quote changed #1 → #11 (screenshot `02_after_refresh`)
- 4. Async: 9/10 — quote GET ✅, `?tags=` clearly built in code ✅ (harness captured a `picsum.photos` prefetch as the "after filter" GET), `/tags` ✅, axios/try-catch ✅; `async.error_fallback` half — catch fallback object exists but the prefetched quote means the injected 500 is never consumed, so the fallback text is not surfaced
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 — `04_favorites` shows the saved quote (#11) with author, so harness save/list failures are timing artifacts
- Submission commits: 2; first 2026-10-24T12:16:40+08:00, last 2026-10-28T15:17:20+08:00
- Late penalty: 0 days → 0% → final 59/60
- Remarks: photo-prefetch extra inflates quote GETs (16 total) and races the harness; core features all work. Only the unobservable 500 fallback costs half a row.

### 07_React_Native_My_First_App_Lumang-ay_Ruel

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Lumang-ay_Ruel/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commit: 1 student commit 2026-11-09T20:15:58+08:00
- Late penalty: 8.84 days → 15.79% → final 50.53/60
- Remarks: complete but submitted 8.84 days after the deadline.

### 07_React_Native_My_First_App_Mendoza_Cheeyene

- Harness: 40 passed / 10 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Mendoza_Cheeyene/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 — states + ref write/read + root dark-mode state ✅
- 2. Lifecycle: 10/10 — both loaders on mount, quote + tags render, clean console ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 — `?tags=`, `/tags`, fallback, try/catch ✅
- 5. Theme: 4/8 — `static.theme_providers` ✅, `static.settings_map` ✅, `settings.actions_rendered` ✅, `css.responsive_375` ✅; `static.theme_factory_mode` ✗ 0 (`createTheme({ mode })` is the wrong shape — it needs `{ palette: { mode } }`, so the palette is always light), `static.settings_toggle_wiring` ✗ 0 (the Dark Mode action has no `onPress`), `theme.toggle_changes_theme` ✗ 0 (no computed colour change)
- 6. Tabs & Favorites: 3/10 — `static.heart_implementation` ✅ (heart calls `toggleFavorite` + navigate) and `favorites.routes_to_favorites` ✅; `static.tabs_configured` ✗ 0 (3 `Tabs.Screen` but 0 `tabBarIcon`), `static.favorites_screen_map` ✗ 0 and `favorites.heart_saves`/`favorites.list_mapped` ✗ 0 (`src/app/(tabs)/favorites.tsx` is missing), `nav.tabs_rendered` ✗ 0 (only 2 tabs), `nav.tab_icons_rendered` ✗ 0
- Submission commits: 2; first 2026-10-30T00:26:13+08:00, last 2026-10-30T00:41:56+08:00
- Late penalty: 0 days → 0% → final 49/60
- Remarks: missing Favorites route and tab icons, broken `createTheme` argument shape, and unwired settings toggle are all genuine (`static.files_present` also fails for the deleted favorites screen).

### 07_React_Native_My_First_App_Micael_Jessica_Angela

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Micael_Jessica_Angela/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commits: 2; first 2026-10-24T12:19:22+08:00, last 2026-10-24T16:48:38+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Panpanico_Glen

- Harness: 16 passed / 34 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Panpanico_Glen/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 0/10 — no quote/tags/selectedTag state, no `useRef`, no root `isDarkMode`; TODOs 1–2/14 untouched
- 2. Lifecycle: 4/10 — `useEffect([])` present ✅, no request loop ✅, clean console ✅; the effect calls neither loader, so quote and tags never populate (`life.effect_calls_loaders`, `life.quote_on_mount`, `life.tags_on_mount` ✗)
- 3. Mapping: 0/12 — quote text/author, quote chips, and filter chips are all still TODO comments; only the static `""` block, `any` chip, and Next Quote skeleton render
- 4. Async: 0/10 — `quoteService` has no `axios.get`, no `?tags=` interpolation, no `/tags` call; the catch returns `{}`. (Harness `async.error_fallback` passes vacuously because the card was always empty.)
- 5. Theme: 0.5/8 — 375 px responsive ✅; no `createTheme` mode mapping, no providers, no settings rows, no toggle (`static.theme_factory_mode`, `static.theme_providers`, `settings.actions_rendered`, `theme.toggle_changes_theme` ✗)
- 6. Tabs & Favorites: 1.5/10 — 3 default tabs render ✅; no `tabBarIcon` entries, Favorites list and heart action are TODO stubs
- Submission commit: 1 student commit 2026-10-24T13:49:03+08:00 (on time)
- Late penalty: 0 days → 0% → final 6/60
- Remarks: submission is effectively the untouched StarterKit skeleton — all TODO tasks are unimplemented. Only the default tab bar, empty card, and 375 px layout are creditable.

### 07_React_Native_My_First_App_Sibayan_Christine

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Sibayan_Christine/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commits: 2; first 2026-10-24T18:46:12+08:00, last 2026-10-24T20:40:11+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.

### 07_React_Native_My_First_App_Sumerbang_Marvin

- Harness: 50 passed / 0 failed (`artifacts/wmad-302-2026-1-07_React_Native_My_First_App_Submissions/07_React_Native_My_First_App_Sumerbang_Marvin/report.json`)
- Docker: up ✅, HTTP 200 ✅
- 1. Hooks & Refs: 10/10 ✅
- 2. Lifecycle: 10/10 ✅
- 3. Mapping: 12/12 ✅
- 4. Async: 10/10 ✅
- 5. Theme: 8/8 ✅
- 6. Tabs & Favorites: 10/10 ✅
- Submission commits: 25; first 2026-10-24T21:23:08+08:00, last 2026-10-28T20:21:48+08:00
- Late penalty: 0 days → 0% → final 60/60
- Remarks: complete; no deductions.
