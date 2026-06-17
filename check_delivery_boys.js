const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])
const mongoose = require('mongoose')

async function run() {
    await mongoose.connect("mongodb+srv://basil:basil@cluster0.fc79muk.mongodb.net/?appName=Cluster0/db_district")
    const db = mongoose.connection.db
    const records = await db.collection('admins').find({}).toArray()
    console.log("=== All Admins ===")
    console.log(records)
    await mongoose.disconnect()
}

run().catch(console.error)
