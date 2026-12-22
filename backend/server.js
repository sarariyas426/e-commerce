
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const connectDB = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const authRoutes = require("./routes/authRoutes");
const publicProductRoutes = require("./routes/publicProductRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Basic Route
app.get("/", (req, res) => {
  res.send("Brew Haven Backend is Running!");
});

// Hello Route
app.get("/hello", (req, res) => {
  res.send("HELLO ROUTE WORKING!");
});

// MongoDB Test Route
app.get("/test-db", (req, res) => {
  if (mongoose.connection.readyState === 1) {
    return res.json({
      success: true,
      message: "Brew Haven MongoDB Connected Successfully!",
    });
  }

  res.status(500).json({
    success: false,
    message: "MongoDB is not connected",
  });
});

// Admin Test Route
app.get("/api/admin/test-check", (req, res) => {
  res.send("SERVER ADMIN ROUTE WORKING!");
});

// Admin Routes
app.use("/api/admin", adminRoutes);

// Product Routes
app.use("/api/admin/products", productRoutes);

// Customer-facing API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", publicProductRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/bookings", bookingRoutes);

// Admin order management routes
app.use("/api/admin/orders", orderRoutes);

// 404 Route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Start Server After MongoDB Connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET must be set in backend/.env");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Brew Haven Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
  }
};

startServer();