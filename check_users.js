const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])
const mongoose = require('mongoose')

async function run() {
    await mongoose.connect("mongodb+srv://basil:basil@cluster0.fc79muk.mongodb.net/?appName=Cluster0/db_district")
    const db = mongoose.connection.db
    console.log("=== Collections ===")
    const collections = await db.listCollections().toArray();
    console.log(collections.map(c => c.name));
    
    console.log("=== Delivery Boys ===")
    const deliveryboys = await db.collection('deliveryboys').find({}).toArray()
    console.log(deliveryboys)

    console.log("=== Godowns ===")
    const godowns = await db.collection('godowns').find({}).toArray()
    console.log(godowns)

    console.log("=== Sellers ===")
    const sellers = await db.collection('sellers').find({}).toArray()
    console.log(sellers)

    await mongoose.disconnect()
}

run().catch(console.error)
