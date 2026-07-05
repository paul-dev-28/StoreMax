// ── Password Validation Rules ─────────────────────────────────
// Each rule has a test function and the message returned when it fails.
// Rules are evaluated in order — the first failure is returned immediately.
const RULES = [
  {
    test:    (p) => p.length >= 8,
    message: "Password must be at least 8 characters long.",
  },
  {
    test:    (p) => /[A-Z]/.test(p),
    message: "Password must contain at least one uppercase letter.",
  },
  {
    test:    (p) => /[a-z]/.test(p),
    message: "Password must contain at least one lowercase letter.",
  },
  {
    test:    (p) => /[0-9]/.test(p),
    message: "Password must contain at least one number.",
  },
  {
    test:    (p) => /[^A-Za-z0-9]/.test(p),
    message: "Password must contain at least one special character.",
  },
];

// ── validatePassword ──────────────────────────────────────────
// Validates a plain-text password against all rules above.
// Returns { valid: true } on success, or { valid: false, message }
// on the first failure so the caller can surface a single clear error.
const validatePassword = (password) => {
  for (const rule of RULES) {
    if (!rule.test(password)) {
      return { valid: false, message: rule.message };
    }
  }
  return { valid: true };
};

module.exports = { validatePassword };
