import { Link, useNavigate, useLocation } from "react-router-dom";

const NAV_LINKS = [
  { to: "/dashboard",   label: "Home"        },
  { to: "/products",    label: "Products"    },
  { to: "/customers",   label: "Customers"   },
  { to: "/create-sale", label: "Sales" },
];

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  return (
    <nav
      className="sticky top-0 z-[1000] box-border h-[72px] w-full border-b border-[#e5e7eb] bg-white font-sans shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] max-[900px]:h-auto"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto box-border flex h-full max-w-[1300px] items-center px-10 max-[900px]:flex-wrap max-[900px]:gap-[0.6rem] max-[900px]:px-6 max-[900px]:py-3.5 max-[480px]:px-4 max-[480px]:py-3">
        {/* Brand */}
        <Link
          to="/dashboard"
          className="flex min-w-0 flex-1 items-center gap-2 text-[#0f172a] no-underline"
        >
          <svg
            className="shrink-0 text-[#2563EB]"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
          <span className="truncate text-[0.9375rem] font-semibold tracking-[-0.015em] text-[#0f172a] max-[480px]:text-[0.8125rem]">
            StoreMax
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-[0.2rem] max-[900px]:order-3 max-[900px]:flex-[0_0_100%] max-[900px]:flex-wrap max-[900px]:gap-[0.3rem] max-[900px]:pb-1">
          {NAV_LINKS.map(({ to, label }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`inline-flex items-center whitespace-nowrap rounded-full border border-transparent px-[0.9rem] py-[0.45rem] text-sm no-underline outline-none transition-all duration-[250ms] ease-in-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] motion-reduce:transform-none motion-reduce:transition-none max-[480px]:px-3 max-[480px]:py-[0.4rem] max-[480px]:text-[0.8125rem] ${
                  isActive
                    ? "bg-[#2563EB] font-semibold text-white hover:scale-[1.02] hover:bg-[#2563EB] hover:text-white hover:shadow-[0_2px_8px_rgba(79,70,229,0.14)]"
                    : "font-medium text-[#4b5563] hover:scale-[1.02] hover:bg-[#DBEAFE] hover:text-[#2563EB] hover:shadow-[0_2px_8px_rgba(79,70,229,0.14)]"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Logout */}
        <div className="flex flex-1 items-center justify-end max-[900px]:flex-none">
          <button
            className="inline-flex cursor-pointer items-center whitespace-nowrap rounded-full border border-[#d1d5db] bg-transparent px-[1.1rem] py-[0.45rem] font-sans text-sm font-medium text-[#374151] outline-none transition-all duration-[250ms] ease-in-out hover:scale-[1.02] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#dc2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc2626] motion-reduce:transform-none motion-reduce:transition-none max-[480px]:px-[0.85rem] max-[480px]:py-[0.4rem] max-[480px]:text-[0.8125rem]"
            onClick={handleLogout}
            aria-label="Log out of your account"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;