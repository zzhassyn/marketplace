// Q07, operations 7 and 11. Can seller S001 add two new listings and see them in inventory?
db = db.getSiblingDB("marketplace_midterm")
const shop = db.sellers.findOne({ _id: "S001" })
if (!shop) throw new Error("Seller is missing")
const seller = { id: shop._id, name: shop.name }

const listings = [
  { _id: "P9001", name: "Kraft gift tags", category: "Stationery", price: 950, stock: 25, seller },
  { _id: "P9002", name: "Pocket planner", category: "Stationery", price: 2350, stock: 10, seller }
]
const result = db.products.insertMany(listings)
for (const listing of db.products.find(
  { "seller.id": seller.id, _id: { $in: Object.values(result.insertedIds) } },
  { name: 1, stock: 1 }
).sort({ _id: 1 }).limit(2).toArray()) {
  print([listing._id, listing.name, "stock: " + listing.stock].join("  "))
}
