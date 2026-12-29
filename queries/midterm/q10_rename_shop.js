// Q10, operations 10 and 11. Can S001 rename its profile and all copies shown on listings?
const session = db.getMongo().startSession()
const shop = session.getDatabase("marketplace_midterm")
const id = "S001"
const name = "Arqa Paper Studio"

try {
  let listings
  session.withTransaction(() => {
    const seller = shop.sellers.updateOne({ _id: id }, { $set: { name } })
    if (seller.matchedCount !== 1) throw new Error("Seller is missing")
    listings = shop.products.updateMany(
      { "seller.id": id },
      { $set: { "seller.name": name } }
    )
  }, { writeConcern: { w: "majority" } })
  printjson({
    seller: shop.sellers.findOne({ _id: id }, { name: 1 }),
    matchedListings: listings.matchedCount,
    changedListings: listings.modifiedCount,
    staleCopies: shop.products.countDocuments({ "seller.id": id, "seller.name": { $ne: name } })
  })
} finally {
  session.endSession()
}
