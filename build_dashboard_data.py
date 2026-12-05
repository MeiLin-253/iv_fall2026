"""Generate compact decade summaries from the validated preparation outputs."""
import json
from collections import defaultdict
from pathlib import Path
p = Path(__file__).parent / 'data'
load = lambda name: json.loads((p / name).read_text())
features = ['danceability', 'energy', 'speechiness', 'acousticness', 'valence']
artists = defaultdict(int)
for row in load('artist_summary.json'):
    artists[(row['chart_year'] // 10 * 10, row['genre_family'], row['artist'])] += row['chart_appearances']
out = [{'decade': d, 'genre': g, 'artist': a, 'count': n} for (d,g,a),n in artists.items()]
(p/'dashboard_artists.json').write_text(json.dumps(out, separators=(',', ':')))
groups = defaultdict(list)
for song in load('song_features.json'):
    for decade in {year // 10 * 10 for year in song['chart_years']}:
        groups[(decade, 'All')].append(song)
        groups[(decade, song['genre_family'])].append(song)
profiles = []
for (decade, genre), songs in groups.items():
    complete = [s for s in songs if s['complete_case']]
    means = {f: sum(s[f] for s in complete)/len(complete) for f in features} if len(complete) >= 5 else None
    profiles.append({'decade': decade, 'genre': genre, 'total': len(songs), 'n': len(complete), 'means': means})
(p/'dashboard_features.json').write_text(json.dumps(profiles, separators=(',', ':')))
print(f'Wrote {len(out)} artist groups and {len(profiles)} feature groups')
