const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const PayhereSettings = require("../models/PayhereSettings");
const Order = require("../models/Order");
const Product = require("../models/Product");
const verifyCustomer = require("../middleware/verifyCustomer");
const {
  createCheckoutHash,
  decryptSecret,
  isHttpUrl,
  isHttpsUrl,
  isPayhereEnvironmentReady,
  verifyNotificationHash,
} = require("../config/payhere");

router.post("/", verifyCustomer, async (req, res) => {
  try {
    const {
      items,
      fulfillment,
      paymentMethod,
      customerName,
      customerEmail,
      phone,
      deliveryAddress,
      deliveryCity,
      billingAddress,
      billingCity,
      customerNote,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Add between 1 and 50 items to your order",
      });
    }

    if (!["delivery", "pickup"].includes(fulfillment)) {
      return res.status(400).json({
        success: false,
        message: "Choose delivery or pickup",
      });
    }
    if (fulfillment === "delivery" && (!deliveryAddress?.trim() || !deliveryCity?.trim())) {
      return res.status(400).json({
        success: false,
        message: "Delivery address and city are required",
      });
    }

    const validPaymentMethods = ["cash", "card", "online"];
    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid payment method",
      });
    }

    const checkoutAddress =
      fulfillment === "delivery" ? deliveryAddress : billingAddress;
    const checkoutCity = fulfillment === "delivery" ? deliveryCity : billingCity;
    const orderCustomer =
      (typeof customerName === "string" ? customerName.trim() : "") ||
      req.user.name ||
      req.user.email;
    const orderEmail =
      (typeof customerEmail === "string" ? customerEmail.trim().toLowerCase() : "") ||
      req.user.email;
    if (
      paymentMethod === "online" &&
      (!orderCustomer ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderEmail) ||
        typeof phone !== "string" ||
        !phone.trim() ||
        typeof checkoutAddress !== "string" ||
        !checkoutAddress.trim() ||
        typeof checkoutCity !== "string" ||
        !checkoutCity.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Online payment requires a phone number and billing address",
      });
    }

    const requestedItems = items.map((item) => ({
      productId: String(item.productId || item.product || ""),
      quantity: Number(item.quantity),
      customization:
        item.customization &&
        typeof item.customization === "object" &&
        !Array.isArray(item.customization)
          ? item.customization
          : {},
      instructions: String(item.instructions || "").trim().slice(0, 500),
    }));

    if (
      requestedItems.some(
        (item) =>
          !mongoose.isValidObjectId(item.productId) ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 99
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more order items are invalid",
      });
    }

    const products = await Product.find({
      _id: { $in: requestedItems.map((item) => item.productId) },
      status: "Active",
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    if (requestedItems.some((item) => !productsById.has(item.productId))) {
      return res.status(400).json({
        success: false,
        message: "A product is no longer available",
      });
    }

    const orderItems = requestedItems.map(
      ({ productId, quantity, customization, instructions }) => {
        const product = productsById.get(productId);
        return {
          product: product._id,
          name: product.name,
          quantity,
          price: product.price,
          customization,
          instructions,
        };
      }
    );
    const subtotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const deliveryFee = fulfillment === "delivery" ? 250 : 0;
    const tax = Math.round(subtotal * 0.08);

    const order = await Order.create({
      orderId: `BH${Date.now().toString().slice(-9)}`,
      user: req.user.id,
      customer: orderCustomer.slice(0, 100),
      email: orderEmail,
      phone: typeof phone === "string" ? phone.trim().slice(0, 30) : "",
      items: orderItems,
      totalAmount: subtotal + deliveryFee + tax,
      deliveryFee,
      tax,
      fulfillment,
      paymentMethod,
      deliveryAddress: deliveryAddress?.trim() || "",
      deliveryCity: deliveryCity?.trim() || "",
      billingAddress:
        paymentMethod === "online" ? checkoutAddress.trim() : "",
      billingCity: paymentMethod === "online" ? checkoutCity.trim() : "",
      customerNote: customerNote?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to place your order",
    });
  }
});

router.get("/payhere/status", async (req, res) => {
  try {
    const settings = await PayhereSettings.findById("payhere");
    const setupIssues = [];

    if (!settings?.merchantId || !settings.secretCiphertext) {
      setupIssues.push("Save the sandbox Merchant ID and Secret in Admin > Payment Settings.");
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      setupIssues.push("Set a JWT_SECRET of at least 32 characters in backend/.env.");
    }
    if (!isHttpsUrl(process.env.PAYHERE_NOTIFY_URL)) {
      setupIssues.push(
        "Set PAYHERE_NOTIFY_URL in backend/.env to a publicly reachable HTTPS callback URL."
      );
    }
    if (!isHttpUrl(process.env.FRONTEND_URL)) {
      setupIssues.push("Set FRONTEND_URL in backend/.env to your frontend URL.");
    }

    return res.status(200).json({
      success: true,
      configured: setupIssues.length === 0 && isPayhereEnvironmentReady(),
      sandbox: true,
      setupMessage: setupIssues.join(" "),
    });
  } catch (error) {
    console.error("PAYHERE STATUS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to check online payment availability",
    });
  }
});

