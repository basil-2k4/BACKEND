const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])

const express = require('express')
const bodyparser = require('body-parser')
const mongoose = require('mongoose')
const cors = require('cors')
const app = express()
app.use(bodyparser.json({ limit: '20mb' }))
app.use(cors())
app.listen(5000, () => {
    mongoose.connect("mongodb+srv://basil:basil@cluster0.fc79muk.mongodb.net/?appName=Cluster0/db_district").then(() => {
        console.log("Database Connected Successfully");

    }).catch((err) => {
        console.log(err);

    })
    console.log('Server is running');

})
const district = mongoose.Schema({
    district: {
        type: String,
        required: true
    }
})
const District = mongoose.model("District", district)

const adminSchema = mongoose.Schema({
    admin_name: {
        type: String,
        required: [true, "Admin name is required"],
        trim: true
    },
    admin_email: {
        type: String,
        required: [true, "Admin email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"]
    },
    admin_password: {
        type: String,
        required: [true, "Admin password is required"],
        minlength: [6, "Password must contain at least 6 characters"]
    },
    role: {
        type: String,
        enum: ["admin"],
        default: "admin"
    }
}, { timestamps: true })

const Admin = mongoose.model("Admin", adminSchema)

const adminResponse = (admin) => {
    const data = admin.toObject()
    delete data.admin_password
    return data
}

const adminError = (res, err) => {
    console.log(err)
    if (err.code === 11000) {
        return res.status(409).json({ message: "An admin with this email already exists" })
    }
    if (err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({ message: err.message })
    }
    return res.status(500).json({ message: "Internal server error" })
}

app.post("/admin", async (req, res) => {
    try {
        const admin = await Admin.create({
            admin_name: req.body.admin_name,
            admin_email: req.body.admin_email,
            admin_password: req.body.admin_password,
            role: "admin"
        })
        res.status(201).json({ message: "Admin registered successfully", admin: adminResponse(admin) })
    } catch (err) {
        adminError(res, err)
    }
})

app.get("/admin", async (req, res) => {
    try {
        const admins = await Admin.find().select("-admin_password").sort({ createdAt: -1 })
        res.json(admins)
    } catch (err) {
        adminError(res, err)
    }
})

app.get("/admin/:id", async (req, res) => {
    try {
        const admin = await Admin.findById(req.params.id).select("-admin_password")
        if (!admin) return res.status(404).json({ message: "Admin not found" })
        res.json(admin)
    } catch (err) {
        adminError(res, err)
    }
})

app.put("/admin/:id", async (req, res) => {
    try {
        const admin = await Admin.findByIdAndUpdate(req.params.id, {
            admin_name: req.body.admin_name,
            admin_email: req.body.admin_email,
            admin_password: req.body.admin_password,
            role: "admin"
        }, { new: true, runValidators: true })
        if (!admin) return res.status(404).json({ message: "Admin not found" })
        res.json({ message: "Admin replaced successfully", admin: adminResponse(admin) })
    } catch (err) {
        adminError(res, err)
    }
})

app.patch("/admin/:id", async (req, res) => {
    try {
        const updates = {}
        const allowedFields = ["admin_name", "admin_email", "admin_password"]
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined && req.body[field] !== "") updates[field] = req.body[field]
        })
        updates.role = "admin"

        const admin = await Admin.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        )
        if (!admin) return res.status(404).json({ message: "Admin not found" })
        res.json({ message: "Admin updated successfully", admin: adminResponse(admin) })
    } catch (err) {
        adminError(res, err)
    }
})

app.delete("/admin/:id", async (req, res) => {
    try {
        const admin = await Admin.findByIdAndDelete(req.params.id)
        if (!admin) return res.status(404).json({ message: "Admin not found" })
        res.json({ message: "Admin deleted successfully" })
    } catch (err) {
        adminError(res, err)
    }
})


app.post("/district", async (req, res) => {
    console.log(req.body);
    try {
        const districtdetails = new District(req.body)
        await districtdetails.save()
        res.send("Successful")
    } catch (err) {
        console.log(err);
        res.status(500)
    }
})
app.get("/district", async (req, res) => {
    console.log(req.body);
    try {
        const districtdetails = await District.find()
        res.send(districtdetails)
    } catch (err) {
        console.log(err);
        res.status(500)
    }
})

