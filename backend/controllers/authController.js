const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { generateOTP, hashOTP, compareOTP } = require("../utils/otp");
const { validatePassword } = require("../utils/passwordValidation");
const { sendVerificationOTP, sendPasswordResetOTP } = require("../services/emailService");

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_LIMIT_MS = 60 * 1000;

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const registerUser = async (req, res) => {
  let createdUserId = null;
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const pwCheck = validatePassword(password);
    if (!pwCheck.valid) {
      return res.status(400).json({ message: pwCheck.message });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified !== false) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otp = generateOTP();
    const expiry = new Date(Date.now() + OTP_TTL_MS);

    if (existingUser) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.verificationOTPHash = hashOTP(otp);
      existingUser.verificationOTPExpiry = expiry;
      existingUser.verificationResendAfter = new Date(Date.now() + RESEND_LIMIT_MS);
      await existingUser.save();
    } else {
      const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
        isVerified: false,
        verificationOTPHash: hashOTP(otp),
        verificationOTPExpiry: expiry,
        verificationResendAfter: new Date(Date.now() + RESEND_LIMIT_MS),
      });
      createdUserId = newUser._id;
    }

    await sendVerificationOTP(email, otp);

    return res.status(201).json({
      message: "Registration successful. Please verify your email.",
      email,
    });
  } catch (error) {
    if (createdUserId) {
      await User.deleteOne({ _id: createdUserId }).catch(() => {});
    }
    console.error("Register error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.isVerified === false) {
      return res.status(403).json({
        message: "Please verify your email first.",
        requiresVerify: true,
        email,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    return res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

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

    if (!user.verificationOTPExpiry || user.verificationOTPExpiry < new Date()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (!user.verificationOTPHash || !compareOTP(otp, user.verificationOTPHash)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.isVerified = true;
    user.verificationOTPHash = null;
    user.verificationOTPExpiry = null;
    user.verificationResendAfter = null;
    await user.save();

    return res.status(200).json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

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

    if (user.verificationResendAfter && user.verificationResendAfter > new Date()) {
      const secondsLeft = Math.ceil((user.verificationResendAfter - Date.now()) / 1000);
      return res.status(429).json({
        message: `Please wait ${secondsLeft} seconds before requesting a new code.`,
      });
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + OTP_TTL_MS);

    user.verificationOTPHash = hashOTP(otp);
    user.verificationOTPExpiry = expiry;
    user.verificationResendAfter = new Date(Date.now() + RESEND_LIMIT_MS);
    await user.save();

    await sendVerificationOTP(email, otp);

    return res.status(200).json({ message: "Verification code resent. Please check your email." });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({
        message: "If that email is registered, a reset code has been sent.",
      });
    }

    const otp = generateOTP();
    const expiry = new Date(Date.now() + OTP_TTL_MS);

    user.resetOTPHash = hashOTP(otp);
    user.resetOTPExpiry = expiry;
    await user.save();

    await sendPasswordResetOTP(email, otp);

    return res.status(200).json({
      message: "If that email is registered, a reset code has been sent.",
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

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

    return res.status(200).json({ message: "OTP verified. You may now set a new password." });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required" });
    }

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

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetOTPHash = null;
    user.resetOTPExpiry = null;
    await user.save();

    return res.status(200).json({ message: "Password reset successful. You can now log in." });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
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