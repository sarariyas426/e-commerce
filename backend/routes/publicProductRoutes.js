const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ status: "Active" })
      .sort({ category: 1, name: 1 })
      .select("name description price category image stock status");

    return res.status(200).json({ success: true, products });
  } catch (error) {
    console.error("PUBLIC PRODUCT FETCH ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load the menu",
    });
  }
});

module.exports = router;
