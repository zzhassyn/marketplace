db = db.getSiblingDB("marketplace_midterm")

const id = (prefix) => ({ bsonType: "string", pattern: "^" + prefix + "[0-9]{3,12}$" })
const text = (maxLength) => ({ bsonType: "string", minLength: 1, maxLength })
const integer = (minimum, maximum) => ({ bsonType: "int", minimum, maximum })
const email = { ...text(254), pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" }
const object = (properties) => ({
  bsonType: "object",
  required: Object.keys(properties),
  additionalProperties: false,
  properties
})
const lines = (properties) => ({
  bsonType: "array",
  minItems: 1,
  maxItems: 20,
  items: object(properties)
})

const distinctProducts = {
  $cond: [
    { $isArray: "$items" },
    { $eq: [{ $size: "$items" }, { $size: { $setUnion: ["$items.productId", []] } }] },
    false
  ]
}
const orderTotal = {
  $cond: [
    { $isArray: "$items" },
    { $eq: [
      "$total",
      { $sum: { $map: { input: "$items", as: "line", in: {
        $multiply: [
          { $convert: { input: "$$line.unitPrice", to: "long", onError: null } },
          { $convert: { input: "$$line.quantity", to: "long", onError: null } }
        ]
      } } } }
    ] },
    false
  ]
}

const schemas = {
  sellers: object({ _id: id("S"), name: text(80), city: text(60), email }),
  products: object({
    _id: id("P"),
    name: text(120),
    category: { enum: ["Stationery", "Books", "Electronics", "Home"] },
    price: integer(1, 1000000),
    stock: integer(0, 100000),
    seller: object({ id: id("S"), name: text(80) })
  }),
  customers: object({
    _id: id("C"),
    name: text(100),
    email: { ...email, pattern: "^[^\\s@A-Z]+@[^\\s@A-Z]+\\.[^\\s@A-Z]+$" },
    city: text(60)
  }),
  carts: object({
    _id: id("C"),
    items: lines({ productId: id("P"), quantity: integer(1, 10) })
  }),
  orders: object({
    _id: id("O"),
    customerId: id("C"),
    placedAt: { bsonType: "date" },
    status: { enum: ["paid", "shipped", "delivered", "cancelled"] },
    items: lines({
      productId: id("P"),
      sellerId: id("S"),
      name: text(120),
      unitPrice: integer(1, 1000000),
      quantity: integer(1, 10)
    }),
    total: integer(1, 200000000)
  })
}

const existing = db.getCollectionNames()
for (const [name, definition] of Object.entries(schemas)) {
  const rules = [{ $jsonSchema: definition }]
  if (name === "carts" || name === "orders") rules.push({ $expr: distinctProducts })
  if (name === "orders") rules.push({ $expr: orderTotal })
  const options = { validator: { $and: rules }, validationLevel: "strict", validationAction: "error" }
  const result = existing.includes(name)
    ? db.runCommand({ collMod: name, ...options })
    : db.createCollection(name, options)
  if (!result.ok) throw new Error(EJSON.stringify(result))
  print(name + " validator ready")
}
db.customers.createIndex({ email: 1 }, { unique: true })
db.products.createIndex({ category: 1, price: 1, _id: 1 }, {
  partialFilterExpression: { stock: { $gt: 0 } }
})
db.products.createIndex({ "seller.id": 1, _id: 1 })
db.orders.createIndex({ customerId: 1, placedAt: -1, _id: -1 })
db.orders.createIndex({ "items.sellerId": 1 })
