const fs = require("node:fs")
db = db.getSiblingDB("marketplace_midterm")

for (const collection of ["sellers", "products", "customers", "carts"]) {
  const records = EJSON.parse(fs.readFileSync("data/generated/" + collection + ".json", "utf8"))
  const result = db[collection].insertMany(records)
  print(collection + " inserted: " + Object.keys(result.insertedIds).length)
}
