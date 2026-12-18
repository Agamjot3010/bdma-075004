from pathlib import Path
import csv, json, hashlib, urllib.request, datetime as dt
path=Path('source.tsv')
if not path.exists():
    urllib.request.urlretrieve('https://raw.githubusercontent.com/Trent-Menard/NetflixBackendRecreation/6eae4d5b2f2cf5e9c811848ce9fe8e3071eef202/all-weeks-global.tsv',path)
raw=path.read_bytes()
assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='1921e25438673a3a25cd8f745da85bf9899c31b8'
source=list(csv.DictReader(raw.decode().splitlines(),delimiter='\t'))
weeks=[str(dt.date(2022,6,5)+dt.timedelta(weeks=i)) for i in range(13)]
cats=['Films (English)','Films (Non-English)']
rows=[]
for x in source:
    w,c=x['week'],x['category']
    if w not in weeks or c not in cats: continue
    name=x['show_title'].strip()
    rank,hours=int(x['weekly_rank']),int(x['weekly_hours_viewed'])
    assert name and name!='N/A' and hours>0 and x['season_title']=='N/A'
    suffix='|'+c+'|'+name
    rows.append(dict(_id=w+suffix,week=w,category=c,title=name,rank=rank,hours=hours,
                     nextId=(weeks[weeks.index(w)+1]+suffix if w!=weeks[-1] else None)))
ids={x['_id'] for x in rows}
assert len(ids)==len(rows)==260
for c in cats:
    for w in weeks:
        group=[x for x in rows if x['category']==c and x['week']==w]
        assert sorted(x['rank'] for x in group)==list(range(1,11))
def save(name,data):
    Path(name+'.json').write_text(json.dumps(data,indent=2))
save('films',rows)
save('audit',dict(sourceRows=len(source),inScope=len(rows),excludedByScope=len(source)-260,
    completeCharts=26,duplicateKeys=0,missingRequiredValues=0,invalidRanks=0,nonPositiveHours=0,
    seasonNA=260,retained=260,finalWeekExcludedOnlyFromReturn=20))
expected={'P1':[],'P2':[]}
for c in cats:
    group=[x for x in rows if x['category']==c]
    expected['P1'].append(dict(_id=c,slots=len(group),hours=sum(x['hours'] for x in group)))
for band,lo in [('1-5',1),('6-10',6)]:
    group=[x for x in rows if lo<=x['rank']<lo+5 and x['nextId']]
    expected['P2'].append(dict(_id=band,eligible=len(group),returned=sum(x['nextId'] in ids for x in group)))
expected['split']=[]
for c in cats:
    for band,lo in [('1-5',1),('6-10',6)]:
        group=[x for x in rows if x['category']==c and lo<=x['rank']<lo+5 and x['nextId']]
        expected['split'].append(dict(_id=dict(category=c,band=band), eligible=len(group),
                                      returned=sum(x['nextId'] in ids for x in group)))
print(expected)
if Path('results.json').exists():
    assert json.loads(Path('results.json').read_text())==expected
    print('All MongoDB outputs verified')
