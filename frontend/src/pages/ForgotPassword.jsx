import { useState, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FiPackage, FiMail, FiLock, FiAlertCircle,
  FiCheckCircle, FiArrowLeft,
} from "react-icons/fi";
import api from "../services/api";
import "./ForgotPassword.css";

const OTP_LENGTH = 6;

// ── OTP Digit Row ─────────────────────────────────────────────
// Reuses the same individual-cell pattern as VerifyEmail.jsx
// so the two OTP screens feel identical.
function OtpInput({ digits, onChange, onKeyDown, inputRefs, onPaste }) {
  return (
    <div className="fp-otp-row" onPaste={onPaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { inputRefs.current[i] = el; }}
          className={`fp-otp-input${digit ? " fp-otp-input--filled" : ""}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => onChange(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          aria-label={`Digit ${i + 1}`}
          autoFocus={i === 0}
          autoComplete="one-time-code"
        />
      ))}
    </div>
  );
}

// ── ForgotPassword ────────────────────────────────────────────
function ForgotPassword() {
  const navigate = useNavigate();

  // step 1 = email entry, 2 = OTP entry, 3 = new password, 4 = success
  const [step, setStep]             = useState(1);

  // Values carried forward across steps
  const [email, setEmail]           = useState("");
  const [digits, setDigits]         = useState(Array(OTP_LENGTH).fill(""));
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // UI state
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const inputRefs                   = useRef([]);

  // ── OTP handlers ─────────────────────────────────────────────
  const handleDigitChange = (index, value) => {
    const digit = value.replace(/\D/, "").slice(-1);
    const next  = [...digits];
    next[index] = digit;
    setDigits(next);
    setError("");
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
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

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  // ── Step 1 — Send OTP to email ───────────────────────────────
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) { setError("Please enter your email address."); return; }
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      // Server always responds 200 (prevents email enumeration).
      // Move to OTP entry regardless.
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2 — Verify OTP ──────────────────────────────────────
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length < OTP_LENGTH) { setError("Please enter all 6 digits."); return; }
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/verify-reset-otp", { email, otp });
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 3 — Set new password ────────────────────────────────
  const handleResetPassword = async (e) => {
    e.preventDefault();
    const otp = digits.join("");
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { email, otp, newPassword });
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.message || "Password reset failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Error alert ──────────────────────────────────────────────
  const ErrorAlert = () =>
    error ? (
      <div className="fp-error" role="alert">
        <FiAlertCircle size={15} aria-hidden="true" />
        {error}
      </div>
    ) : null;

  // ── Step indicators ──────────────────────────────────────────
  const steps = ["Email", "OTP", "Password"];

  return (
    <div className="fp-page">
      <div className="fp-card">

        {/* Brand */}
        <div className="fp-brand">
          <div className="brand-icon-wrapper">
            <FiPackage size={24} aria-hidden="true" />
          </div>
          <h1 className="fp-app-name">Inventory Sales System</h1>
        </div>

        {/* Step progress — shown for steps 1–3 */}
        {step <= 3 && (
          <div className="fp-steps" aria-label="Password reset progress">
            {steps.map((label, i) => (
              <div
                key={i}
                className={`fp-step${step === i + 1 ? " fp-step--active" : ""}${step > i + 1 ? " fp-step--done" : ""}`}
              >
                <div className="fp-step-dot">
                  {step > i + 1
                    ? <FiCheckCircle size={12} aria-hidden="true" />
                    : <span>{i + 1}</span>
                  }
                </div>
                <span className="fp-step-label">{label}</span>
              </div>
            ))}
          </div>
        )}

        {/* ── Step 1: Email ──────────────────────────────── */}
        {step === 1 && (
          <>
            <div className="fp-header">
              <h2 className="fp-title">Forgot password?</h2>
              <p className="fp-subtitle">
                Enter the email address linked to your account and we'll send you a reset code.
              </p>
            </div>

            <ErrorAlert />

            <form onSubmit={handleSendOTP} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="fp-email">Email address</label>
                <div className="input-wrapper">
                  <FiMail className="input-icon" size={16} aria-hidden="true" />
                  <input
                    id="fp-email"
                    className="fp-input"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    required
                    autoComplete="email"
                    autoFocus
                  />
                </div>
              </div>

              <button className="fp-btn" type="submit" disabled={loading}>
                {loading ? "Sending code…" : "Send Reset Code"}
              </button>
            </form>
          </>
        )}

        {/* ── Step 2: OTP ────────────────────────────────── */}
        {step === 2 && (
          <>
            <div className="fp-header">
              <h2 className="fp-title">Enter reset code</h2>
              <p className="fp-subtitle">
                We sent a 6-digit code to <strong className="fp-email">{email}</strong>.
                Enter it below to continue.
              </p>
            </div>

            <ErrorAlert />

            <form onSubmit={handleVerifyOTP} noValidate>
              <OtpInput
                digits={digits}
                onChange={handleDigitChange}
                onKeyDown={handleDigitKeyDown}
                inputRefs={inputRefs}
                onPaste={handlePaste}
              />

              <button className="fp-btn" type="submit" disabled={loading}>
                {loading ? "Verifying…" : "Verify Code"}
              </button>
            </form>

            <button
              className="fp-back-btn"
              type="button"
              onClick={() => { setStep(1); setDigits(Array(OTP_LENGTH).fill("")); setError(""); }}
            >
              <FiArrowLeft size={14} aria-hidden="true" />
              Use a different email
            </button>
          </>
        )}

        {/* ── Step 3: New Password ────────────────────────── */}
        {step === 3 && (
          <>
            <div className="fp-header">
              <h2 className="fp-title">Set new password</h2>
              <p className="fp-subtitle">
                Choose a strong password for your account.
              </p>
            </div>

            <ErrorAlert />

            <form onSubmit={handleResetPassword} noValidate>
              <div className="form-field">
                <label className="form-label" htmlFor="fp-password">New password</label>
                <div className="input-wrapper">
                  <FiLock className="input-icon" size={16} aria-hidden="true" />
                  <input
                    id="fp-password"
                    className="fp-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                    required
                    autoComplete="new-password"
                    autoFocus
                  />
                </div>
              </div>

              <div className="fp-show-password">
                <input
                  id="fp-show-pw"
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                <label htmlFor="fp-show-pw">Show password</label>
              </div>

              <button className="fp-btn" type="submit" disabled={loading}>
                {loading ? "Saving…" : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {/* ── Step 4: Success ────────────────────────────── */}
        {step === 4 && (
          <div className="fp-success">
            <div className="fp-success-icon">
              <FiCheckCircle size={40} aria-hidden="true" />
            </div>
            <h2 className="fp-success-title">Password reset!</h2>
            <p className="fp-success-desc">
              Your password has been updated. You can now sign in with your new password.
            </p>
            <button
              className="fp-btn"
              type="button"
              onClick={() => navigate("/login")}
            >
              Go to Sign In
            </button>
          </div>
        )}

        {/* Back to login — shown on all steps except success */}
        {step <= 3 && (
          <p className="fp-footer">
            <Link to="/login" className="fp-link">Back to Sign In</Link>
          </p>
        )}

      </div>

      <p className="fp-copyright">Inventory Sales System &copy; 2026</p>
    </div>
  );
}

export default ForgotPassword;
