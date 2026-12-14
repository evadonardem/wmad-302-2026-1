# React Native Capstone Project — Scores

- Rubric: StarterKit README — 6 categories = 70 pts (bonus separate, max +10)
- Verified via docker compose (Expo web, localhost:8081) + headless Playwright harness (Pexels mocked + auth-header capture; one live search per grading run)
- Due: 2026-11-07 (late penalty prorated daily: 12.5%/7 days, max 62.5%)
- Last evaluated: 2026-12-11T07:59:58.335Z

## Summary

| Group | API/15 | Chain/15 | Layout/12 | Integr/8 | Nav/10 | History/10 | Earned/70 | Days Late | Deduction | Final | Bonus | Notes |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --- |
| 08_React_Native_Capstone_Project_Group_1 | 14.5/15 | 15/15 | 11/12 | 8/8 | 4.5/10 | 9.5/10 | 62.5/70 | 0 | 0% | 62.5/70 | +10 | |
| 08_React_Native_Capstone_Project_Group_2 | 15/15 | 15/15 | 11/12 | 8/8 | 10/10 | 10/10 | 69/70 | 0 | 0% | 69/70 | +10 | |
| 08_React_Native_Capstone_Project_Group_3 | 12/15 | 8/15 | 12/12 | 6.5/8 | 5.5/10 | 3.5/10 | 47.5/70 | 0 | 0% | 47.5/70 | +10 | |
| 08_React_Native_Capstone_Project_Group_4 | 12/15 | 9.5/15 | 12/12 | 6.5/8 | 2.5/10 | 3.5/10 | 46/70 | 0 | 0% | 46/70 | +10 | |
| 08_React_Native_Capstone_Project_Group_5 | 15/15 | 11/15 | 12/12 | 8/8 | 4.5/10 | 10/10 | 60.5/70 | 0 | 0% | 60.5/70 | +10 | |
| 08_React_Native_Capstone_Project_Group_6 | 5.5/15 | 15/15 | 5/12 | 3/8 | 4.5/10 | 7.5/10 | 40.5/70 | 0 | 0% | 40.5/70 | +0 | |
| 08_React_Native_Capstone_Project_Group_7 | 12/15 | 8/15 | 12/12 | 6.5/8 | 9/10 | 3.5/10 | 51/70 | 3.66 | 6.53% | 47.67/70 | +0 | |
| 08_React_Native_Capstone_Project_Group_8 | 12/15 | 11/15 | 11/12 | 5/8 | 4.5/10 | 3.5/10 | 47/70 | 0 | 0% | 47/70 | +10 | |
| 08_React_Native_Capstone_Project_Group_9 | 15/15 | 15/15 | 12/12 | 8/8 | 10/10 | 10/10 | 70/70 | 0 | 0% | 70/70 | +10 | |

## 08_React_Native_Capstone_Project_Group_1

