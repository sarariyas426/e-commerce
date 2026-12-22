const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    customerName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    bookingDate: {
      type: Date,
      required: true,
    },

    bookingTime: {
      type: String,
      default: "",
    },
    bookingType: {
      type: String,
      enum: ["reservation", "party"],
      default: "reservation",
    },

    guests: {
      type: Number,
      default: 1,
    },

    occasion: {
      type: String,
      default: "",
    },
    seating: {
      type: String,
      default: "",
    },
    duration: {
      type: String,
      default: "",
    },
    specialRequests: {
      type: String,
      default: "",
    },
    estimatedTotal: {
      type: Number,
      default: 0,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Booking", bookingSchema);