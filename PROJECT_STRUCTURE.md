# Project structure and implementation guide

This is a static D3 website. The paths below are relative to the project repository root. No server-side application is needed.

```text
iv_fall2026/
├── index.html                       page structure and accessible controls
├── styles.css                       layout, typography, responsive styling
├── js/
│   ├── main.js                      load data, handle controls, coordinate redraws
│   ├── state.js                     initial selection and shared category lists
│   ├── timeline.js                  yearly stacked genre share chart
│   ├── treemap.js                   nested decade genre / artist rectangles
│   └── profile.js                   five-feature comparison against the decade
├── data/
│   ├── chart_summary.json           year × genre chart counts and shares
│   ├── dashboard_artists.json        decade × genre × artist appearance counts
│   ├── dashboard_features.json       decade × genre complete-case means and n
│   └── data_quality_report.md       coverage, duplicate records, caveats
├── Hot Stuff.csv.gz                 original weekly chart data (existing)
├── audio_features.csv              original audio and genre data (existing)
├── Hot 100 Audio Features.xlsx     original source copy (existing)
├── audio_features.csv.gz           original source copy (existing)
├── prepare_data.py                  ingest, clean, classify, aggregate and audit
├── build_dashboard_data.py          derive compact decade JSON from prepared data
├── genre_mapping.json               ordered classification rules
├── requirements.txt                 Python preprocessing dependencies
├── .nojekyll                        serve assets as-is on GitHub Pages
├── .gitignore                       exclude raw inputs, intermediate outputs, caches
└── README.md                        setup, source, limitations and publication
```

## Data flow

1. `prepare_data.py` reads the existing repository files `Hot Stuff.csv.gz` and `audio_features.csv`, together with the ordered genre rules, then generates annual summaries, song-level features and quality reports under `data/`. The remaining original files are retained as supplied.
2. `build_dashboard_data.py` reads the annual artist and song-level feature summaries and produces the two compact decade files. Both scripts are Python 3; first script requires pandas and numpy. Raw inputs and large intermediate outputs are intentionally ignored by Git; the three compact JSON files are tracked so the website works without a build step.
3. The browser loads the three JSON files and D3. `main.js` initializes the state and supplies it to all view modules. Selecting a year changes the decade; selecting a genre in the treemap or dropdown updates the timeline highlight and profile. Reset clears the genre and keeps the decade. The dropdowns provide keyboard access to both choices.

## Formats and statistical rules

- Annual JSON: `chart_year` (integer), `genre_family` (string), `chart_appearances` (integer), `chart_share` (fraction 0–1). Unknown is included in the annual denominator.
- Artist JSON: `decade` (integer), `genre`, `artist` (full credit), `count` (weekly appearances). Totals are summed over years, including retained duplicate source records.
- Feature JSON: `decade`, `genre` (`All` means the baseline), `total` unique song IDs, `n` complete-case songs, and `means` containing the five 0–100 features. `means` is null when n < 5. A song appearing in multiple years of one decade is counted once in that decade; the same song may appear in multiple decades.
- The first and last decades are partial: 1958–1959 and 2020, respectively. The Spotify tags are artist-associated and genre assignment is approximate; see the data quality report.

## Course requirement trace

| Requirement | Implementation | Verification before submission |
|---|---|---|
| Three distinct views | Timeline, treemap, feature profile | Review readability and values on desktop and mobile |
| Complex layout | D3 treemap | Check each rectangle and its label/tooltip |
| Linked interaction | Year → decade views; genre → timeline and profile | Test selections, decade changes and reset |
| Real data and source | TidyTuesday source and quality report | Review original source attribution and use terms |
| Static GitHub Pages | Relative asset paths and pre-aggregated JSON | Publish and check in a signed-out browser |
| Accessibility | Text labels, selectors, keyboard focus and tooltips | Test keyboard navigation, contrast and small screens |

These items describe the implementation and remaining checks; they do not certify that the course requirements have been fully met. The final PDF report (up to five pages), presentation, external data audit and publication still require team completion.