- Commits: 1 student commits (method=direct) (first 2026-10-29T23:21:56+08:00, last 2026-10-29T23:21:56+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_1/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 14.5/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.query_keyword: ✅; pexels.response_mapped_to_cards: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 15/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.race_last_region_wins: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 11/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ½; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 8/8 | integration.e2e_search_flow: ✅; integration.query_uses_selected_city: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 4.5/10 | nav.tabs_rendered: ✅; detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 9.5/10 | history.push_navigation: ✅; history.records_search: ✅; history.screen_maps_entries: ✅; history.empty_state: ½; history.handoff_reruns_search: ✅ |

### Bonus: +10/10
- Presented onsite (group 1)

### Remarks
- On time (no late penalty)
- env.no_hardcoded_key failed
- detail.route_opens_with_params failed
- detail.hero_rendered failed
- detail.prev_next_changes_photo failed

## 08_React_Native_Capstone_Project_Group_2

- Commits: 2 student commits (method=direct) (first 2026-11-07T05:34:42+08:00, last 2026-11-07T09:59:46+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_2/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 15/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.query_keyword: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 15/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.race_last_region_wins: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 11/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ½; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 8/8 | integration.e2e_search_flow: ✅; integration.query_uses_selected_city: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 10/10 | nav.tabs_rendered: ✅; detail.route_opens_with_params: ✅; detail.hero_rendered: ✅; detail.prev_next_changes_photo: ✅; detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 10/10 | history.push_navigation: ✅; history.records_search: ✅; history.screen_maps_entries: ✅; history.empty_state: ✅; history.handoff_reruns_search: ✅ |

### Bonus: +10/10
- Presented onsite (group 2)

### Remarks
- On time (no late penalty)

## 08_React_Native_Capstone_Project_Group_3

- Commits: 1 student commits (method=--follow package.json) (first 2026-11-07T12:47:19+08:00, last 2026-11-07T12:47:19+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_3/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 12/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 8/15 | form.cities_populate_after_region: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 12/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ✅; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 6.5/8 | integration.e2e_search_flow: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 5.5/10 | nav.tabs_rendered: ✅; detail.route_opens_with_params: ✅; detail.hero_rendered: ✅ |
| 6. History | 3.5/10 | history.push_navigation: ✅; history.empty_state: ✅ |

### Bonus: +10/10
- Presented onsite (group 3)

### Remarks
- On time (no late penalty)
- pexels.query_keyword failed
- form.city_reset_on_region_change failed
- form.race_last_region_wins failed
- integration.query_uses_selected_city failed
- detail.prev_next_changes_photo failed
- detail.redirect_guard failed
- static.share_api failed
- history.records_search failed

## 08_React_Native_Capstone_Project_Group_4

- Commits: 1 student commits (method=direct) (first 2026-10-30T20:17:39+08:00, last 2026-10-30T20:17:39+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_4/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 12/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 9.5/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.effect_deps_region: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 12/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ✅; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 6.5/8 | integration.e2e_search_flow: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 2.5/10 | detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 3.5/10 | history.push_navigation: ✅; history.empty_state: ✅ |

### Bonus: +10/10
- Presented onsite (group 4)

### Remarks
- On time (no late penalty)
- pexels.query_keyword failed
- form.race_last_region_wins failed
- form.stale_guard_code failed
- integration.query_uses_selected_city failed
- nav.tabs_rendered failed
- detail.route_opens_with_params failed
- detail.hero_rendered failed
- detail.prev_next_changes_photo failed

## 08_React_Native_Capstone_Project_Group_5

- Commits: 10 student commits (method=direct) (first 2026-10-24T11:47:47+08:00, last 2026-10-31T16:40:11+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_5/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 15/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.query_keyword: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 11/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 12/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ✅; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 8/8 | integration.e2e_search_flow: ✅; integration.query_uses_selected_city: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 4.5/10 | nav.tabs_rendered: ✅; detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 10/10 | history.push_navigation: ✅; history.records_search: ✅; history.screen_maps_entries: ✅; history.empty_state: ✅; history.handoff_reruns_search: ✅ |

### Bonus: +10/10
- Presented onsite (group 5)

### Remarks
- On time (no late penalty)
- form.race_last_region_wins failed
- detail.route_opens_with_params failed
- detail.hero_rendered failed
- detail.prev_next_changes_photo failed

## 08_React_Native_Capstone_Project_Group_6

- Commits: 2 student commits (method=direct) (first 2026-11-07T08:20:41+08:00, last 2026-11-07T12:28:26+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_6/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 5.5/15 | async.regions_loaded: ✅; env.no_hardcoded_key: ✅; static.psgc_endpoint_present: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 15/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.race_last_region_wins: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 5/12 | gallery.empty_state: ½; gallery.error_state_no_crash: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 3/8 | theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 4.5/10 | nav.tabs_rendered: ✅; detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 7.5/10 | history.push_navigation: ✅; history.records_search: ✅; history.screen_maps_entries: ✅; history.empty_state: ✅ |

### Bonus: +0/10
- none

### Remarks
- On time (no late penalty)
- pexels.auth_header_present failed
- static.key_from_process_env failed
- pexels.query_keyword failed
- pexels.response_mapped_to_cards failed
- static.pexels_endpoint_present failed
- static.service_resilience failed
- gallery.loading_placeholder failed
- gallery.card_media_img failed

## 08_React_Native_Capstone_Project_Group_7

- Commits: 2 student commits (method=direct) (first 2026-11-07T20:04:27+08:00, last 2026-11-11T15:46:10+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_7/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 12/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 8/15 | form.cities_populate_after_region: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 12/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ✅; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 6.5/8 | integration.e2e_search_flow: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 9/10 | nav.tabs_rendered: ✅; detail.route_opens_with_params: ✅; detail.hero_rendered: ✅; detail.prev_next_changes_photo: ✅; detail.redirect_guard: ✅ |
| 6. History | 3.5/10 | history.push_navigation: ✅; history.empty_state: ✅ |

### Bonus: +0/10
- none

### Remarks
- Late penalty: 3.66 days → 6.53% → final 47.67/70
- pexels.query_keyword failed
- form.city_reset_on_region_change failed
- form.race_last_region_wins failed
- integration.query_uses_selected_city failed
- static.share_api failed
- history.records_search failed
- history.screen_maps_entries failed
- history.handoff_reruns_search failed

## 08_React_Native_Capstone_Project_Group_8

- Commits: 55 student commits (method=direct) (first 2026-11-01T19:43:06+08:00, last 2026-11-05T22:30:03+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_8/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 12/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 11/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 11/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ½; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 5/8 | integration.e2e_search_flow: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 4.5/10 | nav.tabs_rendered: ✅; detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 3.5/10 | history.push_navigation: ✅; history.empty_state: ✅ |

### Bonus: +10/10
- Presented onsite (group 8)

### Remarks
- On time (no late penalty)
- pexels.query_keyword failed
- form.race_last_region_wins failed
- integration.query_uses_selected_city failed
- integration.research_replaces_results failed
- detail.route_opens_with_params failed
- detail.hero_rendered failed
- detail.prev_next_changes_photo failed
- history.records_search failed

## 08_React_Native_Capstone_Project_Group_9

- Commits: 2 student commits (method=direct) (first 2026-10-31T19:52:29+08:00, last 2026-11-05T21:43:45+08:00)
- Evidence: `artifacts/.../08_React_Native_Capstone_Project_Group_9/report.json`, `shots/`
- Docker: up/build ✅, HTTP 200 ✅

### Section scores

| Section | Earned | Key evidence |
| --- | --: | --- |
| 1. API Service | 15/15 | async.regions_loaded: ✅; pexels.auth_header_present: ✅; static.key_from_process_env: ✅; pexels.query_keyword: ✅; pexels.response_mapped_to_cards: ✅; env.no_hardcoded_key: ✅; static.pexels_endpoint_present: ✅; static.psgc_endpoint_present: ✅; static.service_resilience: ✅; env.no_secret_tracked: ✅ |
| 2. Chained Lifecycle | 15/15 | form.cities_populate_after_region: ✅; form.city_reset_on_region_change: ✅; form.race_last_region_wins: ✅; form.effect_deps_region: ✅; form.stale_guard_code: ✅; form.city_disabled_before_region: ✅; form.island_filter_chips: ✅ |
| 3. Layout | 12/12 | gallery.loading_placeholder: ✅; gallery.empty_state: ✅; gallery.error_state_no_crash: ✅; gallery.card_media_img: ✅; gallery.photographer_credit: ✅; static.gallery_flex_wrap: ✅; css.responsive_375_no_h_overflow: ✅ |
| 4. Integration | 8/8 | integration.e2e_search_flow: ✅; integration.query_uses_selected_city: ✅; integration.research_replaces_results: ✅; theme.toggle_changes_palette: ✅; load.no_console_errors: ✅; load.no_page_errors_final: ✅ |
| 5. Navigation | 10/10 | nav.tabs_rendered: ✅; detail.route_opens_with_params: ✅; detail.hero_rendered: ✅; detail.prev_next_changes_photo: ✅; detail.redirect_guard: ✅; static.share_api: ✅ |
| 6. History | 10/10 | history.push_navigation: ✅; history.records_search: ✅; history.screen_maps_entries: ✅; history.empty_state: ✅; history.handoff_reruns_search: ✅ |

### Bonus: +10/10
- Presented onsite (group 9)

### Remarks
- On time (no late penalty)

