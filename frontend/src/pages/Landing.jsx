import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { FiBox } from "react-icons/fi";

const PREVIEW_TABS = [
  { id: "analytics", label: "Daily Numbers" },
  { id: "pos", label: "Quick Billing" },
  { id: "alerts", label: "Low-Stock Watch" },
];

const CAPABILITY_ROWS = [
  {
    area: "Sales & Profit",
    feature: "Category & Revenue Breakdown",
    automation: "Compares stock value held against cash brought in by each category",
    outcome: "Spot dead stock early and see what actually pays the rent",
  },
  {
    area: "Billing & POS",
    feature: "Multi-Item Checkout",
    automation: "Deducts billed units from shelf stock the moment a sale is saved",
    outcome: "Zero double entry and no negative stock surprises",
  },
  {
    area: "Invoicing",
    feature: "Instant Digital Invoices",
    automation: "Generates a clean, itemized invoice record for every completed bill",
    outcome: "Ready to view, share, or print whenever a buyer asks",
  },
  {
    area: "Stock Control",
    feature: "Low-Stock Watchlist",
    automation: "Flags any product dipping below 10 units right on your dashboard",
    outcome: "Call your supplier before shelves go empty",
  },
  {
    area: "Customers",
    feature: "Buyer Purchase Ledger",
    automation: "Links every order and invoice to the buyer's profile automatically",
    outcome: "See repeat buyers, order frequency, and lifetime spend in one click",
  },
  {
    area: "Margins",
    feature: "Cost vs. Selling Valuation",
    automation: "Tracks purchase price alongside retail price across all active SKUs",
    outcome: "Know your true inventory value without manual spreadsheets",
  },
];

const USE_CASES = [
  {
    id: "retail",
    label: "Retail & Kirana Stores",
    headline: "No more tallying registers at 10 PM or guessing what's left on the shelf.",
    description:
      "Bill walk-in customers fast, let your stock counts adjust on their own, and see exactly how much you made before closing the shutter.",
    highlights: [
      "Shelf counts drop the second a bill is saved",
      "Heads-up before fast-selling items hit zero",
      "Clear view of today's sales total and order count",
    ],
    ruleTag: "Stock Sync",
    ruleValue: "Auto-deducts on save",
    ruleNote: "Zero manual register updates at closing time",
  },
  {
    id: "wholesale",
    label: "Wholesale & Distributors",
    headline: "Keep track of bulk orders, regular buyers, and real margins in one place.",
    description:
      "See which clients order every week, send clean itemized bills without typing them twice, and spot stock that has been sitting around too long.",
    highlights: [
      "Full order history and total spend for every buyer",
      "Know what you paid vs. what you're selling for",
      "Ready-to-share itemized invoices on every order",
    ],
    ruleTag: "Ledger & Billing",
    ruleValue: "1-click invoice",
    ruleNote: "Linked automatically to every buyer's profile",
  },
  {
    id: "boutique",
    label: "Clothing & D2C Shops",
    headline: "See which collections actually pay the rent—and which ones don't.",
    description:
      "Compare how much stock you're holding in each category against what's actually bringing in money, and keep tabs on your best repeat shoppers.",
    highlights: [
      "Side-by-side view of stock count vs. category sales",
      "Spot top sellers and slow movers without spreadsheets",
      "Complete purchase trail for every repeat customer",
    ],
    ruleTag: "Category Split",
    ruleValue: "Stock vs. revenue",
    ruleNote: "Identify slow-moving items before over-ordering",
  },
  {
    id: "electronics",
    label: "Electronics & Hardware",
    headline: "Never promise a customer an item you already sold yesterday.",
    description:
      "Keep tight control over high-value parts and devices, block accidental over-billing, and pull up any past invoice in seconds when someone comes back for warranty.",
    highlights: [
      "Blocks billing if stock isn't actually available",
      "Every invoice stays linked to the buyer's profile",
      "Live cost value vs. retail value of your entire shelf",
    ],
    ruleTag: "Over-Sell Guard",
    ruleValue: "Strict stock check",
    ruleNote: "Prevents billing more units than you actually hold",
  },
];

