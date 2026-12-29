db = db.getSiblingDB("marketplace_a3_demo")

const shops = [
  { _id: "S103", name: "Alma Office", city: "Almaty", email: "sales@alma.example" },
  { _id: "S104", name: "Steppe Art", city: "Astana", email: "orders@steppe.example" }
]

for (const shop of shops) {
  db.sellers.replaceOne({ _id: shop._id }, shop, { upsert: true })
}

const products = [
  {
    _id: "P203",
    name: "Blue gel pen",
    category: "Stationery",
    price: 500,
    stock: 40,
    seller: { id: "S103", name: "Alma Office" }
  },
  {
    _id: "P204",
    name: "Pencil case",
    category: "Stationery",
    price: 1500,
    stock: 0,
    seller: { id: "S103", name: "Alma Office" }
  },
  {
    _id: "P205",
    name: "A4 sketchbook",
    category: "Stationery",
    price: 2000,
    stock: 12,
    seller: { id: "S104", name: "Steppe Art" }
  },
  {
    _id: "P206",
    name: "Desk organizer",
    category: "Stationery",
    price: 2100,
    stock: 15,
    seller: { id: "S103", name: "Alma Office" }
  }
]

for (const product of products) {
  db.products.replaceOne({ _id: product._id }, product, { upsert: true })
}

print("All listings from Alma Office")
printjson(db.products.find(
  { "seller.id": "S103" },
  { name: 1, price: 1, stock: 1 }
).sort({ _id: 1 }).toArray())

print("Available products from 500 to 2000 KZT")
printjson(db.products.find(
  { price: { $gte: 500, $lte: 2000 }, stock: { $gt: 0 } },
  { name: 1, price: 1, "seller.name": 1 }
).sort({ price: 1, _id: 1 }).toArray())

print("Available listings from Alma Office up to 2000 KZT")
printjson(db.products.find(
  { "seller.id": "S103", price: { $lte: 2000 }, stock: { $gt: 0 } },
  { name: 1, price: 1, stock: 1 }
).sort({ price: 1, _id: 1 }).toArray())
