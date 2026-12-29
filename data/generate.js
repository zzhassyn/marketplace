const { mkdirSync, writeFileSync } = require("node:fs")
const { join } = require("node:path")

let seed = 2527
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}

const range = (count) => Array.from({ length: count }, (_, i) => i + 1)
const id = (prefix, number) => prefix + String(number).padStart(3, "0")
const pick = (values) => values[Math.floor(random() * values.length)]
const cities = ["Astana", "Almaty", "Karaganda", "Shymkent", "Pavlodar", "Aktobe"]
const shops = ["Arqa", "Saryarka", "Alma", "Steppe", "Esil", "Nomad", "Tulpar", "Qanat"]
const styles = ["Classic", "Studio", "Everyday"]
const catalog = [
  ["Stationery", ["A5 dotted notebook", "Gel pen set", "Pencil case", "Desk organizer", "Sketchbook"], 450],
  ["Books", ["Travel guide", "Recipe book", "Short stories", "Field guide", "Puzzle book"], 1800],
  ["Electronics", ["USB-C cable", "Phone stand", "USB hub", "LED lamp", "Wireless mouse"], 2400],
  ["Home", ["Tea mug", "Storage basket", "Table runner", "Towel set", "Glass jar"], 1300]
]

const sellers = range(24).map((n) => ({
  _id: id("S", n),
  name: shops[(n - 1) % shops.length] + " " + styles[Math.floor((n - 1) / shops.length)],
  city: cities[(n - 1) % cities.length],
  email: "seller" + n + "@example.test"
}))
const products = range(360).map((n) => {
  const shop = sellers[Math.floor((n - 1) / 15)]
  const [category, names, base] = catalog[(n - 1) % catalog.length]
  return {
    _id: id("P", n),
    name: names[Math.floor((n - 1) / 4) % names.length] + " " + styles[(n - 1) % styles.length],
    category,
    price: base + 50 * Math.floor(random() * 140),
    stock: random() < 0.1 ? 0 : 12 + Math.floor(random() * 90),
    seller: { id: shop._id, name: shop.name }
  }
})

Object.assign(products[0], { name: "A5 dotted notebook", price: 1800, stock: 60 })
Object.assign(products[1], { name: "Travel guide", price: 3200, stock: 30 })
Object.assign(products[15], { name: "Tea mug", price: 2400, stock: 50 })

const customers = range(180).map((n) => ({
  _id: id("C", n),
  name: "Demo Buyer " + String(n).padStart(3, "0"),
  email: "buyer" + n + "@example.test",
  city: pick(cities)
}))

function productLines(count, pool) {
  const picked = new Map()
  while (picked.size < count) {
    const product = pool[Math.floor(random() ** 3 * pool.length)]
    picked.set(product._id, { productId: product._id, quantity: 1 + Math.floor(random() * 3) })
  }
  return [...picked.values()]
}

const available = products.filter((product) => product.stock > 0)
const carts = range(60).map((n) => ({
  _id: id("C", n),
  items: productLines(1 + Math.floor(random() * 4), available)
}))
carts[0].items = [{ productId: "P001", quantity: 1 }, { productId: "P002", quantity: 1 }]
carts[1].items = [{ productId: "P001", quantity: 2 }, { productId: "P016", quantity: 1 }]

const byId = new Map(products.map((product) => [product._id, product]))
const orders = range(720).map((n) => {
  const items = productLines(1 + Math.floor(random() * 4), products).map((line) => {
    const product = byId.get(line.productId)
    return {
      ...line,
      sellerId: product.seller.id,
      name: product.name,
      unitPrice: product.price - (random() < 0.2 ? 100 : 0)
    }
  })
  const month = Math.floor((n - 1) / 120)
  const placedAt = new Date(Date.UTC(2026, month, 1 + Math.floor(random() * 28), 8 + n % 12))
  const status = pick(["delivered", "delivered", "delivered", "delivered", "shipped", "paid", "cancelled"])
  return {
    _id: id("O", n),
    customerId: n % 20 === 0 ? "C001" : id("C", 1 + Math.floor(random() * customers.length)),
    placedAt: { $date: placedAt.toISOString() },
    status,
    items,
    total: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  }
})

const output = join(__dirname, "generated")
mkdirSync(output, { recursive: true })
for (const [name, records] of Object.entries({ sellers, products, customers, carts, orders })) {
  writeFileSync(join(output, name + ".json"), JSON.stringify(records, null, 2) + "\n")
  console.log(name, records.length)
}
