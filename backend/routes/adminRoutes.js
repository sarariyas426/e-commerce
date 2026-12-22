const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Admin = require("../models/Admin");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const Booking = require("../models/Booking");
const PayhereSettings = require("../models/PayhereSettings");
const {
  encryptSecret,
  isPayhereEnvironmentReady,
} = require("../config/payhere");

// ADMIN AUTHENTICATION
const verifyAdmin = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token required.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access only",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// TEST ROUTE
router.get("/test", (req, res) => {
  res.send("Admin Routes Working!");
});

// ADMIN LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT configuration error",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during login",
    });
  }
});

// ADMIN DASHBOARD STATISTICS
router.get("/dashboard", verifyAdmin, async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();

    const totalOrders = await Order.countDocuments();

    const totalCustomers = await User.countDocuments();

    const pendingOrders = await Order.countDocuments({
      status: "Pending",
    });
    const unpaidOrders = await Order.countDocuments({
      paymentStatus: "Pending",
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcomingBookings = await Booking.countDocuments({
      bookingDate: { $gte: today },
      status: { $in: ["Pending", "Confirmed"] },
    });

    const revenueResult = await Order.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(4)
      .select("orderId customer totalAmount status createdAt");
    const currentDate = new Date();
    const weekStart = new Date(
      Date.UTC(
        currentDate.getUTCFullYear(),
        currentDate.getUTCMonth(),
        currentDate.getUTCDate() - 6
      )
    );
    const salesRows = await Order.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
          createdAt: { $gte: weekStart },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          amount: { $sum: "$totalAmount" },
        },
      },
    ]);
    const salesByDate = new Map(
      salesRows.map((row) => [row._id, row.amount])
    );
    const weeklySales = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setUTCDate(weekStart.getUTCDate() + index);
      const key = date.toISOString().slice(0, 10);
      return {
        day: date.toLocaleDateString("en", {
          weekday: "short",
          timeZone: "UTC",
        }),
        amount: salesByDate.get(key) || 0,
      };
    });

    res.status(200).json({
      success: true,
      statistics: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers,
        pendingOrders,
        unpaidOrders,
        upcomingBookings,
      },
      recentOrders,
      weeklySales,
    });
  } catch (error) {
    console.error("DASHBOARD ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics",
    });
  }
});

router.get("/customers", verifyAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .sort({ createdAt: -1 })
      .select("name email phone status createdAt");
    const orderTotals = await Order.aggregate([
      {
        $match: {
          user: { $in: users.map((user) => user._id) },
        },
      },
      {
        $group: {
          _id: "$user",
          orders: { $sum: 1 },
          spent: {
            $sum: {
              $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$totalAmount", 0],
            },
          },
        },
      },
    ]);
    const totalsByUser = new Map(
      orderTotals.map((row) => [row._id.toString(), row])
    );

    return res.status(200).json({
      success: true,
      customers: users.map((user) => {
        const totals = totalsByUser.get(user.id) || { orders: 0, spent: 0 };
        return {
          ...user.toObject(),
          orders: totals.orders,
          spent: totals.spent,
        };
      }),
    });
  } catch (error) {
    console.error("FETCH CUSTOMERS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load customers",
    });
  }
});

router.get("/bookings", verifyAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ bookingDate: 1, createdAt: -1 });
    return res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error("FETCH BOOKINGS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load bookings",
    });
  }
});

router.put("/bookings/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Confirmed", "Completed", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Booking status updated",
      booking,
    });
  } catch (error) {
    console.error("UPDATE BOOKING STATUS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
});

router.get("/payment-settings", verifyAdmin, async (req, res) => {
  try {
    const settings = await PayhereSettings.findById("payhere");
    return res.status(200).json({
      success: true,
      paymentSettings: {
        merchantId: settings?.merchantId || "",
        secretConfigured: Boolean(settings?.secretCiphertext),
        sandbox: true,
        environmentReady: isPayhereEnvironmentReady(),
      },
    });
  } catch (error) {
    console.error("FETCH PAYMENT SETTINGS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load payment settings",
    });
  }
});

router.put("/payment-settings", verifyAdmin, async (req, res) => {
  try {
    const merchantId = String(req.body.merchantId || "").trim();
    const merchantSecret =
      typeof req.body.merchantSecret === "string"
        ? req.body.merchantSecret.trim()
        : "";
    const existing = await PayhereSettings.findById("payhere");

    if (!/^\d{1,20}$/.test(merchantId)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid PayHere merchant ID",
      });
    }

    if (!existing && !merchantSecret) {
      return res.status(400).json({
        success: false,
        message: "Enter the PayHere merchant secret to configure payments",
      });
    }

    if (merchantSecret.length > 512) {
      return res.status(400).json({
        success: false,
        message: "The PayHere merchant secret is too long",
      });
    }

    const updates = { merchantId };
    if (merchantSecret) {
      Object.assign(updates, encryptSecret(merchantSecret));
    }

    const settings = await PayhereSettings.findByIdAndUpdate(
      "payhere",
      { $set: updates },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "PayHere sandbox settings saved",
      paymentSettings: {
        merchantId: settings.merchantId,
        secretConfigured: Boolean(settings.secretCiphertext),
        sandbox: true,
      },
    });
  } catch (error) {
    console.error("SAVE PAYMENT SETTINGS ERROR:", error);
    const encryptionSetupError = error.message.includes("JWT_SECRET");
    return res.status(encryptionSetupError ? 503 : 500).json({
      success: false,
      message: encryptionSetupError
        ? "Set a JWT_SECRET of at least 32 characters on the server before saving payment settings"
        : "Failed to save payment settings",
    });
  }
});

module.exports = router;