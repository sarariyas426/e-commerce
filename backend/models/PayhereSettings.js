const mongoose = require("mongoose");

const payhereSettingsSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: "payhere",
    },
    merchantId: {
      type: String,
      required: true,
      trim: true,
    },
    secretCiphertext: {
      type: String,
      required: true,
    },
    secretIv: {
      type: String,
      required: true,
    },
    secretAuthTag: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PayhereSettings", payhereSettingsSchema);
