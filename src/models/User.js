const mongoose = require("mongoose");

const ROLES = ["admin", "staff", "client"];

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    fullName: { type: String, trim: true },
    role: {
      type: String,
      enum: ROLES,
      required: true,
      default: "client",
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = {
  User: mongoose.model("User", userSchema),
  ROLES,
};
