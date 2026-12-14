import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiBox,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
} from "react-icons/fi";
import axiosInstance from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setUnverifiedEmail("");
    setLoading(true);

    try {
      const res = await axiosInstance.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }
      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || "Failed to sign in.");
      if (data?.requiresVerify) {
        setUnverifiedEmail(data.email || email);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc] px-4 py-8">
      <div className="w-full max-w-[420px] rounded-3xl border border-[#e2e8f0] bg-white p-8 shadow-[0_10px_30px_rgba(15,23,42,0.06)] max-[480px]:p-6">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)]">
            <FiBox size={26} />
          </div>
          <h1 className="m-0 text-2xl font-bold tracking-[-0.02em] text-[#0f172a]">
            StoreMax
          </h1>
          <p className="m-0 mt-1.5 text-sm text-[#64748b]">
            Sign in to your account to continue.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-3 text-sm text-[#dc2626]">
            <FiAlertCircle size={17} className="mt-0.5 shrink-0" />
            <div className="flex-1">
              <span>{error}</span>
              {unverifiedEmail && (
                <button
                  type="button"
                  onClick={() =>
                    navigate("/verify-email", { state: { email: unverifiedEmail } })
                  }
                  className="ml-1.5 cursor-pointer border-none bg-transparent p-0 font-semibold text-[#2563EB] underline"
                >
                  Verify now
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#334155]">
              Email
            </label>
            <div className="relative">
              <FiMail
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-[#e2e8f0] bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#0f172a] outline-none transition-colors focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium text-[#334155]">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-[#2563EB] no-underline hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <FiLock
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-xl border border-[#e2e8f0] bg-white py-2.5 pr-10 pl-10 text-sm text-[#0f172a] outline-none transition-colors focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer border-none bg-transparent p-1 text-[#94a3b8] transition-colors hover:text-[#475569]"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full cursor-pointer rounded-full border-none bg-[#2563EB] py-3 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(37,99,235,0.28)] transition-colors hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="m-0 mt-6 text-center text-sm text-[#64748b]">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#2563EB] no-underline hover:underline"
          >
            Create Account
          </Link>
        </p>
      </div>

      <p className="mt-6 text-xs text-[#94a3b8]">StoreMax © 2026</p>
    </div>
  );
}