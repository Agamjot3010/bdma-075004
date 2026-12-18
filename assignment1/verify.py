import json
from pathlib import Path
def read(name):
    return json.loads(Path(name+'.json').read_text())
o=read('orders')
r=read('results')
d=[x for x in o if x['status']=='Delivered']
assert [x['_id'] for x in sorted(d,key=lambda x:(-x['amount'],x['_id']))[:3]]==[x['_id'] for x in r['Q1']]
for row in r['Q2']:
    group=[x for x in o if x['status']==row['_id']]
    assert (len(group),sum(x['amount'] for x in group))==(row['orders'],row['basketINR'])
assert sum(any(i['productId']=='P01' and i['qty']>=2 for i in x['items']) for x in d)==r['Q3'][0]['milkOrders']
for row in r['Q4']:
    group=[x for x in d if x['storeId']==row['_id']]
    assert (len(group),sum(x['amount'] for x in group))==(row['orders'],row['valueINR'])
for row in r['Q5']:
    lines=[i for x in d for i in x['items'] if i['productId']==row['_id']]
    assert sum(i['qty'] for i in lines)==row['packs']
    assert sum(i['qty']*i['unitPrice'] for i in lines)==row['valueINR']
tiers={x['_id']:x['tier'] for x in read('customers')}
for row in r['Q6']:
    assert sum(tiers[x['customerId']]==row['_id'] for x in o)==row['orders']
assert sum(x['amount'] for x in d)==sum(x['valueINR'] for x in r['Q4'])==sum(x['valueINR'] for x in r['Q5'])==323128
print('All six saved outputs reconciled.')
