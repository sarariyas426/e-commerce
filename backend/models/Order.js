const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
    },

    customer: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "",
    },
    fulfillment: {
      type: String,
      enum: ["delivery", "pickup"],
      default: "pickup",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "online"],
      default: "cash",
    },
    deliveryAddress: {
      type: String,
      default: "",
    },
    deliveryCity: {
      type: String,
      default: "",
    },
    billingAddress: {
      type: String,
      default: "",
    },
    billingCity: {
      type: String,
      default: "",
    },
    customerNote: {
      type: String,
      default: "",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        name: String,
        quantity: {
          type: Number,
          default: 1,
        },

        price: Number,
        customization: {
          type: mongoose.Schema.Types.Mixed,
          default: {},
        },
        instructions: {
          type: String,
          default: "",
        },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Cancelled"],
      default: "Pending",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed"],
      default: "Pending",
    },
    deliveryFee: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", orderSchema);