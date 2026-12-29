db = db.getSiblingDB("marketplace_midterm")
const invalid = { _id: "C9999", items: [{ productId: "P001", quantity: 11 }] }
const result = db.runCommand({ insert: "carts", documents: [invalid] })
const error = result.writeErrors?.[0]
if (error?.code !== 121) throw new Error("Expected a validation error")
print("MongoDB error " + error.code + ": " + error.errmsg)
function findMaximum(node) {
  if (!node || typeof node !== "object") return
  if (node.operatorName === "maximum") return node
  for (const child of Object.values(node)) {
    const rule = findMaximum(child)
    if (rule) return rule
  }
}

const maximum = findMaximum(error.errInfo.details)
if (!maximum || maximum.consideredValue !== 11) throw new Error("Expected the quantity limit to fail")
printjson(maximum)
