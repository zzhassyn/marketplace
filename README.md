# Multi-seller marketplace

Advanced Databases (NoSQL) · SE-2527

[Zhassyn Zhalynuly](https://github.com/zzhassyn), [Bakhtiyar Temirlan](https://github.com/bahtiartemirlan3-alt) and [Temur Dias](https://github.com/WestikpoloDs)

A buyer can pay for items from several shops in one order. The cart points to current listings. The receipt keeps the price paid for each item.

## Model

- [Entity relationships](docs/a3/ERD.png) ([draw.io](docs/a3/ERD.drawio))
- [MongoDB collections](docs/a3/CRD.png) ([draw.io](docs/a3/CRD.drawio))
- [One sample per collection](data/samples)

## Midterm

The Midterm uses a separate database called `marketplace_midterm`. It keeps the five collections from Assignment 3 and adds validators, generated records and a Node.js driver demo. [Report](docs/midterm/Midterm_Zhalynuly_Bakhtiyar_Temur_SE-2527.pdf) · [Defense slides](docs/midterm/Midterm_Defense_SE-2527.pptx) · [Final collection diagram](docs/midterm/CRD.png)

### Tools

Use MongoDB Community Server 8.x or newer, MongoDB Shell 2.x, MongoDB Database Tools 100.x with `mongoimport`, and Node.js 24 LTS with npm. The steps below were tested with MongoDB 9.0.9, mongosh 2.14.3, mongoimport 100.20.1, Node.js 24.14.1, npm 11.11.0 and the Node driver 6.21.0. Put `mongod`, `mongosh`, and `mongoimport` on PATH. On Windows the Database Tools typically install under `C:\Program Files\MongoDB\Tools\100\bin`.

### 1. Start MongoDB

Run the commands from the repository root in PowerShell. Open two terminals. In the first, start a local replica set on a dedicated port and leave it running. Checkout and seller rename use transactions.

```powershell
New-Item -ItemType Directory -Force .midterm-db
mongod --dbpath .midterm-db --port 27028 --bind_ip 127.0.0.1 --replSet marketplace-rs
```

In the second terminal, initialize the replica set once, then check for a primary. The example URI refers to the local server above. For your own connection, set `MONGODB_URI` in your shell. The application reads that variable.

```powershell
mongosh "mongodb://127.0.0.1:27028/?directConnection=true" --quiet --eval "rs.initiate({_id:'marketplace-rs',members:[{_id:0,host:'127.0.0.1:27028'}]})"
$env:MONGODB_URI = 'mongodb://127.0.0.1:27028/?replicaSet=marketplace-rs'
mongosh $env:MONGODB_URI --quiet --eval 'print(db.hello().isWritablePrimary)'
npm.cmd ci
```

Continue when the primary check prints `true`. The other commands are also usable from a different shell with its equivalent environment variable syntax.

### 2. Create, generate and load

Run these commands on an empty `marketplace_midterm` database. The generator uses a fixed seed and writes five JSON files to `data/generated/`. Four collections use `insertMany`. Orders use `mongoimport` with MongoDB Extended JSON dates.

```powershell
mongosh $env:MONGODB_URI --quiet --file schema/create_collections.js
node data/generate.js
mongosh $env:MONGODB_URI --quiet --file data/load.js
mongoimport --uri $env:MONGODB_URI --db marketplace_midterm --collection orders --file data/generated/orders.json --jsonArray --stopOnError
mongosh $env:MONGODB_URI --quiet --file data/verify.js
mongosh $env:MONGODB_URI --quiet --file schema/rejected_insert.js
```

Expected seed counts are 24 sellers, 360 products, 180 customers, 60 carts and 720 orders. The verifier should report zero missing references, zero stale seller names and zero mismatched sellers on order lines. The rejected insert should print MongoDB error 121 and the quantity value 11.

### 3. Run the ten queries and the driver

Run the queries in numeric order to reproduce the report results. Q04 creates a demo order and consumes buyer C002’s cart. Q05 sets a different buyer’s notebook quantity. Q07 inserts two new listings once per rebuild. Q10 renames one shop and its listing copies.

```powershell
Get-ChildItem queries/midterm -Filter 'q*.js' | Sort-Object Name | ForEach-Object {
  mongosh $env:MONGODB_URI --quiet --file $_.FullName
  if ($LASTEXITCODE -ne 0) { throw "Query failed: $($_.Name)" }
}
node app/marketplace.js
mongosh $env:MONGODB_URI --quiet --file data/verify.js
```

The driver reads a product (Q01) and sets buyer C001’s notebook quantity to four (Q05). No GUI or web server is needed for the demo. All records are synthetic. Checkout records a purchase at current prices and uses a fixed request ID for this demonstration. It does not contact a payment provider.

### Rebuild for defense

To replay the seed and write queries, first reset the dedicated local demo database. This command deletes everything in `marketplace_midterm` on the local replica set above. Run it only for the disposable Midterm copy, then repeat steps 2 and 3.

```powershell
mongosh "mongodb://127.0.0.1:27028/?replicaSet=marketplace-rs" --quiet --eval "db.getSiblingDB('marketplace_midterm').dropDatabase()"
```

For the live defense, show Q01 and Q05 on freshly seeded data. Q01 returns the notebook with the shop name in one read. Q05 changes the notebook quantity to three without changing the second cart line.

## Assignment 3 examples

Start a local MongoDB server on port 27017. From the repository root, run these commands with MongoDB Shell installed.

```sh
mongosh --quiet --file demo.js
mongosh --quiet --file queries/products.js
mongosh --quiet --file queries/cart.js
```

`demo.js` loads the base samples into `marketplace_a3_demo`, resets the original cart quantity, and adds a second shop, a pen, and a mixed order (`O402`). The additional scripts load extra demo records by ID and run team queries:

- [`demo.js`](demo.js): checks product `P201` (1,800 KZT at Arqa Stationery), lists available stationery by price, and reads recent orders (`O402` at 2,700 KZT while earlier `O401` keeps 3,200 KZT for two notebooks at 1,600 KZT each).
- [`queries/products.js`](queries/products.js): adds shops `S103`–`S104` and products `P203`–`P206`, lists all Alma Office listings (`P203`, `P204`, `P206`), filters available products in the 500–2,000 KZT range (`P203`, `P201`, `P205`), and filters available Alma Office items up to 2,000 KZT (`P203`).
- [`queries/cart.js`](queries/cart.js): validates and updates the `P201` cart quantity to `3` (live total 5,400 KZT), adds sample orders `O403`–`O404`, and displays the buyer's recent order history.
