# Billboard Hot 100 1958–2020 preparation

Static datasets and a D3 dashboard for the genre timeline, genre → performer treemap, and audio feature profile. The repository inputs `Hot Stuff.csv.gz` and `audio_features.csv` correspond to [TidyTuesday, 2021-09-14](https://github.com/rfordatascience/tidytuesday/tree/main/data/2021/2021-09-14); historical source attribution and use terms should be checked before publishing.

The dashboard uses equal weights for all genre families matched by a song's existing Spotify artist-associated tags. For example, a song matching Pop and Rock contributes 0.5 to each. These are weighted estimates, not verified song-level labels. The keyword rules are in `genre_mapping.json`; missing or conflicting tags remain Unknown. See `data/genre_weighting_summary.json` and `data/data_quality_report.md`.

To rebuild all dashboard data, run `pip install -r requirements.txt`, `python prepare_data.py`, `python build_dashboard_data.py`, and finally `python reweight_genres.py`. The first two scripts retain the original single-label priority method for their intermediate outputs; the last script replaces the timeline and treemap summaries with the equal-weight version. If the source data changes, update the displayed genre totals in `index.html` using the generated weighting summary.

## Files

- `chart_summary.json`: `chart_year`, `genre_family`, weekly `chart_appearances`, yearly `unique_songs`, `top_10_appearances`, `top_50_appearances`, and `chart_share` (0–1 of all weekly rows in that year, including Unknown).
- `artist_summary.json`: yearly genre and full `artist` credit, `chart_appearances`, annual `unique_songs`, `best_rank`, `top_10_appearances`, and share of the whole year's chart entries. Sum appearances across years for the treemap, not unique-song counts.
- `song_features.json`: one source song_id per row with `song`, `artist`, `genre_family`, `spotify_track_id`, original `spotify_genre`, `match_status`, five 0–100 features, `chart_years`, and `complete_case`. Filter years by set intersection; deduplicate across years before computing equal-weight averages. Suppress means for fewer than five complete songs; report coverage and n.
- `yearly_coverage.csv` / `.json` and `decade_coverage.json`: weeks, chart appearances, unique songs, credits, matching, known genre and complete-feature coverage. 1958, 1950s and 2020s are partial periods.
- `cleaned_merged.csv.gz`: compressed weekly chart rows with original fields, genre, matching status and scaled audio values; raw Spotify labels remain present. Conflicts, unmatched chart rows, ambiguous genres, and duplicate song-week / week-rank records are exported separately.

Yearly summaries can be regrouped by decade using sums of appearances; calculate share by dividing the aggregated genre count by the aggregated total, including Unknown. Song identities are source IDs based on title and performer and can conflate versions. 13 historical duplicate song-week rows are preserved, not silently removed. The coverage and raw-match checks do not establish that all Spotify matches or genre assignments are correct.

## Dashboard prototype

Run `python3 build_dashboard_data.py` after the preparation script to regenerate decade artist and complete-case feature summaries. Then run `python3 -m http.server 8000` in this directory and open `http://localhost:8000/`. The browser must be able to reach the D3 CDN (and Google Fonts for the optional typefaces). The site uses relative paths and can be hosted as a static GitHub Pages site.

Choose a decade by clicking the timeline or using the decade selector. Click an artist rectangle or use the genre selector to compare that genre against the complete-case decade average; Reset clears the genre while retaining the decade. Hover over the timeline and treemap for exact values. Profile labels show the genre mean and its difference from the decade mean; hover over a dot for its value. Tab and Enter can select treemap genres, and the dropdowns provide keyboard access to both selections.

Before publishing, review the source attribution and terms, genre mapping, generated summaries, and visual behavior in a browser. Data quality limitations are described in the report linked in the footer.

## File layout and GitHub synchronization

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for every script, JSON format, data flow, and the course requirements checklist. This directory is a checkout of `MeiLin-253/iv_fall2026`. Run Git commands from the project root, not the parent Playground folder. The existing source data files are retained.

Git must have a working GitHub authentication method. After reviewing changes, use `git status`, `git add`, `git commit`, `git pull --rebase`, and `git push` from within that checkout. Both collaborators should pull before editing and coordinate changes through branches or pull requests. Raw files and intermediate artifacts are excluded by `.gitignore`; the generated dashboard JSON is included.

For GitHub Pages, after pushing, configure the repository's Settings → Pages to deploy the desired branch from the repository root. Wait for deployment, then test the provided Pages URL while signed out. A repository administrator must configure Pages; verify the published site without signing in.
