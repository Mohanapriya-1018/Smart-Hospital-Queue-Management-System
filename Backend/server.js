
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// LOAD ENVIRONMENT VARIABLES
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// ===================================
// HOME ROUTE
// ===================================

app.get("/", (req, res) => {
    res.send("Smart Hospital Queue Management System Backend is Running!");
});

// ===================================
// SERVER CHECK
// ===================================

app.get("/check", (req, res) => {
    res.send("Server Route Working!");
});

// ===================================
// TOKEN TEST
// ===================================

app.get("/api/token/test", (req, res) => {
    res.json({
        message: "Token API Working!"
    });
});

// ===================================
// HISTORY TEST ROUTE
// ===================================

app.get("/api/admin/history-test", (req, res) => {
    res.json({
        message: "History route working from server.js"
    });
});

// ===================================
// ADMIN ROUTES
// ===================================

app.use(
    "/api/admin",
    require("./routes/adminRoutes")
);

// ===================================
// TOKEN ROUTES
// ===================================

app.use(
    "/api/token",
    require("./routes/tokenRoutes")
);

// ===================================
// STAFF ROUTES
// ===================================

app.use(
    "/api/staff",
    require("./routes/staffRoutes")
);

// ===================================
// SERVER START
// ===================================

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {

        if (!process.env.MONGO_URI) {
            throw new Error(
                "MONGO_URI is missing in Backend/.env"
            );
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log("Server running on port " + PORT);
        });

    } catch (error) {

        console.error(
            "Server Startup Error:",
            error.message
        );

    }
}

startServer();