app.delete('/district/:id', async (req, res) => {
    try {
        const employee = await District.findByIdAndDelete(req.params.id)
        res.send("Deleted Successfully")
    } catch (err) {
        console.log(err);
        res.status(500).json()
    }
})
app.post("/district", async (req, res) => {
    console.log(req.body);
    try {
        const districtdetails = new District(req.body)
        await districtdetails.save()
        res.send("Successful")
    } catch (err) {
        console.log(err);
        res.status(500)
    }
})
app.get("/district/:id", async (req, res) => {
    console.log(req.body);
    try {
        const districtdetails = await District.findById(req.params.id)
        res.send(districtdetails)
    } catch (err) {
        console.log(err);
        res.status(500)
    }
})
app.put('/district/:id', async (req, res) => {
    try {
        const employee = await District.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' })
        res.send(employee)
    } catch (err) {
        console.log(err);
        res.status(500).json()
    }
})
const categorySchema = mongoose.Schema({
    category_name: {
        type: String,
        required: true,
        trim: true
    }
})
const Category = mongoose.model("Category", categorySchema)

const placeSchema = mongoose.Schema({
    place_name: {
        type: String,
        required: true,
        trim: true
    },
    district_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "District",
        required: true
    }
})
const Place = mongoose.model("Place", placeSchema)

const subCategorySchema = mongoose.Schema({
    SubCategory_name: {
        type: String,
        required: true,
        trim: true
    },
    category_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    }
})
const SubCategory = mongoose.model("SubCategory", subCategorySchema)

const sendCrudError = (res, err) => {
    console.log(err)
    const status = err.name === "ValidationError" || err.name === "CastError" ? 400 : 500
    res.status(status).json({ message: err.message || "Internal server error" })
}

