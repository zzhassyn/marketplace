// Q02, operation 2. Which in-stock stationery or books fit the budget, excluding two shops?
db = db.getSiblingDB("marketplace_midterm")
const listings = db.products.find({
  $and: [
    { category: { $in: ["Stationery", "Books"] } },
    { stock: { $gt: 0 }, price: { $lte: 2500 } },
    { $nor: [{ "seller.id": "S023" }, { "seller.id": "S024" }] }
  ]
}, { name: 1, price: 1, "seller.name": 1 }).sort({ price: 1, _id: 1 }).limit(3).toArray()

for (const listing of listings) {
  print([listing._id, listing.name, listing.price + " KZT", listing.seller.name].join("  "))
}
