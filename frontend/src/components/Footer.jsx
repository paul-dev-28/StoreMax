function Footer() {
  return (
    <footer className="w-full border-t border-[#e2e8f0] bg-white">
      <div className="mx-auto flex min-h-[70px] max-w-[1280px] items-center justify-between px-10 max-[640px]:h-auto max-[640px]:flex-col max-[640px]:justify-center max-[640px]:gap-2 max-[640px]:px-6 max-[640px]:py-4 max-[640px]:text-center">
        {/* Left spacer to balance the Connected section */}
        <div className="w-[120px] shrink-0 max-[640px]:hidden" />

        {/* Center */}
        <div className="flex-1 text-center">
          <p className="m-0 whitespace-nowrap text-[0.85rem] text-[#64748b] max-[640px]:whitespace-normal">
            &copy; 2026 StoreMax. All rights reserved.
          </p>

          <div className="mt-[0.35rem] flex items-center justify-center gap-3">
            <a
              href="/privacy-policy"
              className="text-[0.82rem] font-medium text-[#64748b] no-underline transition-colors duration-200 hover:text-[#2563EB]"
            >
              Privacy Policy
            </a>
            <span className="text-[#cbd5e1]">•</span>
            <a
              href="mailto:storemax.support@gmail.com?subject=StoreMax%20Support"
              className="text-[0.82rem] font-medium text-[#64748b] no-underline transition-colors duration-200 hover:text-[#2563EB]"
            >
              Contact
            </a>
          </div>
        </div>

        {/* Right */}
        <div className="flex shrink-0 items-center gap-2">
          <span
            className="h-2 w-2 shrink-0 rounded-full bg-[#22c55e]"
            aria-hidden="true"
          />
          <span className="text-[0.85rem] font-medium text-[#64748b]">
            Connected
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;