const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/restaurantDB";
const RESERVATION_LIMIT = 10;
const RESERVATION_SLOTS = ["12:00", "13:00", "14:00", "18:00", "19:00", "20:00", "21:00"];

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

// MongoDB connection
mongoose.connect(MONGODB_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

// Helper function: get current time in HH:MM format
function getCurrentTime() {
    const now = new Date();
    return String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
}

// Helper function: check if a time slot is in the past or within 1 hour
function isSlotDisabled(slotTime, selectedDate) {
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    
    // If selected date is in the future, slot is available (subject to capacity)
    if (selectedDate > today) {
        return false;
    }
    
    // If selected date is before today, all slots are disabled
    if (selectedDate < today) {
        return true;
    }
    
    // For today: check if slot is in the past or within 1 hour
    const [slotHour, slotMinute] = slotTime.split(":").map(Number);
    const slotDateTime = new Date();
    slotDateTime.setHours(slotHour, slotMinute, 0, 0);
    
    // Add 1 hour buffer
    const minAllowedTime = new Date(now.getTime() + 60 * 60 * 1000);
    
    return slotDateTime < minAllowedTime;
}

// Schema: Contact
const ContactSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true }
}, { timestamps: true });

const Contact = mongoose.model("Contact", ContactSchema);

// Password hashing functions
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return { salt, hash };
}

function verifyPassword(password, user) {
    const credentials = hashPassword(password, user.passwordSalt);
    return credentials.hash === user.passwordHash;
}

// Schema: User
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: "", trim: true },
    passwordHash: { type: String, required: true },
    passwordSalt: { type: String, required: true }
}, { timestamps: true });

const User = mongoose.model("User", UserSchema);

// API: Register
app.post("/register", async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password || password.length < 6) {
            return res.status(400).json({ message: "Name, email, and a 6 character password are required" });
        }

        // Phone validation: must be exactly 10 digits
        if (!/^\d{10}$/.test(phone || "")) {
            return res.status(400).json({ message: "Please enter a valid 10-digit mobile number." });
        }

        // Email validation: must be allowed domain
        const allowedDomains = ["gmail.com", "outlook.com", "yahoo.com", "hotmail.com"];
        const emailDomain = (email || "").split("@")[1]?.toLowerCase();
        if (!emailDomain || !allowedDomains.includes(emailDomain)) {
            return res.status(400).json({ message: "Please enter a valid email (gmail, outlook, yahoo, hotmail)." });
        }

        const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (existingUser) {
            return res.status(409).json({ message: "An account already exists for this email" });
        }

        const credentials = hashPassword(password);
        const user = await User.create({
            name,
            email,
            phone,
            passwordHash: credentials.hash,
            passwordSalt: credentials.salt
        });

        res.status(201).json({
            message: "Registration successful",
            user: { id: user._id, name: user.name, email: user.email }
        });
    } catch (err) {
        res.status(400).json({ message: "Error registering user", error: err.message });
    }
});

// API: Login
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: String(email || "").toLowerCase().trim() });

        if (!user || !password || !verifyPassword(password, user)) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        res.json({
            message: "Login successful",
            user: { id: user._id, name: user.name, email: user.email, phone: user.phone || "" }
        });
    } catch (err) {
        res.status(400).json({ message: "Error logging in", error: err.message });
    }
});

// API: Contact
app.post("/contact", async (req, res) => {
    try {
        const newData = new Contact(req.body);
        await newData.save();
        res.status(201).json({ message: "Message saved successfully", data: newData });
    } catch (err) {
        res.status(400).json({ message: "Error saving message", error: err.message });
    }
});

// Schema: Reservation
const ReservationSchema = new mongoose.Schema({
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    persons: { type: String, required: true, trim: true },
    name: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true }
}, { timestamps: true });

const Reservation = mongoose.model("Reservation", ReservationSchema);

// API: Get Reservation Slots
app.get("/reservation-slots", async (req, res) => {
    try {
        const date = String(req.query.date || "").trim();

        if (!date) {
            return res.status(400).json({ message: "Date is required" });
        }

        const counts = await Reservation.aggregate([
            { $match: { date } },
            { $group: { _id: "$time", booked: { $sum: 1 } } }
        ]);
        const bookedByTime = counts.reduce((slots, item) => {
            slots[item._id] = item.booked;
            return slots;
        }, {});

        res.json({
            date,
            limit: RESERVATION_LIMIT,
            currentTime: getCurrentTime(),
            slots: RESERVATION_SLOTS.map((time) => {
                const booked = bookedByTime[time] || 0;
                const full = booked >= RESERVATION_LIMIT;
                const pastOrTooSoon = isSlotDisabled(time, date);
                
                return {
                    time,
                    booked,
                    remaining: Math.max(RESERVATION_LIMIT - booked, 0),
                    full: full || pastOrTooSoon,
                    disabled: pastOrTooSoon,
                    disabledReason: pastOrTooSoon ? (date < new Date().toISOString().split("T")[0] ? "Past date" : "Too soon (1hr buffer)") : null
                };
            })
        });
    } catch (err) {
        res.status(400).json({ message: "Error loading reservation slots", error: err.message });
    }
});

