import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { FiPackage, FiCheckCircle, FiAlertCircle, FiMail } from "react-icons/fi";
import api from "../services/api";
import "./VerifyEmail.css";

const OTP_LENGTH    = 6;
const RESEND_COOLDOWN = 60; // seconds

function VerifyEmail() {
  const [searchParams]  = useSearchParams();
  const navigate        = useNavigate();

  // Email comes from the query string set by Register.jsx
  const email = searchParams.get("email") || "";

  // Six-cell OTP state — each cell holds exactly one character
  const [digits, setDigits]       = useState(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading]     = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState(false);

  // Countdown timer for the resend button
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN);
  const timerRef = useRef(null);

  // Refs for each digit input — used to move focus programmatically
  const inputRefs = useRef([]);

  // ── Countdown helpers ──────────────────────────────────────
  const startCountdown = useCallback(() => {
    clearInterval(timerRef.current);
    setSecondsLeft(RESEND_COOLDOWN);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }, []);

  // Start the timer when the page mounts (OTP was just sent by Register)
  useEffect(() => {
    startCountdown();
    return () => clearInterval(timerRef.current);
  }, [startCountdown]);

  // Auto-redirect to login 2 seconds after successful verification
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => navigate("/login"), 2000);
    return () => clearTimeout(t);
  }, [success, navigate]);

  // ── Digit input handlers ───────────────────────────────────
  const handleDigitChange = (index, value) => {
    // Accept only a single digit 0-9
    const digit = value.replace(/\D/, "").slice(-1);
    const next  = [...digits];
    next[index] = digit;
    setDigits(next);
    setError("");

    // Move focus to the next cell after a digit is entered
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        // Clear current cell
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        // Move back and clear the previous cell
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Support pasting a full 6-digit code
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    // Move focus to the last filled cell
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  // ── Verify OTP ─────────────────────────────────────────────
  const handleVerify = async (e) => {
    e.preventDefault();
    const otp = digits.join("");

    if (otp.length < OTP_LENGTH) {
      setError("Please enter all 6 digits.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await api.post("/auth/verify-email", { email, otp });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ─────────────────────────────────────────────
  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;

    setError("");
    setResending(true);

    try {
      await api.post("/auth/resend-verification", { email });
      setDigits(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
      startCountdown();
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  // ── Success screen ─────────────────────────────────────────
  if (success) {
    return (
      <div className="ve-page">
        <div className="ve-card">
          <div className="ve-success-icon">
            <FiCheckCircle size={40} aria-hidden="true" />
          </div>
          <h2 className="ve-success-title">Email verified!</h2>
          <p className="ve-success-desc">
            Your account is now active. Redirecting you to the login page…
          </p>
        </div>
        <p className="ve-copyright">Inventory Sales System &copy; 2026</p>
      </div>
    );
  }

  // ── Main screen ────────────────────────────────────────────
  return (
    <div className="ve-page">
      <div className="ve-card">

        {/* Brand */}
        <div className="ve-brand">
          <div className="brand-icon-wrapper">
            <FiPackage size={24} aria-hidden="true" />
          </div>
          <h1 className="ve-app-name">Inventory Sales System</h1>
        </div>

        {/* Header */}
        <div className="ve-header">
          <div className="ve-mail-icon">
            <FiMail size={22} aria-hidden="true" />
          </div>
          <h2 className="ve-title">Verify your email</h2>
          <p className="ve-subtitle">
            We sent a 6-digit code to{" "}
            <strong className="ve-email">{email || "your email address"}</strong>.
            Enter it below to activate your account.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="ve-error" role="alert">
            <FiAlertCircle size={15} aria-hidden="true" />
            {error}
          </div>
        )}

        {/* OTP form */}
        <form onSubmit={handleVerify} noValidate>
          <div className="ve-otp-row" onPaste={handlePaste}>
            {digits.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                className={`ve-otp-input${digit ? " ve-otp-input--filled" : ""}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(i, e)}
                aria-label={`Digit ${i + 1}`}
                autoFocus={i === 0}
                autoComplete="one-time-code"
              />
            ))}
          </div>

          <button
            className="ve-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Verifying…" : "Verify Email"}
          </button>
        </form>

        {/* Resend */}
        <div className="ve-resend-row">
          <span className="ve-resend-label">Didn't receive the code?</span>
          {secondsLeft > 0 ? (
            <span className="ve-countdown">
              Resend in {secondsLeft}s
            </span>
          ) : (
            <button
              className="ve-resend-btn"
              type="button"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? "Sending…" : "Resend code"}
            </button>
          )}
        </div>

        <p className="ve-footer">
          <Link to="/login" className="ve-link">Back to Sign In</Link>
        </p>

      </div>

      <p className="ve-copyright">Inventory Sales System &copy; 2026</p>
    </div>
  );
}

export default VerifyEmail;
