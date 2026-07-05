const express = require("express");
const router  = express.Router();
const protect = require("../middleware/auth");
const {
  registerUser,
  loginUser,
  verifyEmail,
  resendVerification,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
} = require("../controllers/authController");

// ── Existing routes ───────────────────────────────────────────
// POST /api/auth/register  →  create a new unverified account and send OTP
router.post("/register", registerUser);

// POST /api/auth/login     →  authenticate and return JWT (verified users only)
router.post("/login", loginUser);

// GET  /api/auth/profile   →  protected test route (requires valid Bearer token)
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Protected Route Access Granted",
    user: req.user,            // { id: "..." } attached by protect middleware
  });
});

// ── Email Verification ────────────────────────────────────────
// POST /api/auth/verify-email       →  verify OTP and activate account
router.post("/verify-email", verifyEmail);

// POST /api/auth/resend-verification →  resend verification OTP (rate-limited)
router.post("/resend-verification", resendVerification);

// ── Forgot Password ───────────────────────────────────────────
// POST /api/auth/forgot-password    →  send password-reset OTP to email
router.post("/forgot-password", forgotPassword);

// POST /api/auth/verify-reset-otp   →  confirm OTP before showing new-password form
router.post("/verify-reset-otp", verifyResetOTP);

// POST /api/auth/reset-password     →  verify OTP, validate and update password
router.post("/reset-password", resetPassword);

module.exports = router;