const WORKFLOW_STEPS = [
  {
    title: "Put your items in",
    desc: "Add what you sell with your buying cost, selling price, category, and current stock count.",
  },
  {
    title: "Bill customers in seconds",
    desc: "Pick a customer, add items to the bill, and hit save. Stock updates and the invoice is ready right away.",
  },
  {
    title: "Restock before you run dry",
    desc: "Check what's selling best, who your top buyers are, and which items need a reorder today.",
  },
];

export default function Landing() {
  const token = localStorage.getItem("token");
  const [previewTab, setPreviewTab] = useState("analytics");
  const [activeCase, setActiveCase] = useState(USE_CASES[0]);

  if (token) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] selection:bg-[#2563EB] selection:text-white">
      <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-3.5 max-[640px]:px-4">
          <Link to="/" className="flex items-center gap-2.5 no-underline">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-[0_4px_12px_rgba(37,99,235,0.25)]">
              <FiBox size={18} />
            </div>
            <span className="text-lg font-bold tracking-[-0.025em] text-[#0f172a]">
              StoreMax
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#475569] md:flex">
            <a href="#preview" className="no-underline transition-colors hover:text-[#0f172a]">
              Product Tour
            </a>
            <a href="#features" className="no-underline transition-colors hover:text-[#0f172a]">
              Capabilities
            </a>
            <a href="#workflow" className="no-underline transition-colors hover:text-[#0f172a]">
              How It Works
            </a>
            <a href="#use-cases" className="no-underline transition-colors hover:text-[#0f172a]">
              Who It&apos;s For
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-[#475569] no-underline transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white no-underline shadow-[0_4px_12px_rgba(37,99,235,0.24)] transition-colors hover:bg-[#1d4ed8]"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[920px] px-6 pt-18 pb-14 text-center max-[640px]:px-4 max-[640px]:pt-12">
        <div className="inline-flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#334155]">
          <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
          Built for shopkeepers, wholesalers &amp; growing businesses
        </div>

        <h1 className="mx-auto mt-6 max-w-[760px] text-[3rem] leading-[1.12] font-extrabold tracking-[-0.035em] text-[#0f172a] max-[768px]:text-[2.3rem] max-[480px]:text-[1.9rem]">
          Know what&apos;s in stock,{" "}
          <span className="text-[#2563EB]">bill faster &amp; track every rupee</span>{" "}
          without messy notebooks.
        </h1>

        <p className="mx-auto mt-5 max-w-[610px] text-[1.02rem] leading-relaxed text-[#64748b] max-[640px]:text-sm">
          Most shop owners juggle paper registers, scattered Excel sheets, and
          guesswork. StoreMax puts your products, customer bills, low-stock
          warnings, and daily sales numbers on one clean screen.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white no-underline shadow-[0_6px_18px_rgba(37,99,235,0.26)] transition-colors hover:bg-[#1d4ed8]"
          >
            Start your store for free →
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-[#cbd5e1] bg-white px-6 py-3.5 text-sm font-semibold text-[#0f172a] no-underline transition-colors hover:bg-[#f1f5f9]"
          >
            Open existing store
          </Link>
        </div>
      </section>

      <section id="preview" className="mx-auto max-w-[1140px] px-6 pb-20 max-[640px]:px-4">
        <div className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_16px_44px_rgba(15,23,42,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2e8f0] bg-[#f8fafc] px-6 py-3.5 max-[640px]:px-4">
            <div className="flex flex-wrap items-center gap-2">
              {PREVIEW_TABS.map(({ id, label }) => {
                const active = previewTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPreviewTab(id)}
                    className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#0f172a] bg-[#0f172a] text-white"
                        : "border-[#e2e8f0] bg-white text-[#475569] hover:border-[#cbd5e1] hover:text-[#0f172a]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-medium text-[#64748b]">
              Interactive Workspace Preview
            </span>
          </div>

          <div className="p-6 max-[640px]:p-4">
            {previewTab === "analytics" && (
              <div>
                <div className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2">
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                    <p className="m-0 text-xs font-medium text-[#64748b]">Total Sales</p>
                    <p className="m-0 mt-1.5 text-2xl font-bold tabular-nums text-[#0f172a]">
                      ₹4,82,950
                    </p>
                    <span className="mt-1 inline-block text-xs font-medium text-[#2563EB]">
                      +18.4% vs last month
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                    <p className="m-0 text-xs font-medium text-[#64748b]">Bills Created</p>
                    <p className="m-0 mt-1.5 text-2xl font-bold tabular-nums text-[#0f172a]">
                      1,248
                    </p>
                    <span className="mt-1 inline-block text-xs text-[#64748b]">
                      Avg. bill ₹3,870
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                    <p className="m-0 text-xs font-medium text-[#64748b]">Items Listed</p>
                    <p className="m-0 mt-1.5 text-2xl font-bold tabular-nums text-[#0f172a]">
                      342
                    </p>
                    <span className="mt-1 inline-block text-xs text-[#64748b]">
                      Across 8 categories
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2]/70 p-4">
                    <p className="m-0 text-xs font-medium text-[#b91c1c]">Running Low</p>
                    <p className="m-0 mt-1.5 text-2xl font-bold tabular-nums text-[#dc2626]">
                      3
                    </p>
                    <span className="mt-1 inline-block text-xs font-medium text-[#b91c1c]">
                      Under 10 left in stock
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-[1.5fr_1fr] gap-5 max-[820px]:grid-cols-1">
                  <div className="rounded-xl border border-[#e2e8f0] p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0f172a]">
                        Monthly Sales Trend
                      </span>
                      <span className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-0.5 text-xs font-medium text-[#475569]">
                        Past 7 Months
                      </span>
                    </div>
                    <div className="flex h-36 items-end gap-3 pt-4">
                      {[42, 58, 51, 74, 68, 86, 100].map((height, idx) => (
                        <div key={idx} className="flex flex-1 flex-col items-center gap-2">
                          <div
                            style={{ height: `${height}%` }}
                            className={`w-full rounded-t-md ${
                              idx === 6 ? "bg-[#2563EB]" : "bg-[#cbd5e1]"
                            }`}
                          />
                          <span className="text-[11px] font-medium text-[#64748b]">
                            {["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][idx]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#e2e8f0] p-5">
                    <span className="text-sm font-bold text-[#0f172a]">
                      Best Sellers
                    </span>
                    <div className="mt-4 space-y-2.5">
                      {[
                        { name: "Wireless Mechanical Keyboard", sold: "148 sold", rev: "₹1,33,200" },
                        { name: "USB-C 65W GaN Charger", sold: "210 sold", rev: "₹1,05,000" },
                        { name: "27\" IPS Monitor Stand", sold: "84 sold", rev: "₹75,600" },
                      ].map((item) => (
                        <div
                          key={item.name}
                          className="flex items-center justify-between rounded-lg border border-[#f1f5f9] bg-[#f8fafc] px-3.5 py-2.5"
                        >
                          <div>
                            <p className="m-0 text-xs font-semibold text-[#0f172a]">{item.name}</p>
                            <p className="m-0 text-[11px] text-[#64748b]">{item.sold}</p>
                          </div>
                          <span className="text-xs font-bold tabular-nums text-[#0f172a]">
                            {item.rev}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {previewTab === "pos" && (
              <div className="grid grid-cols-[1.4fr_1fr] gap-5 max-[820px]:grid-cols-1">
                <div className="rounded-xl border border-[#e2e8f0] p-5">
                  <p className="m-0 text-sm font-bold text-[#0f172a]">
                    New Bill — Buyer: Aarav Enterprises
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {[
                      { sku: "Wireless Mechanical Keyboard", qty: 2, price: "₹4,500", total: "₹9,000" },
                      { sku: "USB-C 65W GaN Charger", qty: 5, price: "₹1,200", total: "₹6,000" },
                      { sku: "Ergonomic Desk Mat XL", qty: 3, price: "₹850", total: "₹2,550" },
                    ].map((line) => (
                      <div
                        key={line.sku}
                        className="flex items-center justify-between rounded-lg border border-[#f1f5f9] bg-[#f8fafc] px-4 py-3"
                      >
                        <div>
                          <p className="m-0 text-xs font-semibold text-[#0f172a]">{line.sku}</p>
                          <p className="m-0 text-[11px] text-[#64748b]">
                            {line.qty} × {line.price}
                          </p>
                        </div>
                        <span className="text-sm font-bold tabular-nums text-[#0f172a]">
                          {line.total}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-5">
                  <div>
                    <span className="rounded-md border border-[#e2e8f0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#334155]">
                      Invoice #INV-2026-084
                    </span>
                    <div className="mt-4 space-y-2.5 text-xs text-[#475569]">
                      <div className="flex justify-between">
                        <span>Total Units</span>
                        <strong className="text-[#0f172a]">10 pcs</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Stock Check</span>
                        <strong className="text-[#0f172a]">Verified in stock</strong>
                      </div>
                      <div className="flex justify-between border-t border-[#e2e8f0] pt-3 text-base font-bold text-[#0f172a]">
                        <span>Bill Total</span>
                        <span className="tabular-nums text-[#2563EB]">₹17,550</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to="/register"
                    className="mt-5 block rounded-lg bg-[#2563EB] py-2.5 text-center text-xs font-semibold text-white no-underline hover:bg-[#1d4ed8]"
                  >
                    Create Your First Real Bill →
                  </Link>
                </div>
              </div>
            )}

            {previewTab === "alerts" && (
              <div className="space-y-3">
                {[
                  { name: "Thermal Receipt Paper Roll (80mm)", cat: "Consumables", left: 2 },
                  { name: "Barcode Scanner Wireless Pro", cat: "Hardware", left: 4 },
                  { name: "USB-C Hub 7-in-1 Adapter", cat: "Accessories", left: 7 },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-5 py-3.5"
                  >
                    <div>
                      <p className="m-0 text-sm font-semibold text-[#0f172a]">{item.name}</p>
                      <p className="m-0 text-xs text-[#64748b]">Category: {item.cat}</p>
                    </div>
                    <span className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-1 text-xs font-bold tabular-nums text-[#dc2626]">
                      Only {item.left} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-[1140px] px-6 pb-20 max-[640px]:px-4">
        <div className="mx-auto mb-10 max-w-[620px] text-center">
          <span className="text-xs font-bold tracking-wider text-[#2563EB] uppercase">
            What You Get
          </span>
          <h2 className="m-0 mt-2 text-3xl font-bold tracking-[-0.025em] text-[#0f172a] max-[640px]:text-2xl">
            Practical tools for running a real shop.
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#e2e8f0] bg-white">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-xs font-semibold tracking-wider text-[#475569] uppercase">
                <th className="px-6 py-4">Area</th>
                <th className="px-6 py-4">Feature</th>
                <th className="px-6 py-4">What Happens Automatically</th>
                <th className="px-6 py-4">Why It Matters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {CAPABILITY_ROWS.map((row) => (
                <tr key={row.feature} className="transition-colors hover:bg-[#f8fafc]/70">
                  <td className="px-6 py-4 align-top">
                    <span className="inline-block rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1 text-xs font-semibold text-[#0f172a]">
                      {row.area}
                    </span>
                  </td>
                  <td className="px-6 py-4 align-top font-semibold text-[#0f172a]">
                    {row.feature}
                  </td>
                  <td className="px-6 py-4 align-top text-[#475569]">
                    {row.automation}
                  </td>
                  <td className="px-6 py-4 align-top text-[#64748b]">
                    {row.outcome}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="workflow" className="border-y border-[#e2e8f0] bg-white py-20">
        <div className="mx-auto max-w-[1140px] px-6 max-[640px]:px-4">
          <div className="mx-auto mb-12 max-w-[600px] text-center">
            <span className="text-xs font-bold tracking-wider text-[#2563EB] uppercase">
              Simple Setup
            </span>
            <h2 className="m-0 mt-2 text-3xl font-bold tracking-[-0.025em] text-[#0f172a] max-[640px]:text-2xl">
              Up and running in three straightforward steps
            </h2>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-4 max-[900px]:grid-cols-1">
            {WORKFLOW_STEPS.map(({ title, desc }, index) => (
              <div key={title} className="contents">
                <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-7">
                  <h3 className="m-0 text-lg font-bold text-[#0f172a]">{title}</h3>
                  <p className="m-0 mt-2.5 text-sm leading-relaxed text-[#64748b]">{desc}</p>
                </div>

                {index < WORKFLOW_STEPS.length - 1 && (
                  <div className="flex items-center justify-center text-xl font-bold text-[#2563EB] max-[900px]:py-1">
                    <span className="max-[900px]:hidden">→</span>
                    <span className="hidden max-[900px]:inline">↓</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="use-cases" className="mx-auto max-w-[1140px] px-6 py-20 max-[640px]:px-4">
        <div className="mx-auto mb-8 max-w-[620px] text-center">
          <span className="text-xs font-bold tracking-wider text-[#2563EB] uppercase">
            Who Uses StoreMax
          </span>
          <h2 className="m-0 mt-2 text-3xl font-bold tracking-[-0.025em] text-[#0f172a] max-[640px]:text-2xl">
            Built for people who move physical goods every day
          </h2>
        </div>

        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {USE_CASES.map((item) => {
            const active = activeCase.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveCase(item)}
                className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#0f172a] bg-[#0f172a] text-white"
                    : "border-[#e2e8f0] bg-white text-[#475569] hover:border-[#cbd5e1] hover:text-[#0f172a]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-[1.6fr_1fr] items-center gap-8 rounded-2xl border border-[#e2e8f0] bg-white p-8 max-[860px]:grid-cols-1 max-[640px]:p-6">
          <div>
            <span className="inline-block rounded-md border border-[#dbeafe] bg-[#eff6ff] px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
              {activeCase.label}
            </span>
            <h3 className="m-0 mt-3 text-2xl font-bold tracking-[-0.02em] text-[#0f172a] max-[640px]:text-xl">
              {activeCase.headline}
            </h3>
            <p className="m-0 mt-2.5 text-sm leading-relaxed text-[#64748b]">
              {activeCase.description}
            </p>
            <ul className="mt-5 list-none space-y-2.5 p-0">
              {activeCase.highlights.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#334155]"
                >
                  <span className="text-xs font-bold text-[#2563EB]">✓</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-6">
            <span className="text-xs font-semibold tracking-wider text-[#64748b] uppercase">
              {activeCase.ruleTag}
            </span>
            <p className="m-0 mt-2.5 text-2xl font-extrabold tracking-[-0.02em] text-[#0f172a]">
              {activeCase.ruleValue}
            </p>
            <p className="m-0 mt-1.5 text-xs leading-relaxed text-[#64748b]">
              {activeCase.ruleNote}
            </p>
            <Link
              to="/register"
              className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white no-underline hover:bg-[#1d4ed8]"
            >
              Try It For Your Store →
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1140px] px-6 pb-20 max-[640px]:px-4">
        <div className="rounded-2xl bg-[#0f172a] px-8 py-14 text-center text-white max-[640px]:px-5">
          <div className="mx-auto max-w-[600px]">
            <div className="mx-auto mb-4 inline-block rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-1 text-xs font-medium text-slate-300">
              Email-verified accounts · Cloud saved
            </div>
            <h2 className="m-0 text-3xl font-bold tracking-[-0.025em] max-[640px]:text-2xl">
              Ready to ditch the paper register?
            </h2>
            <p className="m-0 mt-3 text-sm leading-relaxed text-slate-400">
              Set up your StoreMax account in under a minute and keep your
              stock, bills, and regular customers organized from anywhere.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#1d4ed8]"
              >
                Create Free Account →
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border border-slate-700 bg-transparent px-6 py-3.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-slate-800"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="text-white">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="w-full cursor-pointer border-none bg-[#1e293b] py-3.5 text-center text-xs font-semibold tracking-wide text-slate-200 transition-colors hover:bg-[#334155]"
        >
          Back to top
        </button>

        <div className="bg-[#0f172a] pt-12 pb-10">
          <div className="mx-auto grid max-w-[1140px] grid-cols-4 gap-8 px-6 max-[860px]:grid-cols-2 max-[480px]:grid-cols-1 max-[640px]:px-4">
            <div>
              <h4 className="m-0 mb-3.5 text-sm font-bold text-white">
                About StoreMax
              </h4>
              <ul className="m-0 list-none space-y-2.5 p-0 text-xs text-slate-300">
                <li>
                  <a href="#preview" className="text-slate-300 no-underline hover:underline">
                    Product Tour
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-slate-300 no-underline hover:underline">
                    What It Does
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="text-slate-300 no-underline hover:underline">
                    How Setup Works
                  </a>
                </li>
                <li>
                  <a href="#use-cases" className="text-slate-300 no-underline hover:underline">
                    Shops We Serve
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="m-0 mb-3.5 text-sm font-bold text-white">
                Inside Your Store
              </h4>
              <ul className="m-0 list-none space-y-2.5 p-0 text-xs text-slate-300">
                <li>
                  <a href="#features" className="text-slate-300 no-underline hover:underline">
                    Live Stock Tracking
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-slate-300 no-underline hover:underline">
                    Quick Customer Billing
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-slate-300 no-underline hover:underline">
                    Low-Stock Warnings
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-slate-300 no-underline hover:underline">
                    Customer Order History
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-slate-300 no-underline hover:underline">
                    Printable Digital Invoices
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="m-0 mb-3.5 text-sm font-bold text-white">
                Built For
              </h4>
              <ul className="m-0 list-none space-y-2.5 p-0 text-xs text-slate-300">
                <li>
                  <a href="#use-cases" className="text-slate-300 no-underline hover:underline">
                    Retail &amp; Kirana Stores
                  </a>
                </li>
                <li>
                  <a href="#use-cases" className="text-slate-300 no-underline hover:underline">
                    Wholesale &amp; Distributors
                  </a>
                </li>
                <li>
                  <a href="#use-cases" className="text-slate-300 no-underline hover:underline">
                    Clothing &amp; D2C Shops
                  </a>
                </li>
                <li>
                  <a href="#use-cases" className="text-slate-300 no-underline hover:underline">
                    Electronics &amp; Hardware
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="m-0 mb-3.5 text-sm font-bold text-white">
                Your Account
              </h4>
              <ul className="m-0 list-none space-y-2.5 p-0 text-xs text-slate-300">
                <li>
                  <Link to="/register" className="text-slate-300 no-underline hover:underline">
                    Start a Free Store
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="text-slate-300 no-underline hover:underline">
                    Sign In to Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-800 pt-8">
            <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-center gap-6 px-6">
              <Link to="/" className="flex items-center gap-2 no-underline">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                  <FiBox size={16} />
                </div>
                <span className="text-base font-bold tracking-[-0.02em] text-white">
                  StoreMax
                </span>
              </Link>

              <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
                <span className="rounded-md border border-slate-700 px-3 py-1.5">
                  English
                </span>
                <span className="rounded-md border border-slate-700 px-3 py-1.5">
                  ₹ INR · Indian Rupee
                </span>
                <span className="rounded-md border border-slate-700 px-3 py-1.5">
                  IN · India
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#090d16] py-7">
          <div className="mx-auto max-w-[960px] px-6">
            <div className="mb-6 grid grid-cols-4 gap-5 text-[11px] max-[768px]:grid-cols-2">
              <div>
                <p className="m-0 font-semibold text-slate-200">StoreMax Reports</p>
                <p className="m-0 mt-0.5 text-slate-400">
                  Daily sales &amp; category breakdown
                </p>
              </div>
              <div>
                <p className="m-0 font-semibold text-slate-200">StoreMax Billing</p>
                <p className="m-0 mt-0.5 text-slate-400">
                  Fast checkout with live stock sync
                </p>
              </div>
              <div>
                <p className="m-0 font-semibold text-slate-200">StoreMax Khata</p>
                <p className="m-0 mt-0.5 text-slate-400">
                  Buyer history &amp; repeat order tracking
                </p>
              </div>
              <div>
                <p className="m-0 font-semibold text-slate-200">StoreMax Bills</p>
                <p className="m-0 mt-0.5 text-slate-400">
                  Itemized invoices generated on save
                </p>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-5 text-center text-[11px] text-slate-400">
              <div className="mb-1.5 flex flex-wrap items-center justify-center gap-4">
                <a href="#features" className="text-slate-300 no-underline hover:underline">
                  Terms of Use
                </a>
                <a href="#preview" className="text-slate-300 no-underline hover:underline">
                  Privacy Policy
                </a>
                <a href="#use-cases" className="text-slate-300 no-underline hover:underline">
                  Store Data Protection
                </a>
              </div>
              <p className="m-0">© 2026 StoreMax · Built for Everyday Shopkeepers &amp; Sellers</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}