router.post("/payhere/notify", async (req, res) => {
  try {
    const fields = req.body || {};
    const settings = await PayhereSettings.findById("payhere");

    if (
      !settings ||
      fields.merchant_id !== settings.merchantId ||
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      return res.status(400).send("Invalid payment notification");
    }

    const secret = decryptSecret(settings);
    if (!verifyNotificationHash(fields, secret)) {
      return res.status(400).send("Invalid payment notification signature");
    }

    const amount = Number(fields.payhere_amount);
    if (
      fields.payhere_currency !== "LKR" ||
      !Number.isFinite(amount) ||
      !["2", "0", "-1", "-2"].includes(String(fields.status_code))
    ) {
      return res.status(400).send("Invalid payment notification details");
    }

    const order = await Order.findOne({
      orderId: fields.order_id,
      paymentMethod: "online",
    });
    if (!order || amount !== Number(order.totalAmount.toFixed(2))) {
      return res.status(400).send("Payment does not match an order");
    }

    if (String(fields.status_code) === "2") {
      await Order.findOneAndUpdate(
        { _id: order._id, paymentStatus: { $ne: "Paid" } },
        { paymentStatus: "Paid" }
      );
    } else if (["-1", "-2"].includes(String(fields.status_code))) {
      await Order.findOneAndUpdate(
        { _id: order._id, paymentStatus: { $nin: ["Paid"] } },
        { paymentStatus: "Failed" }
      );
    }

    return res.status(200).send("Payment notification accepted");
  } catch (error) {
    console.error("PAYHERE NOTIFICATION ERROR:", error);
    return res.status(500).send("Unable to process payment notification");
  }
});

router.post("/:id/payhere-checkout", verifyCustomer, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
      paymentMethod: "online",
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Online order not found",
      });
    }
    if (order.paymentStatus !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "This order is no longer awaiting payment",
      });
    }

    const settings = await PayhereSettings.findById("payhere");
    if (
      !settings ||
      !settings.merchantId ||
      !settings.secretCiphertext ||
      !isPayhereEnvironmentReady()
    ) {
      return res.status(503).json({
        success: false,
        message: "PayHere sandbox is not fully configured",
      });
    }

    const notifyUrl = new URL(process.env.PAYHERE_NOTIFY_URL);
    const frontendUrl = new URL(process.env.FRONTEND_URL);
    const returnUrl = new URL("/payment/return", frontendUrl);
    const cancelUrl = new URL("/payment/cancel", frontendUrl);
    returnUrl.searchParams.set("order_id", order.orderId);
    cancelUrl.searchParams.set("order_id", order.orderId);

    const amount = Number(order.totalAmount).toFixed(2);
    const currency = "LKR";
    const [firstName, ...lastNameParts] = String(order.customer || "").split(/\s+/);
    const fields = {
      merchant_id: settings.merchantId,
      return_url: returnUrl.toString(),
      cancel_url: cancelUrl.toString(),
      notify_url: notifyUrl.toString(),
      order_id: order.orderId,
      items: order.items
        .map((item) => `${item.name} x ${item.quantity}`)
        .join(", ")
        .slice(0, 255),
      currency,
      amount,
      first_name: firstName || "Customer",
      last_name: lastNameParts.join(" ") || "-",
      email: order.email,
      phone: order.phone,
      address: order.billingAddress,
      city: order.billingCity,
      country: "Sri Lanka",
      delivery_address: order.deliveryAddress || order.billingAddress,
      delivery_city: order.deliveryCity || order.billingCity,
      delivery_country: "Sri Lanka",
      hash: createCheckoutHash(
        settings.merchantId,
        order.orderId,
        amount,
        currency,
        decryptSecret(settings)
      ),
    };

    return res.status(200).json({
      success: true,
      payment: {
        gatewayUrl: "https://sandbox.payhere.lk/pay/checkout",
        fields,
      },
    });
  } catch (error) {
    console.error("CREATE PAYHERE CHECKOUT ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to start PayHere checkout",
    });
  }
});

router.get("/mine", verifyCustomer, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("FETCH CUSTOMER ORDERS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load your orders",
    });
  }
});

router.get("/mine/:orderId/payment-status", verifyCustomer, async (req, res) => {
  try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
      user: req.user.id,
      paymentMethod: "online",
    }).select("orderId paymentStatus");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Online order not found",
      });
    }

    return res.status(200).json({
      success: true,
      orderId: order.orderId,
      paymentStatus: order.paymentStatus,
    });
  } catch (error) {
    console.error("FETCH ONLINE PAYMENT STATUS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load payment status",
    });
  }
});

// Admin Authentication
const verifyAdmin = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Token required.",
      });
    }

    const token = authHeader.split(" ")[1];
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

// GET ALL ORDERS
router.get("/", verifyAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Fetch Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE ORDER STATUS
router.put("/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Processing",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update Order Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.put("/:id/payment-status", verifyAdmin, async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const allowedStatuses = ["Pending", "Paid", "Failed"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment status updated",
      order,
    });
  } catch (error) {
    console.error("UPDATE PAYMENT STATUS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update payment status",
    });
  }
});

module.exports = router;