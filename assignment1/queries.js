const shop = db.getSiblingDB("qc075004")
const questions = {
 "Q1": {"find":"orders","filter":{"status":"Delivered"},"projection":{"amount":1,"storeId":1},"sort":{"amount":-1,"_id":1},"limit":3},
 "Q2": {"aggregate":"orders","pipeline":[
   {"$group":{"_id":"$status","orders":{"$sum":1},"basketINR":{"$sum":"$amount"}}},
   {"$sort":{"_id":1}}],"cursor":{}},
 "Q3": {"aggregate":"orders","pipeline":[
   {"$match":{"status":"Delivered","items":{"$elemMatch":{"productId":"P01","qty":{"$gte":2}}}}},
   {"$count":"milkOrders"}],"cursor":{}},
 "Q4": {"aggregate":"orders","pipeline":[
   {"$match":{"status":"Delivered"}},
   {"$group":{"_id":"$storeId","orders":{"$sum":1},"valueINR":{"$sum":"$amount"}}},
   {"$lookup":{"from":"stores","localField":"_id","foreignField":"_id","as":"store"}},
   {"$unwind":"$store"},
   {"$project":{"area":"$store.area","orders":1,"valueINR":1}},
   {"$sort":{"valueINR":-1,"_id":1}}],"cursor":{}},
 "Q5": {"aggregate":"orders","pipeline":[
   {"$match":{"status":"Delivered"}},
   {"$unwind":"$items"},
   {"$group":{"_id":"$items.productId","packs":{"$sum":"$items.qty"},"valueINR":{"$sum":{"$multiply":["$items.qty","$items.unitPrice"]}}}},
   {"$lookup":{"from":"products","localField":"_id","foreignField":"_id","as":"sku"}},
   {"$unwind":"$sku"},
   {"$project":{"product":"$sku.name","packs":1,"valueINR":1}},
   {"$sort":{"packs":-1,"_id":1}}],"cursor":{}},
 "Q6": {"aggregate":"orders","pipeline":[
   {"$lookup":{"from":"customers","localField":"customerId","foreignField":"_id","as":"buyer"}},
   {"$unwind":"$buyer"},
   {"$group":{"_id":"$buyer.tier","orders":{"$sum":1}}},
   {"$sort":{"_id":1}}],"cursor":{}}
}
for (const [id, command] of Object.entries(questions)) {
  const result = shop.runCommand(command)
  if (!result.ok) throw Error(result.errmsg)
  print(id, JSON.stringify(result.cursor.firstBatch))
}
