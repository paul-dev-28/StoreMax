const crypto = require("crypto");
const generateOTP = () => {
  return String(crypto.randomInt(100000, 999999));
};
const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};
const compareOTP = (plainOtp, storedHash) => {
  const inputHash = hashOTP(plainOtp);
  const inputBuffer  = Buffer.from(inputHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");
  if (inputBuffer.length !== storedBuffer.length) return false;
  return crypto.timingSafeEqual(inputBuffer, storedBuffer);
};
module.exports = { generateOTP, hashOTP, compareOTP };
