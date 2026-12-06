"""Regenerate genre charts by sharing one unit evenly across matched families.
Uses the same Spotify artist-associated tags, mapping patterns, source rows,
and conflicting-record exclusions as prepare_data.py; no model is retrained.
"""
import ast, collections, csv, gzip, json, re
from pathlib import Path
P=Path(__file__).resolve().parent
rules=json.loads((P/'genre_mapping.json').read_text())
fields=['song','performer','spotify_track_id','spotify_genre','energy','danceability','valence','acousticness','speechiness']
variants=collections.defaultdict(set)
with (P/'audio_features.csv').open(newline='',encoding='utf-8-sig') as f:
 for row in csv.DictReader(f): variants[row['song_id']].add(tuple(row[x] for x in fields))
patterns={family:[re.compile(r'(?<!\w)'+re.escape(term)+r'(?!\w)') for term in terms] for family,terms in rules['patterns'].items()}
labels={}
for sid, options in variants.items():
 if len(options)!=1: continue
 raw=next(iter(options))[3]
 try: tags=ast.literal_eval(raw)
 except (ValueError,SyntaxError): tags=[raw] if raw and raw!='NA' else []
 if not isinstance(tags,list): tags=[str(tags)]
 tags=[str(v).lower().strip() for v in tags if str(v).strip() and str(v).strip()!='NA']
 hits=[family for family in rules['priority'] if any(pattern.search(tag) for pattern in patterns[family] for tag in tags)]
 labels[sid]=hits or (['Other'] if tags else ['Unknown'])
annual=collections.defaultdict(lambda:collections.Counter())
artists=collections.Counter();year_totals=collections.Counter();song_records={};year_songs=set();year_family_songs=collections.Counter();genre_totals=collections.Counter()
with gzip.open(P/'Hot Stuff.csv.gz','rt',newline='',encoding='utf-8-sig') as f:
 for row in csv.DictReader(f):
  year=int(row['WeekID'].split('/')[-1])
  if not 1958<=year<=2020: continue
  sid=row['SongID']; name=row['Performer'];rank=int(row['Week Position']);families=labels.get(sid,['Unknown']);weight=1/len(families)
  year_totals[year]+=1
  if sid not in song_records:song_records[sid]=families
  first=(year,sid) not in year_songs
  if first:year_songs.add((year,sid))
  for family in families:
   a=annual[(year,family)];a['appearances']+=weight;a['top10']+=weight*(rank<=10);a['top50']+=weight*(rank<=50)
   artists[(year//10*10,family,name)]+=weight;genre_totals[family]+=weight
   if first: year_family_songs[(year,family)]+=weight
rows=[]
for (year,family),v in sorted(annual.items()):
 rows.append({'chart_year':year,'genre_family':family,'chart_appearances':round(v['appearances'],6),'unique_songs':round(year_family_songs[(year,family)],6),'top_10_appearances':round(v['top10'],6),'top_50_appearances':round(v['top50'],6),'chart_share':v['appearances']/year_totals[year]})
for year,total in year_totals.items(): assert abs(sum(v['appearances'] for (y,_),v in annual.items() if y==year)-total)<1e-6
artist_rows=[{'decade':d,'genre':g,'artist':a,'count':round(n,6)} for (d,g,a),n in sorted(artists.items())]
for decade in {y//10*10 for y in year_totals}:
 assert abs(sum(n for (d,_,_),n in artists.items() if d==decade)-sum(n for y,n in year_totals.items() if y//10*10==decade))<1e-5
song_counts=collections.Counter()
for families in song_records.values():
 for family in families:song_counts[family]+=1/len(families)
assert len(song_records)==29154 and sum(year_totals.values())==325695
assert abs(sum(song_counts.values())-len(song_records))<1e-6
(P/'data/chart_summary.json').write_text(json.dumps(rows,separators=(',',':')))
(P/'data/dashboard_artists.json').write_text(json.dumps(artist_rows,separators=(',',':'),ensure_ascii=False))
(P/'data/genre_weighting_summary.json').write_text(json.dumps({'method':'equal weight per matching family, per weekly appearance and per unique song','song_equivalents':{k:round(v,1) for k,v in song_counts.items()},'weekly_equivalents':{k:round(v,2) for k,v in genre_totals.items()},'total_songs':len(song_records),'total_weekly_appearances':sum(year_totals.values())},indent=2))
print('song equivalents:', dict(song_counts));print('weekly shares:',{g:round(v/sum(year_totals.values())*100,2) for g,v in genre_totals.items()})
