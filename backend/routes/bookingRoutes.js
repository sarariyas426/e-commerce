const express = require("express");
const Booking = require("../models/Booking");
const verifyCustomer = require("../middleware/verifyCustomer");

const router = express.Router();

router.post("/", verifyCustomer, async (req, res) => {
  try {
    const {
      customerName,
      email,
      phone,
      bookingDate,
      bookingTime,
      guests,
      occasion,
      bookingType,
      seating,
      duration,
      specialRequests,
      estimatedTotal,
      details,
    } = req.body;

    if (!customerName?.trim() || !email?.trim() || !bookingDate) {
      return res.status(400).json({
        success: false,
        message: "Name, email and booking date are required",
      });
    }

    const date = new Date(bookingDate);
    if (Number.isNaN(date.getTime()) || date < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid date today or later",
      });
    }

    const booking = await Booking.create({
      user: req.user.id,
      customerName: customerName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || "",
      bookingDate: date,
      bookingTime: bookingTime || "",
      guests: Math.max(1, Number(guests) || 1),
      occasion: occasion || "",
      bookingType: bookingType === "party" ? "party" : "reservation",
      seating: seating || "",
      duration: duration || "",
      specialRequests: specialRequests || "",
      estimatedTotal: Math.max(0, Number(estimatedTotal) || 0),
      details: details && typeof details === "object" ? details : {},
    });

    return res.status(201).json({
      success: true,
      message: "Booking request received",
      booking,
    });
  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit your booking",
    });
  }
});

router.get("/mine", verifyCustomer, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({ success: true, bookings });
  } catch (error) {
    console.error("FETCH CUSTOMER BOOKINGS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load your bookings",
    });
  }
});

module.exports = router;
