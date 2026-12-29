const { MongoClient, Int32 } = require("mongodb")

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error("Set MONGODB_URI before starting the app")

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
  try {
    const db = client.db("marketplace_midterm")
    const product = await db.collection("products").findOne(
      { _id: "P001" },
      { projection: { name: 1, price: 1, stock: 1, "seller.name": 1 } }
    )
    if (!product) throw new Error("Load the demo data first")
    console.log("Product page (Q01)")
    console.log(product)

    const carts = db.collection("carts")
    const result = await carts.updateOne(
      { _id: "C001", "items.productId": "P001" },
      { $set: { "items.$.quantity": new Int32(4) } }
    )
    if (result.matchedCount !== 1) throw new Error("Cart line is missing")
    console.log("Cart quantity update (Q05)")
    console.log({ matched: result.matchedCount, modified: result.modifiedCount })
    console.dir(await carts.findOne({ _id: "C001" }), { depth: null })
  } finally {
    await client.close()
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
