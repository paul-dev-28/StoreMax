const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,           // MongoDB will reject duplicate emails
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },

    // ── Email Verification ────────────────────────────────────
    // New accounts start unverified. Set to true after the user
    // successfully enters the OTP sent to their email address.
    // BACKWARD COMPATIBILITY: existing users in the database do not
    // have this field, so Mongoose returns undefined for them.
    // Controllers must use (user.isVerified === false) — strict
    // equality — so that pre-existing users (undefined) continue
    // to log in without being asked to verify.
    isVerified: {
      type:    Boolean,
      default: false,
    },

    // SHA-256 hash of the active email-verification OTP.
    // Set to null once the user has verified or after OTP expiry.
    verificationOTPHash: {
      type:    String,
      default: null,
    },

    // UTC timestamp after which the verification OTP is no longer valid.
    verificationOTPExpiry: {
      type:    Date,
      default: null,
    },

    // UTC timestamp before which a new verification OTP cannot be sent.
    // Enforces the 60-second resend rate limit without a separate package.
    verificationResendAfter: {
      type:    Date,
      default: null,
    },

    // ── Password Reset ────────────────────────────────────────
    // SHA-256 hash of the active password-reset OTP.
    // Set to null once the password has been reset or after OTP expiry.
    resetOTPHash: {
      type:    String,
      default: null,
    },

    // UTC timestamp after which the password-reset OTP is no longer valid.
    resetOTPExpiry: {
      type:    Date,
      default: null,
    },
  },
  { timestamps: true }        // Adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("User", userSchema);
