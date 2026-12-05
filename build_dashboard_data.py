"""Generate compact decade summaries from the validated preparation outputs."""
import json, base64, gzip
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
# Artist-level five-feature means: unique songs once per decade, complete cases only.
artist_groups = defaultdict(lambda: {'total': 0, 'n': 0, 'sums': {f: 0.0 for f in features}})
for song in load('song_features.json'):
    for decade in {year // 10 * 10 for year in song['chart_years']}:
        group = artist_groups[(decade, song['artist'])]
        group['total'] += 1
        if song['complete_case']:
            group['n'] += 1
            for feature in features:
                group['sums'][feature] += song[feature]
artist_profiles = []
for (decade, artist), group in artist_groups.items():
    means = {f: round(group['sums'][f] / group['n'], 1) for f in features} if group['n'] else None
    artist_profiles.append({'decade': decade, 'artist': artist, 'total': group['total'], 'n': group['n'], 'means': means})
payload = json.dumps(artist_profiles, separators=(',', ':'), ensure_ascii=False).encode()
encoded = base64.b64encode(gzip.compress(payload, compresslevel=9, mtime=0)).decode()
(p/'dashboard_artist_features.json.gz.b64').write_text(encoded)
print(f'Wrote {len(out)} artist groups, {len(profiles)} feature groups, and {len(artist_profiles)} artist feature profiles')
