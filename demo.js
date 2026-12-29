const fs = require("fs")
db = db.getSiblingDB("marketplace_a3_demo")

for (const collection of ["sellers", "products", "customers", "carts", "orders"]) {
  const json = fs.readFileSync("data/samples/" + collection + ".json", "utf8")
  const document = EJSON.parse(json)
  db[collection].replaceOne({ _id: document._id }, document, { upsert: true })
}

const seller = {
  _id: "S102",
  name: "Saryarka Paper",
  city: "Karaganda",
  email: "shop@saryarka.example"
}

const pen = {
  _id: "P202",
  name: "Black gel pen",
  category: "Stationery",
  price: 450,
  stock: 80,
  seller: { id: seller._id, name: seller.name }
}

const order = {
  _id: "O402",
  customerId: "C301",
  placedAt: ISODate("2026-10-18T11:20:00Z"),
  status: "paid",
  items: [
    { productId: "P201", sellerId: "S101", name: "A5 dotted notebook", unitPrice: 1800, quantity: 1 },
    { productId: "P202", sellerId: "S102", name: "Black gel pen", unitPrice: 450, quantity: 2 }
  ],
  total: 2700
}

db.sellers.replaceOne({ _id: seller._id }, seller, { upsert: true })
db.products.replaceOne({ _id: pen._id }, pen, { upsert: true })
db.orders.replaceOne({ _id: order._id }, order, { upsert: true })

print("Product page")
printjson(db.products.findOne(
  { _id: "P201" },
  { _id: 0, name: 1, price: 1, stock: 1, "seller.name": 1 }
))

print("Stationery by price")
printjson(db.products.find(
  { category: "Stationery", stock: { $gt: 0 } },
  { name: 1, price: 1, "seller.name": 1 }
).sort({ price: 1, _id: 1 }).limit(20).toArray())

print("Recent orders")
printjson(db.orders.find(
  { customerId: "C301" },
  { placedAt: 1, status: 1, total: 1 }
).sort({ placedAt: -1, _id: -1 }).limit(10).toArray())
