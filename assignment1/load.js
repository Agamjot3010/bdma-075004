const target = db.getSiblingDB("qc075004")
const files = require("fs")
const readData = name => JSON.parse(files.readFileSync(name + ".json","utf8"))
const names = ["stores","products","customers","orders"]
if (names.some(n => target.getCollectionNames().includes(n))) throw Error("Use a fresh database name in both scripts")
for (const name of names) {
  const rows = readData(name)
  if (name === "orders") rows.forEach(o => o.placed = new Date(o.placed))
  target.createCollection(name)
  target.getCollection(name).insertMany(rows)
  print(name, target.getCollection(name).countDocuments({}))
}
