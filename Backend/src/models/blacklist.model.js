const mongoose = require("mongoose");

const blackListTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, "Token is required"],
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 86400, // Auto-delete after 24 hours (matches JWT 1d expiry)
    },
  },
);
const blackListTokenModel = mongoose.model(
  "blackListToken",
  blackListTokenSchema,
);

module.exports = blackListTokenModel;
