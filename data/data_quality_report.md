> Note: The tables below document the original single-label priority method. The dashboard instead splits each song’s weight equally among all matching genre families. See genre_weighting_summary.json for the new totals.

# 1958–2020 data quality report

Sources: [TidyTuesday Billboard and audio files](https://github.com/rfordatascience/tidytuesday/tree/main/data/2021/2021-09-14). Study scope 1958-08-02 to 2020-12-26; 325,695 chart rows, 3,257 observed weeks, 29,154 source song IDs, 9,952 performer credits. The first year is incomplete: Hot 100 begins in August 1958. Source song IDs concatenate song and artist and may conflate recordings; performer credits remain unsplit.

## Coverage by decade

Unique songs are unions across the selected decade, not sums of annual song counts. 1950s means Aug 1958–1959 and 2020s means 2020 only. Percentages use unique song IDs.

```
 decade  chart_appearances  unique_songs  artists  weeks  known_genre_songs  complete_audio_songs  matched_songs  known_genre_pct  complete_audio_pct
   1950               7400           925      442     74                667                   605            925        72.108108           65.405405
   1960              52200          6954     1982    522               5595                  5300           6954        80.457291           76.215128
   1970              52200          5404     1835    522               4582                  4291           5404        84.789045           79.404145
   1980              52200          4221     1541    522               3694                  3599           4221        87.514807           85.264155
   1990              52095          3526     1723    521               2989                  2894           3526        84.770278           82.076007
   2000              52200          3516     1712    522               3313                  3214           3516        94.226394           91.410694
   2010              52200          4596     2237    522               4413                  4308           4582        96.018277           93.733681
   2020               5200           804      465     52                533                   551            801        66.293532           68.532338
```

## Overall genre distribution

```
                  chart_appearances  unique_songs  share_pct
genre_family                                                
Rock                          72192          6024  22.165523
Hip-Hop/Rap                   51711          4145  15.877124
R&B/Soul                      48624          4785  14.929305
Country                       40524          3200  12.442316
Unknown                       36946          4071  11.343742
Electronic/Dance              34580          2557  10.617295
Other                         22588          2366   6.935323
Pop                           16104          1801   4.944503
Latin                          2426           205   0.744869
```

Unambiguous audio-table ID match: 99.95% of unique song IDs, 99.92% of chart rows; matched does not imply an audio value exists. Known genre: 25,083/29,154 songs (86.04%), 88.66% of chart rows. All five audio features present: 24,068/29,154 songs (82.55%). Spotify genres are artist-associated labels, not necessarily a direct measure of each recording. Rule priority and patterns are editable in genre_mapping.json; candidates matching multiple families are exported for review. Valid but unmatched labels are Other; missing or ambiguous audio joins are Unknown.

## Checks and limitations

Assertions executed: ranks are integers 1–100; unique cleaned audio IDs; a many-to-one merge preserves chart row count; audio values in range before/after scaling; annual genre shares sum to one; treemap and annual appearance totals agree; unique song IDs in song_features. Full source contains 13 excess duplicated song-week rows and 29 excess duplicated week-rank rows in this period. They are retained and exported for review, since a shared title/credit can represent distinct chart records; therefore counts include them and song identity can be conflated. There are 10 audio IDs with conflicting retained fields, excluded from automatic matching. Historical source has 0 missing chart dates; 5 chart dates do not have exactly 100 rows:
```
chart_date
1991-11-16    99
1991-11-23    99
1991-11-30    99
1991-12-07    99
1991-12-14    99
```
1958 has only weeks after chart inception; later data may still contain row-level omissions even when all dates are present. Annual coverage, weeks and appearance counts are available in yearly_coverage.csv. No independent source audit was performed for every chart position or Spotify match.

## Recommended aggregation

Use annual genre shares for the area chart, with Unknown included in the denominator. For a selected multi-year range, sum weekly chart appearances for treemap area and rank top artists or zoom; keep exact credits intact. Do not sum annual unique song counts across years: filter song_features by chart_years intersection and deduplicate IDs. Audio comparisons are arithmetic means of the five 0–100 features on complete-case unique songs; show n and suppress group means at n<5. Use annual underlying records for rolling/decade views, compute genre share from summed counts, not the average of annual percentages. Clearly label 1958 as partial, and periods 1950s/2020s as partial here.
