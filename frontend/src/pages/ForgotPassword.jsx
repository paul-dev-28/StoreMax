import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FiPackage,
  FiMail,
  FiLock,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowLeft,
} from "react-icons/fi";
import api from "../services/api";

const OTP_LENGTH = 6;

function OtpInput({ digits, onChange, onKeyDown, inputRefs, onPaste }) {
  return (
    <div className="mb-6 flex justify-center gap-2" onPaste={onPaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          className={`h-[56px] w-[48px] rounded-[10px] border-[1.5px] text-center text-[1.375rem] font-bold text-[#0f172a] caret-[#2563EB] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.12)] max-[480px]:h-[50px] max-[480px]:w-[42px] max-[480px]:text-xl ${
            digit
              ? "border-[#2563EB] bg-[#f5f3ff]"
              : "border-[#e2e8f0] bg-white"
          }`}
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

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep]                 = useState(1);
  const [email, setEmail]               = useState("");
  const [digits, setDigits]             = useState(Array(OTP_LENGTH).fill(""));
  const [newPassword, setNewPassword]   = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState("");
  const inputRefs                       = useRef([]);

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
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length < OTP_LENGTH) {
      setError("Please enter all 6 digits.");
      return;
    }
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

  const ErrorAlert = () =>
    error ? (
      <div
        className="mb-5 flex items-center gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-3 text-sm font-medium text-[#dc2626]"
        role="alert"
      >
        <FiAlertCircle size={15} aria-hidden="true" />
        {error}
      </div>
    ) : null;

  const steps = ["Email", "OTP", "Password"];

  const primaryBtnClass =
    "mt-5 flex w-full cursor-pointer items-center justify-center rounded-full border-none bg-[#2563EB] px-6 py-3 font-inherit text-[0.9375rem] font-semibold tracking-[-0.01em] text-white outline-none transition-all duration-[250ms] hover:not-disabled:scale-[1.01] hover:not-disabled:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transform-none motion-reduce:transition-none";

  const inputClass =
    "box-border w-full rounded-[10px] border border-[#e2e8f0] bg-white py-3 pr-3.5 pl-[2.625rem] font-inherit text-[0.9375rem] text-[#0f172a] outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-[#94a3b8] focus:border-[#2563EB] focus:shadow-[0_0_0_3px_rgba(79,70,229,0.1)]";

  return (
    <div className="box-border flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] p-6 font-sans">
      <div className="box-border w-full max-w-[420px] rounded-[20px] border border-[#e2e8f0] bg-white p-10 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_4px_6px_rgba(0,0,0,0.04),0_12px_24px_rgba(0,0,0,0.06)] max-[480px]:rounded-2xl max-[480px]:px-6 max-[480px]:py-8">
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-4 flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-[#2563EB] shadow-[0_4px_12px_rgba(79,70,229,0.3)]">
            <FiPackage size={24} className="text-white" aria-hidden="true" />
          </div>
          <h1 className="m-0 mt-3 text-base font-bold tracking-[-0.015em] text-[#0f172a]">
            StoreMax
          </h1>
        </div>

        {/* Step progress */}
        {step <= 3 && (
          <div
            className="mb-7 flex items-center justify-center gap-0"
            aria-label="Password reset progress"
          >
            {steps.map((label, i) => {
              const isActive = step === i + 1;
              const isDone   = step > i + 1;
              return (
                <div
                  key={i}
                  className={`relative flex flex-1 flex-col items-center gap-[0.35rem] after:absolute after:top-[14px] after:right-[calc(-50%+14px)] after:left-[calc(50%+14px)] after:z-0 after:h-px after:content-[''] last:after:hidden ${
                    isDone ? "after:bg-[#2563EB]" : "after:bg-[#e2e8f0]"
                  }`}
                >
                  <div
                    className={`relative z-[1] flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] text-xs font-semibold transition-colors duration-200 ${
                      isActive
                        ? "border-[#2563EB] bg-[#2563EB] text-white"
                        : isDone
                        ? "border-[#2563EB] bg-[#ede9fe] text-[#2563EB]"
                        : "border-[#e2e8f0] bg-[#f1f5f9] text-[#94a3b8]"
                    }`}
                  >
                    {isDone ? (
                      <FiCheckCircle size={12} aria-hidden="true" />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </div>
                  <span
                    className={`text-[0.6875rem] ${
                      isActive
                        ? "font-semibold text-[#2563EB]"
                        : isDone
                        ? "font-medium text-[#2563EB]"
                        : "font-medium text-[#94a3b8]"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Step 1: Email */}
        {step === 1 && (
          <>
            <div className="mb-6 text-center">
              <h2 className="m-0 mb-2 text-xl font-bold tracking-[-0.015em] text-[#0f172a]">
                Forgot password?
              </h2>
              <p className="m-0 text-sm leading-[1.6] text-[#64748b]">
                Enter the email address linked to your account and we'll send you a reset code.
              </p>
            </div>

            <ErrorAlert />

            <form onSubmit={handleSendOTP} noValidate>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="fp-email">
                  Email address
                </label>
                <div className="group relative">
                  <FiMail
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94a3b8] transition-colors duration-200 group-focus-within:text-[#2563EB]"
                    size={16}
                    aria-hidden="true"
                  />
                  <input
                    id="fp-email"
                    className={inputClass}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    required
                    autoComplete="email"
                    autoFocus
                  />
                </div>
              </div>

              <button className={primaryBtnClass} type="submit" disabled={loading}>
                {loading ? "Sending code…" : "Send Reset Code"}
              </button>
            </form>
          </>
        )}

        {/* Step 2: OTP */}
        {step === 2 && (
          <>
            <div className="mb-6 text-center">
              <h2 className="m-0 mb-2 text-xl font-bold tracking-[-0.015em] text-[#0f172a]">
                Enter reset code
              </h2>
              <p className="m-0 text-sm leading-[1.6] text-[#64748b]">
                We sent a 6-digit code to{" "}
                <strong className="font-semibold break-all text-[#0f172a]">{email}</strong>.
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

              <button className={primaryBtnClass} type="submit" disabled={loading}>
                {loading ? "Verifying…" : "Verify Code"}
              </button>
            </form>

            <button
              className="mt-4 inline-flex cursor-pointer items-center gap-[0.35rem] rounded border-none bg-transparent p-0 font-inherit text-[0.8125rem] font-medium text-[#64748b] outline-none transition-colors duration-200 hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              type="button"
              onClick={() => {
                setStep(1);
                setDigits(Array(OTP_LENGTH).fill(""));
                setError("");
              }}
            >
              <FiArrowLeft size={14} aria-hidden="true" />
              Use a different email
            </button>
          </>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <>
            <div className="mb-6 text-center">
              <h2 className="m-0 mb-2 text-xl font-bold tracking-[-0.015em] text-[#0f172a]">
                Set new password
              </h2>
              <p className="m-0 text-sm leading-[1.6] text-[#64748b]">
                Choose a strong password for your account.
              </p>
            </div>

            <ErrorAlert />

            <form onSubmit={handleResetPassword} noValidate>
              <div className="flex flex-col gap-1.5">
                <label className="text-[0.8125rem] font-medium text-[#374151]" htmlFor="fp-password">
                  New password
                </label>
                <div className="group relative">
                  <FiLock
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94a3b8] transition-colors duration-200 group-focus-within:text-[#2563EB]"
                    size={16}
                    aria-hidden="true"
                  />
                  <input
                    id="fp-password"
                    className={inputClass}
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 8 characters"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError("");
                    }}
                    required
                    autoComplete="new-password"
                    autoFocus
                  />
                </div>
              </div>

              <div className="mt-2.5 mb-0.5 flex cursor-pointer items-center gap-2 text-[0.8125rem] text-[#64748b] select-none">
                <input
                  id="fp-show-pw"
                  type="checkbox"
                  className="h-[15px] w-[15px] cursor-pointer accent-[#2563EB]"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                <label htmlFor="fp-show-pw" className="cursor-pointer">
                  Show password
                </label>
              </div>

              <button className={primaryBtnClass} type="submit" disabled={loading}>
                {loading ? "Saving…" : "Reset Password"}
              </button>
            </form>
          </>
        )}

        {/* Step 4: Success */}
        {step === 4 && (
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 text-[#16a34a]">
              <FiCheckCircle size={40} aria-hidden="true" />
            </div>
            <h2 className="m-0 mb-2 text-xl font-bold text-[#0f172a]">
              Password reset!
            </h2>
            <p className="m-0 text-[0.9rem] leading-[1.6] text-[#64748b]">
              Your password has been updated. You can now sign in with your new password.
            </p>
            <button
              className={primaryBtnClass}
              type="button"
              onClick={() => navigate("/login")}
            >
              Go to Sign In
            </button>
          </div>
        )}

        {/* Back to login */}
        {step <= 3 && (
          <p className="mt-6 text-center text-sm">
            <Link
              to="/login"
              className="font-medium text-[#2563EB] no-underline transition-colors duration-200 hover:text-[#4338ca] hover:underline"
            >
              Back to Sign In
            </Link>
          </p>
        )}
      </div>

      <p className="mt-8 text-center text-xs text-[#94a3b8]">
        StoreMax &copy; 2026
      </p>
    </div>
  );
}

export default ForgotPassword;