app.post("/category", async (req, res) => {
    try {
        const category = await Category.create({ category_name: req.body.category_name })
        res.status(201).json(category)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.get("/category", async (req, res) => {
    try {
        res.json(await Category.find().sort({ category_name: 1 }))
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.get("/category/:id", async (req, res) => {
    try {
        const category = await Category.findById(req.params.id)
        if (!category) return res.status(404).json({ message: "Category not found" })
        res.json(category)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.put("/category/:id", async (req, res) => {
    try {
        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { category_name: req.body.category_name },
            { new: true, runValidators: true }
        )
        if (!category) return res.status(404).json({ message: "Category not found" })
        res.json(category)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.delete("/category/:id", async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id)
        if (!category) return res.status(404).json({ message: "Category not found" })
        await SubCategory.deleteMany({ category_id: req.params.id })
        res.json({ message: "Category deleted successfully" })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.post("/place", async (req, res) => {
    try {
        const place = await Place.create({
            place_name: req.body.place_name,
            district_id: req.body.district_id
        })
        res.status(201).json(await place.populate("district_id"))
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.get("/place", async (req, res) => {
    try {
        res.json(await Place.find().populate("district_id").sort({ place_name: 1 }))
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.get("/place/:id", async (req, res) => {
    try {
        const place = await Place.findById(req.params.id).populate("district_id")
        if (!place) return res.status(404).json({ message: "Place not found" })
        res.json(place)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.put("/place/:id", async (req, res) => {
    try {
        const place = await Place.findByIdAndUpdate(
            req.params.id,
            { place_name: req.body.place_name, district_id: req.body.district_id },
            { new: true, runValidators: true }
        ).populate("district_id")
        if (!place) return res.status(404).json({ message: "Place not found" })
        res.json(place)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.delete("/place/:id", async (req, res) => {
    try {
        const place = await Place.findByIdAndDelete(req.params.id)
        if (!place) return res.status(404).json({ message: "Place not found" })
        res.json({ message: "Place deleted successfully" })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.post("/subcategory", async (req, res) => {
    try {
        const subCategory = await SubCategory.create({
            SubCategory_name: req.body.SubCategory_name,
            category_id: req.body.category_id
        })
        res.status(201).json(await subCategory.populate("category_id"))
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.get("/subcategory", async (req, res) => {
    try {
        res.json(await SubCategory.find().populate("category_id").sort({ SubCategory_name: 1 }))
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.get("/subcategory/:id", async (req, res) => {
    try {
        const subCategory = await SubCategory.findById(req.params.id).populate("category_id")
        if (!subCategory) return res.status(404).json({ message: "Subcategory not found" })
        res.json(subCategory)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.put("/subcategory/:id", async (req, res) => {
    try {
        const subCategory = await SubCategory.findByIdAndUpdate(
            req.params.id,
            { SubCategory_name: req.body.SubCategory_name, category_id: req.body.category_id },
            { new: true, runValidators: true }
        ).populate("category_id")
        if (!subCategory) return res.status(404).json({ message: "Subcategory not found" })
        res.json(subCategory)
    } catch (err) {
        sendCrudError(res, err)
    }
})
app.delete("/subcategory/:id", async (req, res) => {
    try {
        const subCategory = await SubCategory.findByIdAndDelete(req.params.id)
        if (!subCategory) return res.status(404).json({ message: "Subcategory not found" })
        res.json({ message: "Subcategory deleted successfully" })
    } catch (err) {
        sendCrudError(res, err)
    }
})

const sellerSchema = mongoose.Schema({
    seller_name: { type: String, required: true, trim: true },
    seller_email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    seller_password: { type: String, required: true, minlength: 6 },
    seller_contact: { type: String, required: true, trim: true },
    seller_address: { type: String, required: true, trim: true },
    seller_logo: { type: String, default: "" },
    seller_license: { type: String, required: true, trim: true },
    seller_status: { type: String, enum: ["Pending", "Approved", "Rejected", "Blocked"], default: "Pending" },
    place_id: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
    role: { type: String, enum: ["Seller"], default: "Seller" }
}, { timestamps: true })

const userRegisterSchema = mongoose.Schema({
    user_name: { type: String, required: true, trim: true },
    user_email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    user_contact: { type: String, required: true, trim: true },
    user_password: { type: String, required: true, minlength: 6 },
    user_status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Approved" },
    role: { type: String, enum: ["user"], default: "user" }
}, { timestamps: true })

const UserRegister = mongoose.model("UserRegister", userRegisterSchema)

const userSchema = mongoose.Schema({
    address: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    landmark: { type: String, required: true, trim: true },
    placeid: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "UserRegister", required: true }
}, { timestamps: true })

const productSchema = mongoose.Schema({
    product_name: { type: String, required: true, trim: true },
    product_photo: { type: String, default: "" },
    product_price: { type: Number, required: true, min: 0 },
    product_details: { type: String, required: true, trim: true },
    SubCategory_id: { type: mongoose.Schema.Types.ObjectId, ref: "SubCategory", required: true },
    Seller_id: { type: mongoose.Schema.Types.ObjectId, ref: "Seller", required: true }
}, { timestamps: true })

const stockSchema = mongoose.Schema({
    stock_quantity: { type: Number, required: true, min: 0, default: 0 },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, unique: true }
}, { timestamps: true })

const gallerySchema = mongoose.Schema({
    gallery_file: { type: String, required: true },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true }
}, { timestamps: true })

const bookingSchema = mongoose.Schema({
    booking_date: { type: Date, default: Date.now },
    booking_status: {
        type: String,
        enum: ["Placed", "Confirmed", "Packed", "Shipped", "Reached Godown", "Out for delivery", "Delivered", "Cancelled"],
        default: "Placed"
    },
    booking_amount: { type: Number, required: true, min: 0 },
    payment_method: { type: String, enum: ["Cash on Delivery", "Card", "UPI"], default: "Cash on Delivery" },
    payment_status: { type: String, enum: ["Pending", "Paid", "Failed", "Refunded"], default: "Pending" },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "UserRegister", required: true },
    deliveryboy_id: { type: mongoose.Schema.Types.ObjectId, ref: "DeliveryBoy", default: null },
    godown_id: { type: mongoose.Schema.Types.ObjectId, ref: "Godown", default: null },
    assigned_at: { type: Date, default: null },
    shipped_at: { type: Date, default: null },
    reached_godown_at: { type: Date, default: null },
    out_for_delivery_at: { type: Date, default: null },
    delivered_at: { type: Date, default: null }
}, { timestamps: true })

const deliveryBoySchema = mongoose.Schema({
    delivery_boy_name: { type: String, required: true, trim: true },
    delivery_boy_email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    delivery_boy_password: { type: String, required: true, minlength: 6 },
    delivery_boy_address: { type: String, required: true, trim: true },
    delivery_boy_contact: { type: String, required: true, trim: true },
    delivery_boy_photo: { type: String, default: "" },
    delivery_boy_proof: { type: String, required: true },
    place_id: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
    role: { type: String, enum: ["delivery boy"], default: "delivery boy" },
    status: { type: String, enum: ["Available", "Assigned", "Inactive"], default: "Available" },
    approval_status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
}, { timestamps: true })

const godownSchema = mongoose.Schema({
    godown_email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    godown_password: { type: String, required: true, minlength: 6 },
    godown_locality: { type: String, required: true, trim: true },
    sq_feet: { type: Number, required: true },
    license_proof: { type: String, required: true },
    photo: { type: String, required: true },
    contact_no: { type: String, required: true, trim: true },
    district_id: { type: mongoose.Schema.Types.ObjectId, ref: "District", required: true },
    place_id: { type: mongoose.Schema.Types.ObjectId, ref: "Place", required: true },
    godown_type: { type: String, enum: ["Main", "Sub"], required: true },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    role: { type: String, enum: ["godown"], default: "godown" }
}, { timestamps: true })

const Godown = mongoose.model("Godown", godownSchema)

const cartSchema = mongoose.Schema({
    cart_quantity: { type: Number, required: true, min: 1, default: 1 },
    cart_status: { type: String, enum: ["Cart", "Purchased", "Cancelled"], default: "Cart" },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    booking_id: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
    deliveryboy_id: { type: mongoose.Schema.Types.ObjectId, ref: "DeliveryBoy", default: null },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "UserRegister", required: true }
}, { timestamps: true })

const complaintSchema = mongoose.Schema({
    complaint_content: { type: String, required: true, trim: true },
    complaint_date: { type: Date, default: Date.now },
    complaint_reply: { type: String, default: "" },
    complaint_status: { type: String, enum: ["Pending", "Replied", "Closed"], default: "Pending" },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "UserRegister", required: true },
    seller_id: { type: mongoose.Schema.Types.ObjectId, ref: "Seller", default: null }
}, { timestamps: true })

const ratingSchema = mongoose.Schema({
    rating_content: { type: String, default: "", trim: true },
    date_and_time: { type: Date, default: Date.now },
    rating_value: { type: Number, required: true, min: 1, max: 5 },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "UserRegister", required: true },
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true }
}, { timestamps: true })

const wishlistSchema = mongoose.Schema({
    product_id: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "UserRegister", required: true }
}, { timestamps: true })
wishlistSchema.index({ product_id: 1, user_id: 1 }, { unique: true })

const feedbackSchema = mongoose.Schema({
    feedback_content: { type: String, required: true, trim: true }
}, { timestamps: true })

const Seller = mongoose.model("Seller", sellerSchema)
const User = mongoose.model("User", userSchema)
const Product = mongoose.model("Product", productSchema)
const Stock = mongoose.model("Stock", stockSchema)
const Gallery = mongoose.model("Gallery", gallerySchema)
const Booking = mongoose.model("Booking", bookingSchema)
const DeliveryBoy = mongoose.model("DeliveryBoy", deliveryBoySchema)
const Cart = mongoose.model("Cart", cartSchema)
const Complaint = mongoose.model("Complaint", complaintSchema)
const Rating = mongoose.model("Rating", ratingSchema)
const Wishlist = mongoose.model("Wishlist", wishlistSchema)
const Feedback = mongoose.model("Feedback", feedbackSchema)

const modelConfig = {
    seller: { model: Seller, populate: "place_id", hidden: "-seller_password" },
    user: { model: UserRegister, hidden: "-user_password" },
    product: { model: Product, populate: ["SubCategory_id", "Seller_id"] },
    stock: { model: Stock, populate: "product_id" },
    gallery: { model: Gallery, populate: "product_id" },
    booking: { model: Booking, populate: ["user_id", "deliveryboy_id", "godown_id"] },
    deliveryboy: { model: DeliveryBoy, populate: "place_id", hidden: "-delivery_boy_password" },
    cart: { model: Cart, populate: [{ path: "product_id", populate: { path: "Seller_id", populate: { path: "place_id" } } }, { path: "booking_id", populate: ["deliveryboy_id", "godown_id"] }, "deliveryboy_id", "user_id"] },
    complaint: { model: Complaint, populate: ["user_id", "seller_id"] },
    rating: { model: Rating, populate: ["user_id", "product_id"] },
    wishlist: { model: Wishlist, populate: ["product_id", "user_id"] },
    feedback: { model: Feedback },
    godown: { model: Godown, populate: ["district_id", "place_id"], hidden: "-godown_password" }
}

const populateQuery = (query, populate) => {
    if (!populate) return query
    const fields = Array.isArray(populate) ? populate : [populate]
    fields.forEach((field) => query.populate(field))
    return query
}

app.post("/complaint", async (req, res) => {
    try {
        const record = await Complaint.create({
            complaint_content: req.body.complaint_content,
            user_id: req.body.user_id,
            seller_id: req.body.seller_id || null
        })
        await record.populate(["user_id", "seller_id"])
        res.status(201).json(record)
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.post("/deliveryboy", async (req, res) => {
    try {
        const record = await DeliveryBoy.create({
            delivery_boy_name: req.body.delivery_boy_name,
            delivery_boy_email: req.body.delivery_boy_email,
            delivery_boy_password: req.body.delivery_boy_password,
            delivery_boy_address: req.body.delivery_boy_address,
            delivery_boy_contact: req.body.delivery_boy_contact,
            delivery_boy_photo: req.body.delivery_boy_photo || "",
            delivery_boy_proof: req.body.delivery_boy_proof,
            place_id: req.body.place_id,
            role: "delivery boy",
            status: req.body.status || "Available",
            approval_status: req.body.approval_status || "Pending"
        })
        await record.populate("place_id")
        const data = record.toObject()
        delete data.delivery_boy_password
        res.status(201).json(data)
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.post("/user", async (req, res) => {
    try {
        const userReg = await UserRegister.create({
            user_name: req.body.user_name,
            user_email: req.body.user_email,
            user_contact: req.body.user_contact,
            user_password: req.body.user_password,
            user_status: req.body.user_status || "Approved",
            role: "user"
        })
        const userDetails = await User.create({
            address: req.body.address,
            pincode: req.body.pincode,
            landmark: req.body.landmark,
            placeid: req.body.placeid || req.body.place_id,
            user_id: userReg._id
        })
        const populated = await User.findById(userDetails._id).populate("placeid")
        const data = {
            ...userReg.toObject(),
            ...populated.toObject(),
            account_type: "user",
            _id: userReg._id,
            id: userReg._id
        }
        delete data.user_password
        res.status(201).json(data)
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.get("/user", async (req, res) => {
    try {
        const registers = await UserRegister.find()
        const details = await User.find().populate({ path: "placeid", populate: { path: "district_id" } })
        
        const formatted = registers.map(ur => {
            const ud = details.find(d => d.user_id && d.user_id.toString() === ur._id.toString())
            return {
                ...ur.toObject(),
                address: ud ? ud.address : "N/A",
                pincode: ud ? ud.pincode : "N/A",
                landmark: ud ? ud.landmark : "N/A",
                placeid: ud ? ud.placeid : null,
                _id: ur._id,
                id: ur._id
            }
        })
        res.json(formatted)
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.get("/user/:id", async (req, res) => {
    try {
        const ud = await User.findOne({ user_id: req.params.id }).populate("user_id").populate({ path: "placeid", populate: { path: "district_id" } })
        if (!ud) {
            const ur = await UserRegister.findById(req.params.id).select("-user_password")
            if (!ur) return res.status(404).json({ message: "User not found" })
            return res.json({ ...ur.toObject(), account_type: "user", id: ur._id })
        }
        res.json({
            ...ud.user_id.toObject(),
            address: ud.address,
            pincode: ud.pincode,
            landmark: ud.landmark,
            placeid: ud.placeid,
            _id: ud.user_id._id,
            id: ud.user_id._id,
            account_type: "user"
        })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.put("/user/:id", async (req, res) => {
    try {
        const ur = await UserRegister.findByIdAndUpdate(req.params.id, {
            user_name: req.body.user_name,
            user_contact: req.body.user_contact
        }, { new: true, runValidators: true }).select("-user_password")
        const ud = await User.findOneAndUpdate(
            { user_id: req.params.id },
            {
                address: req.body.address,
                pincode: req.body.pincode,
                landmark: req.body.landmark,
                placeid: req.body.placeid || req.body.place_id
            },
            { new: true, upsert: true, runValidators: true }
        ).populate("placeid")
        res.json({
            ...ur.toObject(),
            ...ud.toObject(),
            _id: ur._id,
            id: ur._id,
            account_type: "user"
        })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.delete("/user/:id", async (req, res) => {
    try {
        await UserRegister.findByIdAndDelete(req.params.id)
        await User.findOneAndDelete({ user_id: req.params.id })
        res.json({ message: "User deleted successfully" })
    } catch (err) {
        sendCrudError(res, err)
    }
})

Object.entries(modelConfig).forEach(([route, config]) => {
    app.post(`/${route}`, async (req, res) => {
        try {
            const record = await config.model.create(req.body)
            if (config.populate) await record.populate(config.populate)
            const data = record.toObject()
            if (route === "user") delete data.user_password
            if (route === "deliveryboy") delete data.delivery_boy_password
            if (route === "seller") delete data.seller_password
            if (route === "godown") delete data.godown_password
            res.status(201).json(data)
        } catch (err) {
            sendCrudError(res, err)
        }
    })

    app.get(`/${route}`, async (req, res) => {
        try {
            const filter = {}
            Object.keys(req.query).forEach((key) => {
                if (req.query[key] !== "") filter[key] = req.query[key]
            })
            let query = config.model.find(filter).sort({ createdAt: -1 })
            query = populateQuery(query, config.populate)
            if (config.hidden) query.select(config.hidden)
            res.json(await query)
        } catch (err) {
            sendCrudError(res, err)
        }
    })

    app.get(`/${route}/:id`, async (req, res) => {
        try {
            let query = config.model.findById(req.params.id)
            query = populateQuery(query, config.populate)
            if (config.hidden) query.select(config.hidden)
            const record = await query
            if (!record) return res.status(404).json({ message: `${route} not found` })
            res.json(record)
        } catch (err) {
            sendCrudError(res, err)
        }
    })

    app.put(`/${route}/:id`, async (req, res) => {
        try {
            let query = config.model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
            query = populateQuery(query, config.populate)
            const record = await query
            if (!record) return res.status(404).json({ message: `${route} not found` })
            const data = record.toObject()
            delete data.user_password
            delete data.delivery_boy_password
            delete data.seller_password
            res.json(data)
        } catch (err) {
            sendCrudError(res, err)
        }
    })

    app.delete(`/${route}/:id`, async (req, res) => {
        try {
            const record = await config.model.findByIdAndDelete(req.params.id)
            if (!record) return res.status(404).json({ message: `${route} not found` })
            res.json({ message: `${route} deleted successfully` })
        } catch (err) {
            sendCrudError(res, err)
        }
    })
})

app.get("/store/products", async (req, res) => {
    try {
        const products = await Product.find()
            .populate({ path: "SubCategory_id", populate: { path: "category_id" } })
            .populate("Seller_id")
            .sort({ createdAt: -1 })
        const productIds = products.map((product) => product._id)
        const [stocks, ratings] = await Promise.all([
            Stock.find({ product_id: { $in: productIds } }),
            Rating.find({ product_id: { $in: productIds } })
        ])
        res.json(products.map((product) => {
            const productRatings = ratings.filter((rating) => rating.product_id.equals(product._id))
            return {
                ...product.toObject(),
                stock_quantity: stocks.find((stock) => stock.product_id.equals(product._id))?.stock_quantity || 0,
                rating: productRatings.length
                    ? productRatings.reduce((total, rating) => total + rating.rating_value, 0) / productRatings.length
                    : 0,
                rating_count: productRatings.length
            }
        }))
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.post("/checkout", async (req, res) => {
    try {
        const cartItems = await Cart.find({
            _id: { $in: req.body.cart_ids },
            user_id: req.body.user_id,
            cart_status: "Cart"
        }).populate("product_id")
        if (!cartItems.length) return res.status(400).json({ message: "Your cart has no available items to purchase." })

        for (const item of cartItems) {
            const stock = await Stock.findOne({ product_id: item.product_id._id })
            if (!stock || stock.stock_quantity < item.cart_quantity) {
                return res.status(400).json({ message: `${item.product_id.product_name} does not have enough stock.` })
            }
        }

        const amount = cartItems.reduce((total, item) => total + item.product_id.product_price * item.cart_quantity, 0)
        const paymentMethod = req.body.payment_method || "Cash on Delivery"
        const booking = await Booking.create({
            booking_amount: amount,
            user_id: req.body.user_id,
            payment_method: paymentMethod,
            payment_status: paymentMethod === "Cash on Delivery" ? "Pending" : "Paid"
        })
        for (const item of cartItems) {
            await Stock.findOneAndUpdate({ product_id: item.product_id._id }, { $inc: { stock_quantity: -item.cart_quantity } })
            item.cart_status = "Purchased"
            item.booking_id = booking._id
            await item.save()
        }
        res.status(201).json({
            message: "Purchase completed successfully. Your order has been placed and is now being prepared.",
            booking
        })
    } catch (err) {
        sendCrudError(res, err)
    }
})

const authTypes = {
    user: { model: UserRegister, email: "user_email", password: "user_password" },
    seller: { model: Seller, email: "seller_email", password: "seller_password", status: "seller_status", approved: "Approved" },
    deliveryboy: { model: DeliveryBoy, email: "delivery_boy_email", password: "delivery_boy_password", status: "approval_status", approved: "Approved" },
    admin: { model: Admin, email: "admin_email", password: "admin_password" },
    godown: { model: Godown, email: "godown_email", password: "godown_password", status: "status", approved: "Approved" }
}

const safeAccount = (account, config, type) => {
    const data = account.toObject()
    delete data[config.password]
    data.account_type = type
    data.id = data._id
    return data
}

app.post("/auth/login", async (req, res) => {
    try {
        const config = authTypes[req.body.account_type]
        if (!config) return res.status(400).json({ message: "Select a valid account type." })
        const account = await config.model.findOne({
            [config.email]: String(req.body.email || "").toLowerCase(),
            [config.password]: req.body.password
        })
        if (!account) return res.status(401).json({ message: "Email or password is incorrect." })
        if (config.status && account[config.status] !== config.approved) {
            return res.status(403).json({ message: `Your account is ${account[config.status].toLowerCase()}. Please contact the administrator.` })
        }

        let accountData = safeAccount(account, config, req.body.account_type)
        if (req.body.account_type === 'user') {
            const userDetails = await User.findOne({ user_id: account._id }).populate("placeid")
            if (userDetails) {
                accountData = {
                    ...accountData,
                    ...userDetails.toObject(),
                    _id: account._id,
                    id: account._id
                }
            }
        }
        res.json({ message: "Login successful.", account: accountData })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.get("/auth/profile/:type/:id", async (req, res) => {
    try {
        const config = authTypes[req.params.type]
        if (!config) return res.status(400).json({ message: "Invalid account type." })
        let account = await config.model.findById(req.params.id).select(`-${config.password}`)
        if (!account && req.params.type === 'user') {
            const details = await User.findById(req.params.id)
            if (details && details.user_id) {
                account = await UserRegister.findById(details.user_id).select("-user_password")
            }
        }
        if (!account) return res.status(404).json({ message: "Account not found." })

        if (req.params.type === 'user') {
            const userDetails = await User.findOne({ user_id: account._id }).populate("placeid")
            res.json({
                ...account.toObject(),
                ...(userDetails ? userDetails.toObject() : {}),
                _id: account._id,
                id: account._id,
                account_type: req.params.type
            })
            return
        }
        res.json({ ...account.toObject(), account_type: req.params.type })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.put("/auth/profile/:type/:id", async (req, res) => {
    try {
        const config = authTypes[req.params.type]
        if (!config) return res.status(400).json({ message: "Invalid account type." })

        if (req.params.type === 'user') {
            let targetId = req.params.id
            let account = await UserRegister.findById(targetId)
            if (!account) {
                const details = await User.findById(targetId)
                if (details && details.user_id) {
                    targetId = details.user_id
                    account = await UserRegister.findById(targetId)
                }
            }
            if (!account) return res.status(404).json({ message: "Account not found." })

            const updatedAccount = await UserRegister.findByIdAndUpdate(targetId, {
                user_name: req.body.user_name,
                user_contact: req.body.user_contact
            }, { new: true, runValidators: true }).select("-user_password")

            const userDetails = await User.findOneAndUpdate(
                { user_id: targetId },
                {
                    address: req.body.address,
                    pincode: req.body.pincode,
                    landmark: req.body.landmark,
                    placeid: req.body.placeid || req.body.place_id
                },
                { new: true, upsert: true, runValidators: true }
            ).populate("placeid")

            res.json({
                message: "Profile updated successfully.",
                account: {
                    ...updatedAccount.toObject(),
                    ...userDetails.toObject(),
                    _id: updatedAccount._id,
                    id: updatedAccount._id,
                    account_type: req.params.type
                }
            })
            return
        }

        const updates = { ...req.body }
        delete updates._id
        delete updates.id
        delete updates.__v
        delete updates.createdAt
        delete updates.updatedAt
        delete updates[config.password]
        delete updates.role
        delete updates.seller_status
        delete updates.approval_status
        delete updates.user_status
        const account = await config.model.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select(`-${config.password}`)
        if (!account) return res.status(404).json({ message: "Account not found." })
        res.json({ message: "Profile updated successfully.", account: { ...account.toObject(), account_type: req.params.type } })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.put("/auth/password/:type/:id", async (req, res) => {
    try {
        const config = authTypes[req.params.type]
        if (!config) return res.status(400).json({ message: "Invalid account type." })
        const account = await config.model.findById(req.params.id)
        if (!account || account[config.password] !== req.body.current_password) {
            return res.status(400).json({ message: "Current password is incorrect." })
        }
        account[config.password] = req.body.new_password
        await account.save()
        res.json({ message: "Password changed successfully." })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.patch("/admin/approval/:type/:id", async (req, res) => {
    try {
        const configs = {
            seller: { model: Seller, field: "seller_status" },
            deliveryboy: { model: DeliveryBoy, field: "approval_status" },
            godown: { model: Godown, field: "status" }
        }
        const config = configs[req.params.type]
        if (!config) return res.status(400).json({ message: "Invalid account type." })
        const account = await config.model.findByIdAndUpdate(req.params.id, { [config.field]: req.body.status }, { new: true, runValidators: true })
        if (!account) return res.status(404).json({ message: "Account not found." })
        res.json({ message: `Account ${req.body.status.toLowerCase()} successfully.` })
    } catch (err) {
        sendCrudError(res, err)
    }
})

app.patch("/complaint/:id/reply", async (req, res) => {
    try {
        const complaint = await Complaint.findByIdAndUpdate(req.params.id, {
            complaint_reply: req.body.complaint_reply,
            complaint_status: req.body.complaint_status || "Replied"
        }, { new: true, runValidators: true }).populate("user_id").populate("seller_id")
        if (!complaint) return res.status(404).json({ message: "Complaint not found." })
        res.json({ message: "Reply sent successfully.", complaint })
    } catch (err) {
        sendCrudError(res, err)
    }
})

async function findGodownForUser(userId) {
    try {
        const userProfile = await User.findOne({ user_id: userId }).populate("placeid");
        if (!userProfile || !userProfile.placeid) return null;

        const userPlaceId = userProfile.placeid._id;
        const userDistrictId = userProfile.placeid.district_id;

        // Try to find an approved godown at the user's place
        let godown = await Godown.findOne({ place_id: userPlaceId, status: "Approved" });
        if (!godown && userDistrictId) {
            // Find an approved godown in the user's district
            godown = await Godown.findOne({ district_id: userDistrictId, status: "Approved" });
        }
        return godown;
    } catch (err) {
        console.error("Error finding godown:", err);
        return null;
    }
}

app.patch("/booking/:id/status", async (req, res) => {
    try {
        const updateData = {
            ...(req.body.booking_status ? { booking_status: req.body.booking_status } : {}),
            ...(req.body.payment_status ? { payment_status: req.body.payment_status } : {})
        };

        if (req.body.deliveryboy_id !== undefined) {
            updateData.deliveryboy_id = req.body.deliveryboy_id;
        }
        if (req.body.assigned_at !== undefined) {
            updateData.assigned_at = req.body.assigned_at;
        }

        // Auto-set timestamps based on status transitions
        if (req.body.booking_status === 'Reached Godown') {
            updateData.reached_godown_at = new Date();
        } else if (req.body.booking_status === 'Out for delivery') {
            updateData.out_for_delivery_at = new Date();
            if (!updateData.assigned_at) {
                updateData.assigned_at = new Date();
            }
        } else if (req.body.booking_status === 'Delivered') {
            updateData.delivered_at = new Date();
        }

        // Auto-assign godown when shipped and record shipped_at
        if (req.body.booking_status === 'Shipped') {
            updateData.shipped_at = new Date();
            const currentBooking = await Booking.findById(req.params.id);
            if (currentBooking) {
                const godownDoc = await findGodownForUser(currentBooking.user_id);
                if (godownDoc) {
                    updateData.godown_id = godownDoc._id;
                }
            }
        }

        // To prevent multiple delivery boys taking the same order:
        if (req.body.deliveryboy_id) {
            const currentBooking = await Booking.findById(req.params.id);
            if (currentBooking && currentBooking.deliveryboy_id && currentBooking.deliveryboy_id.toString() !== req.body.deliveryboy_id.toString()) {
                return res.status(400).json({ message: "This order has already been taken by another delivery partner." });
            }
        }

        const booking = await Booking.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
            .populate("user_id")
            .populate("deliveryboy_id")
            .populate("godown_id");

        if (!booking) return res.status(404).json({ message: "Booking not found." })
        res.json({ message: "Order status updated successfully.", booking })
    } catch (err) {
        sendCrudError(res, err)
    }
})
