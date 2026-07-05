const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const User   = require("../models/User");
const { generateOTP, hashOTP, compareOTP }  = require("../utils/otp");
const { validatePassword }                   = require("../utils/passwordValidation");
const { sendVerificationOTP, sendPasswordResetOTP } = require("../services/emailService");

// ── OTP expiry constant ───────────────────────────────────────
const OTP_TTL_MS      = 10 * 60 * 1000;   // 10 minutes in milliseconds
const RESEND_LIMIT_MS = 60 * 1000;         // 60-second resend rate limit

// ── generateToken ─────────────────────────────────────────────
// Helper: create a signed JWT for a given user id.
const generateToken = (id) => {
  return jwt.sign(
    { id },                    // shorthand for { id: id }
    process.env.JWT_SECRET,
    { expiresIn: "7d" }        // Token valid for 7 days
  );
};

// ── Register ──────────────────────────────────────────────────
// POST /api/auth/register
// Creates a new unverified account, sends a verification OTP,
// and redirects the frontend to the verify-email page.
// JWT is NOT issued here — only after successful email verification + login.
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic presence validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Enforce password strength rules
    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      return res.status(400).json({ message: pwCheck.message });
    }

    // Reject duplicate emails
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash the password before saving (salt rounds = 10)
    const salt           = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate a 6-digit OTP and store only its SHA-256 hash
    const otp    = generateOTP();
    const expiry = new Date(Date.now() + OTP_TTL_MS);

    await User.create({
      name,
      email,
      password:              hashedPassword,
      isVerified:            false,
      verificationOTPHash:   hashOTP(otp),
      verificationOTPExpiry: expiry,
      // Prevent a resend request for 60 seconds from now
      verificationResendAfter: new Date(Date.now() + RESEND_LIMIT_MS),
    });

    // Send the plain OTP by email — never log or return it
    await sendVerificationOTP(email, otp);

    res.status(201).json({
      message: "Registration successful. Please verify your email.",
      email,   // Frontend uses this to pre-fill the verify-email page
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ── Login ─────────────────────────────────────────────────────
// POST /api/auth/login
// Normal email + password login. Unchanged for verified users.
// Unverified accounts are blocked with a clear message.
// BACKWARD COMPATIBILITY: uses strict (=== false) so existing DB
// users without an isVerified field (undefined) pass through.
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Block unverified accounts (strict check preserves backward compat)
    if (user.isVerified === false) {
      return res.status(403).json({
        message:        "Please verify your email first.",
        requiresVerify: true,   // Frontend uses this flag to show the Verify button
        email,
      });
    }

    // Compare provided password with the stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Issue JWT — same response shape as before
    res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id:    user._id,
        name:  user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ── Verify Email ───────────────────────────────────────────────
// POST /api/auth/verify-email
// Validates the OTP, marks the account as verified, and clears the hash.
const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    // Check expiry before comparing the hash
    if (!user.verificationOTPExpiry || user.verificationOTPExpiry < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (!user.verificationOTPHash || !compareOTP(otp, user.verificationOTPHash)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Mark verified and clear all verification fields
    user.isVerified              = true;
    user.verificationOTPHash     = null;
    user.verificationOTPExpiry   = null;
    user.verificationResendAfter = null;
    await user.save();

    res.status(200).json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ── Resend Verification OTP ────────────────────────────────────
// POST /api/auth/resend-verification
// Generates a fresh OTP and re-sends it, enforcing a 60-second rate limit.
const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    // Enforce the 60-second cooldown
    if (user.verificationResendAfter && user.verificationResendAfter > new Date()) {
      const secondsLeft = Math.ceil(
        (user.verificationResendAfter - Date.now()) / 1000
      );
      return res.status(429).json({
        message: `Please wait ${secondsLeft} seconds before requesting a new code.`,
      });
    }

    // Issue a new OTP, replacing the previous one
    const otp    = generateOTP();
    const expiry = new Date(Date.now() + OTP_TTL_MS);

    user.verificationOTPHash     = hashOTP(otp);
    user.verificationOTPExpiry   = expiry;
    user.verificationResendAfter = new Date(Date.now() + RESEND_LIMIT_MS);
    await user.save();

    await sendVerificationOTP(email, otp);

    res.status(200).json({ message: "Verification code resent. Please check your email." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ── Forgot Password ────────────────────────────────────────────
// POST /api/auth/forgot-password
// Generates and emails a password-reset OTP.
// Always returns 200 to prevent email enumeration attacks.
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });

    // Respond the same way whether or not the user exists
    if (!user) {
      return res.status(200).json({
        message: "If that email is registered, a reset code has been sent.",
      });
    }

    const otp    = generateOTP();
    const expiry = new Date(Date.now() + OTP_TTL_MS);

    user.resetOTPHash   = hashOTP(otp);
    user.resetOTPExpiry = expiry;
    await user.save();

    await sendPasswordResetOTP(email, otp);

    res.status(200).json({
      message: "If that email is registered, a reset code has been sent.",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ── Verify Reset OTP ───────────────────────────────────────────
// POST /api/auth/verify-reset-otp
// Confirms the OTP is valid before the frontend shows the new-password form.
// Does not clear the hash — that happens only on a successful password reset.
const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.resetOTPExpiry || user.resetOTPExpiry < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (!user.resetOTPHash || !compareOTP(otp, user.resetOTPHash)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    res.status(200).json({ message: "OTP verified. You may now set a new password." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ── Reset Password ─────────────────────────────────────────────
// POST /api/auth/reset-password
// Re-verifies the OTP, validates and hashes the new password, then clears the reset fields.
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

    // Validate new password strength before any DB write
    const pwCheck = validatePassword(newPassword);
    if (!pwCheck.valid) {
      return res.status(400).json({ message: pwCheck.message });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.resetOTPExpiry || user.resetOTPExpiry < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (!user.resetOTPHash || !compareOTP(otp, user.resetOTPHash)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // Hash the new password and clear the reset fields atomically
    const salt = await bcrypt.genSalt(10);
    user.password       = await bcrypt.hash(newPassword, salt);
    user.resetOTPHash   = null;
    user.resetOTPExpiry = null;
    await user.save();

    res.status(200).json({ message: "Password reset successful. You can now log in." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyEmail,
  resendVerification,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
};
