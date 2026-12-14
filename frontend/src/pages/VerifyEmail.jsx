import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { FiPackage, FiCheckCircle, FiAlertCircle, FiMail } from "react-icons/fi";
import api from "../services/api";

const OTP_LENGTH      = 6;
const RESEND_COOLDOWN = 60;

function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate       = useNavigate();

  const email = searchParams.get("email") || "";

  const [digits, setDigits]           = useState(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading]         = useState(false);
  const [resending, setResending]     = useState(false);
  const [error, setError]             = useState("");
  const [success, setSuccess]         = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN);

  const timerRef  = useRef(null);
  const inputRefs = useRef([]);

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

  useEffect(() => {
    startCountdown();
    return () => clearInterval(timerRef.current);
  }, [startCountdown]);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => navigate("/login"), 2000);
    return () => clearTimeout(t);
  }, [success, navigate]);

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

  const cardClass =
    "box-border w-full max-w-[420px] rounded-[20px] border border-[#e2e8f0] bg-white p-10 shadow-[0_0_0_1px_rgba(0,0,0,0.03),0_4px_6px_rgba(0,0,0,0.04),0_12px_24px_rgba(0,0,0,0.06)] max-[480px]:rounded-2xl max-[480px]:px-6 max-[480px]:py-8";

  if (success) {
    return (
      <div className="box-border flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] p-6 font-sans">
        <div className={cardClass}>
          <div className="mb-4 flex justify-center text-[#16a34a]">
            <FiCheckCircle size={40} aria-hidden="true" />
          </div>
          <h2 className="m-0 mb-2 text-center text-xl font-bold text-[#0f172a]">
            Email verified!
          </h2>
          <p className="m-0 text-center text-[0.9rem] leading-[1.6] text-[#64748b]">
            Your account is now active. Redirecting you to the login page…
          </p>
        </div>
        <p className="mt-8 text-center text-xs text-[#94a3b8]">
          StoreMax &copy; 2026
        </p>
      </div>
    );
  }

  return (
    <div className="box-border flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] p-6 font-sans">
      <div className={cardClass}>
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-4 flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-[#2563EB] shadow-[0_4px_12px_rgba(79,70,229,0.3)]">
            <FiPackage size={24} className="text-white" aria-hidden="true" />
          </div>
          <h1 className="m-0 mt-3 text-base font-bold tracking-[-0.015em] text-[#0f172a]">
            StoreMax
          </h1>
        </div>

        {/* Header */}
        <div className="mb-7 text-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#ede9fe] text-[#2563EB]">
            <FiMail size={22} aria-hidden="true" />
          </div>
          <h2 className="m-0 mb-2 text-xl font-bold tracking-[-0.015em] text-[#0f172a]">
            Verify your email
          </h2>
          <p className="m-0 text-sm leading-[1.6] text-[#64748b]">
            We sent a 6-digit code to{" "}
            <strong className="font-semibold break-all text-[#0f172a]">
              {email || "your email address"}
            </strong>
            . Enter it below to activate your account.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            className="mb-5 flex items-center gap-2 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-3 text-sm font-medium text-[#dc2626]"
            role="alert"
          >
            <FiAlertCircle size={15} aria-hidden="true" />
            {error}
          </div>
        )}

        {/* OTP form */}
        <form onSubmit={handleVerify} noValidate>
          <div className="mb-6 flex justify-center gap-2" onPaste={handlePaste}>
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
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(i, e)}
                aria-label={`Digit ${i + 1}`}
                autoFocus={i === 0}
                autoComplete="one-time-code"
              />
            ))}
          </div>

          <button
            className="flex w-full cursor-pointer items-center justify-center rounded-full border-none bg-[#2563EB] px-6 py-3 font-inherit text-[0.9375rem] font-semibold tracking-[-0.01em] text-white outline-none transition-all duration-[250ms] hover:not-disabled:scale-[1.01] hover:not-disabled:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transform-none motion-reduce:transition-none"
            type="submit"
            disabled={loading}
          >
            {loading ? "Verifying…" : "Verify Email"}
          </button>
        </form>

        {/* Resend */}
        <div className="mt-5 flex items-center justify-center gap-2 text-sm">
          <span className="text-[#64748b]">Didn't receive the code?</span>
          {secondsLeft > 0 ? (
            <span className="font-semibold text-[#2563EB] tabular-nums">
              Resend in {secondsLeft}s
            </span>
          ) : (
            <button
              className="cursor-pointer border-none bg-transparent p-0 font-inherit text-sm font-semibold text-[#2563EB] underline underline-offset-2 outline-none transition-colors duration-200 hover:not-disabled:text-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
              type="button"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? "Sending…" : "Resend code"}
            </button>
          )}
        </div>

        <p className="mt-6 text-center text-sm">
          <Link
            to="/login"
            className="font-medium text-[#2563EB] no-underline transition-colors duration-200 hover:text-[#2563EB] hover:underline"
          >
            Back to Sign In
          </Link>
        </p>
      </div>

      <p className="mt-8 text-center text-xs text-[#94a3b8]">
        StoreMax &copy; 2026
      </p>
    </div>
  );
}

export default VerifyEmail;