// API: Create Reservation
app.post("/reservation", async (req, res) => {
    try {
        const date = String(req.body.date || "").trim();
        const time = String(req.body.time || "").trim();

        if (!date || !time || !req.body.persons) {
            return res.status(400).json({ message: "Date, time, and persons are required" });
        }

        if (!RESERVATION_SLOTS.includes(time)) {
            return res.status(400).json({ message: "Please choose an available reservation slot" });
        }

        // Check if slot is in the past or within 1 hour
        if (isSlotDisabled(time, date)) {
            return res.status(409).json({ message: "This time slot is no longer available. Please choose a future time with at least 1 hour notice." });
        }

        const booked = await Reservation.countDocuments({ date, time });
        if (booked >= RESERVATION_LIMIT) {
            return res.status(409).json({ message: "This reservation slot is full" });
        }

        const newReservation = new Reservation({
            date,
            time,
            persons: req.body.persons,
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone
        });
        await newReservation.save();
        res.status(201).json({
            message: "Reservation saved successfully",
            remaining: Math.max(RESERVATION_LIMIT - booked - 1, 0),
            data: newReservation
        });
    } catch (err) {
        res.status(400).json({ message: "Error saving reservation", error: err.message });
    }
});

// =====================
// ORDER SCHEMA - NEW & FIXED
// =====================
const OrderSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true, "Name is required"], 
        trim: true 
    },
    phone: { 
        type: String, 
        required: [true, "Phone number is required"], 
        trim: true,
        validate: {
            validator: function(v) {
                return /^\d{10}$/.test(v);
            },
            message: "Please enter a valid 10-digit phone number"
        }
    },
    address: { 
        type: String, 
        required: [true, "Delivery address is required"], 
        trim: true 
    },
    items: [{
        item: { type: String, required: true, trim: true },
        price: { type: Number, required: true },
        quantity: { type: Number, default: 1 }
    }],
    totalPrice: { 
        type: Number, 
        required: [true, "Total price is required"],
        min: [1, "Total price must be at least 1"]
    },
    status: { 
        type: String, 
        default: "Pending",
        enum: ["Pending", "Preparing", "Out for Delivery", "Delivered"]
    }
}, { timestamps: true });

const Order = mongoose.model("Order", OrderSchema);

// =====================
// ORDER APIs
// =====================

// POST /api/orders - Save new order
app.post("/api/orders", async (req, res) => {
    try {
        const { name, phone, address, items, totalPrice } = req.body;

        // Validation
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Name is required" });
        }
        if (!phone || !/^\d{10}$/.test(phone)) {
            return res.status(400).json({ message: "Please enter a valid 10-digit phone number" });
        }
        if (!address || !address.trim()) {
            return res.status(400).json({ message: "Delivery address is required" });
        }
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: "At least one item is required" });
        }
        if (!totalPrice || totalPrice < 1) {
            return res.status(400).json({ message: "Invalid total price" });
        }

        // Create new order
        const newOrder = new Order({
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            items: items,
            totalPrice: totalPrice,
            status: "Pending"
        });

        await newOrder.save();
        
        res.status(201).json({ 
            message: "Order placed successfully",
            data: newOrder 
        });
    } catch (err) {
        res.status(400).json({ message: "Error placing order", error: err.message });
    }
});

// GET /api/orders - Fetch all orders
app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json({ 
            message: "Orders fetched successfully", 
            data: orders 
        });
    } catch (err) {
        res.status(500).json({ message: "Error fetching orders", error: err.message });
    }
});

// GET /api/orders/:phone - Fetch orders by phone number
app.get("/api/orders/:phone", async (req, res) => {
    try {
        const phone = req.params.phone;
        if (!phone || !/^\d{10}$/.test(phone)) {
            return res.status(400).json({ message: "Invalid phone number" });
        }
        
        const orders = await Order.find({ phone: phone }).sort({ createdAt: -1 });
        res.json({ 
            message: "Orders fetched successfully", 
            data: orders 
        });
    } catch (err) {
        res.status(500).json({ message: "Error fetching orders", error: err.message });
    }
});

// PUT /api/orders/:id/status - Update order status
app.put("/api/orders/:id/status", async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ["Pending", "Preparing", "Out for Delivery", "Delivered"];
        
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }
        
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status: status },
            { new: true }
        );
        
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        
        res.json({ 
            message: "Order status updated", 
            data: order 
        });
    } catch (err) {
        res.status(400).json({ message: "Error updating order status", error: err.message });
    }
});

// =====================
// FEEDBACK SCHEMA
// =====================
const FeedbackSchema = new mongoose.Schema({
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    feedback: { type: String, default: "", trim: true }
}, { timestamps: true });

const Feedback = mongoose.model("Feedback", FeedbackSchema);

// POST /feedback - Submit feedback
app.post("/feedback", async (req, res) => {
    try {
        const { orderId, rating, feedback } = req.body;
        
        if (!orderId || !rating) {
            return res.status(400).json({ message: "Order ID and rating are required" });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: "Rating must be between 1 and 5" });
        }
        
        const newFeedback = new Feedback({
            orderId,
            rating,
            feedback: feedback || ""
        });
        await newFeedback.save();
        
        res.status(201).json({ 
            message: "Feedback submitted successfully", 
            data: newFeedback 
        });
    } catch (err) {
        res.status(400).json({ message: "Error submitting feedback", error: err.message });
    }
});

// GET /feedback/:orderId - Get feedback for an order
app.get("/feedback/:orderId", async (req, res) => {
    try {
        const feedback = await Feedback.find({ orderId: req.params.orderId });
        res.json({ 
            message: "Feedback fetched successfully", 
            data: feedback 
        });
    } catch (err) {
        res.status(400).json({ message: "Error fetching feedback", error: err.message });
    }
});

// Health check
app.get("/health", (req, res) => {
    res.json({ 
        status: "ok", 
        database: mongoose.connection.readyState === 1 ? "connected" : "connecting" 
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
