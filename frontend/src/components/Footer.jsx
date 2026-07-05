import "./Footer.css";

// ── Footer ────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Left spacer to balance the Connected section */}
        <div className="footer-spacer" />

        {/* Center */}
        <div className="footer-center">
          <p className="footer-copy">
            &copy; 2026 StoreMax Management Systems. All rights reserved.
          </p>

          <div className="footer-links">
            <a href="/privacy-policy">Privacy Policy</a>
            <span className="footer-divider">•</span>
            <a
              href="mailto:storemax.support@gmail.com?subject=StoreMax%20Support"
            >
              Contact
            </a>
          </div>
        </div>

        {/* Right */}
        <div className="footer-status">
          <span className="footer-status-dot" aria-hidden="true" />
          <span className="footer-status-text">Connected</span>
        </div>

      </div>
    </footer>
  );
}

export default Footer;