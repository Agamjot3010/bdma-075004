"""Reproduce the December order extract and audit using Python 3.12."""
import random, json, copy
from datetime import datetime, timedelta
from pathlib import Path
from collections import Counter

def save(name, data):
    Path(name+'.json').write_text(json.dumps(data, indent=2)+'\n')

rng=random.Random(75004)
stores=[dict(_id='S'+str(i),area=a) for i,a in enumerate(['Saket','Hauz Khas','Dwarka','Rohini'],1)]
customers=[dict(_id=f'C{i:03}',tier=rng.choice(['Basic','Basic','Plus'])) for i in range(1,121)]
products=[dict(_id=f'P{i:02}',name=n,price=p) for i,(n,p) in enumerate([
 ('Milk 500 ml',32),('Curd 400 g',45),('Bread 400 g',50),('Eggs pack of 6',72),
 ('Atta 5 kg',245),('Rice 1 kg',94),('Tea 250 g',135),('Coffee 100 g',295),
 ('Bananas 6',60),('Apples 1 kg',180),('Potatoes 1 kg',35),('Onions 1 kg',42),
 ('Chips 50 g',20),('Oats 500 g',110),('Soap 100 g',48),('Dish liquid 500 ml',120)],1)]
masters=dict(stores=stores,customers=customers,products=products)
for name,rows in masters.items():
    assert len(set(r['_id'] for r in rows))==len(rows)
    assert all(set(r)==set(rows[0]) and all(type(v)==type(rows[0][k]) and v for k,v in r.items()) for r in rows)
    save(name,rows)
assert all(p['price']>0 for p in products)
assert all(c['tier'] in ('Basic','Plus') for c in customers)
prices={p['_id']:p['price'] for p in products}
start=datetime(2026,12,1)
def total(o):
    return sum(x['qty']*x['unitPrice'] for x in o['items'])
raw=[]
for i in range(1,601):
    dt=start+timedelta(days=rng.randrange(14),minutes=rng.randrange(420,1320))
    items=[dict(productId=p['_id'],qty=rng.randint(1,3),unitPrice=p['price'])
           for p in rng.sample(products,rng.randint(1,5))]
    o=dict(_id=f'O{i:04}',placed=dt.isoformat()+'+05:30',storeId=rng.choice(stores)['_id'],
           customerId=rng.choice(customers)['_id'],items=items,
           status='Cancelled' if rng.random()<0.1 else 'Delivered')
    o['amount']=total(o)
    raw.append(o)
# Controlled import defects for the exercise
for o in raw[:6]: o['status']=' '+o['status'].lower()
for o in raw[6:10]: o['amount']=str(o['amount'])
for o in raw[10:13]: o['amount']+=10
raw[13]['customerId']=None
raw[14]['storeId']='S9'
raw[15]['placed']='2026-12-32'
raw[16]['items'][0]['qty']=-1
raw.extend(copy.deepcopy(raw[20:23]))
save('raw_orders',raw)

def audit(rows,log):
    clean=[]
    seen={}
    checks=Counter(dict.fromkeys(['duplicate','missing','reference','date','range','category','type','total'],0))
    for pos,o in enumerate(copy.deepcopy(rows),1):
        key=o['_id']
        def flag(issue,action):
            checks[issue]+=1
            log.append([pos,key,issue,action])
        if key in seen:
            assert seen[key]==o
            flag('duplicate','skip exact copy')
            continue
        seen[key]=copy.deepcopy(o)
        if not all(o.get(k) for k in ['customerId','storeId','placed','items','status']) or o.get('amount') is None:
            flag('missing','exclude incomplete order')
            continue
        if o['customerId'] not in {c['_id'] for c in customers} or o['storeId'] not in {s['_id'] for s in stores} or any(x['productId'] not in prices for x in o['items']):
            flag('reference','exclude unmatched key')
            continue
        try:
            dt=datetime.fromisoformat(o['placed'])
            if dt.utcoffset()!=timedelta(minutes=330) or not start<=dt.replace(tzinfo=None)<start+timedelta(days=14): raise ValueError
        except ValueError:
            flag('date','exclude invalid timestamp')
            continue
        if any(type(x['qty'])!=int or not 1<=x['qty']<=3 or x['unitPrice']!=prices[x['productId']] for x in o['items']):
            flag('range','exclude unreliable basket')
            continue
        status=o['status'].strip().title()
        assert status in ['Cancelled','Delivered']
        if status!=o['status']:
            flag('category','trim and standardise case')
            o['status']=status
        if type(o['amount'])!=int:
            flag('type','convert digit string to integer')
            o['amount']=int(o['amount'])
        if total(o)!=o['amount']:
            flag('total','recompute from checked line items')
            o['amount']=total(o)
        clean.append(o)
    return clean,checks

log=[]
orders,before=audit(raw,log)
again,after=audit(orders,[])
assert again==orders and not sum(after.values())
save('orders',orders)
save('audit',dict(raw=len(raw),retained=len(orders),before=before,after=after,columns=['row','order','check','action'],changes=log))
save('samples',{**{k:rows[0] for k,rows in masters.items()},'orders':orders[0]})
print(before,len(orders))
