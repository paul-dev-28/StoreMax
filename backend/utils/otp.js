const crypto = require("crypto");

// ── generateOTP ───────────────────────────────────────────────
// Returns a cryptographically secure 6-digit string.
// crypto.randomInt(min, max) is available from Node 14.10 and uses
// the OS entropy source — far more secure than Math.random().
const generateOTP = () => {
  return String(crypto.randomInt(100000, 999999));
};

// ── hashOTP ───────────────────────────────────────────────────
// Hashes a plain-text OTP using SHA-256.
// SHA-256 is used instead of bcrypt because:
//   1. OTPs are short-lived (10 min) and single-use.
//   2. Comparison must be deterministic — no salt needed.
//   3. The entropy of the hash comes from the OTP being randomly
//      generated, not from the hashing algorithm alone.
// Returns the hex digest string for storage in the database.
const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

// ── compareOTP ────────────────────────────────────────────────
// Safely compares a plain-text OTP against a stored SHA-256 hash.
// Uses crypto.timingSafeEqual to prevent timing-based attacks.
const compareOTP = (plainOtp, storedHash) => {
  const inputHash = hashOTP(plainOtp);

  // Both buffers must be the same length for timingSafeEqual
  const inputBuffer  = Buffer.from(inputHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  if (inputBuffer.length !== storedBuffer.length) return false;

  return crypto.timingSafeEqual(inputBuffer, storedBuffer);
};

module.exports = { generateOTP, hashOTP, compareOTP };
