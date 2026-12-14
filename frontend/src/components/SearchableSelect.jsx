import { useState, useRef, useEffect, useMemo } from "react";
import { FiChevronDown, FiSearch, FiX } from "react-icons/fi";

export default function SearchableSelect({
  options = [],
  value = "",
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Type to search...",
  getOptionValue = (o) => o._id,
  getOptionLabel = (o) => o.name,
  getOptionSubtext = () => "",
  getSearchText = (o) => `${o.name || ""}`,
  isOptionDisabled = () => false,
  emptyMessage = "No matching results",
  required = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((o) => getOptionValue(o) === value) || null,
    [options, value, getOptionValue]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => getSearchText(o).toLowerCase().includes(q));
  }, [options, query, getSearchText]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else setQuery("");
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    if (isOptionDisabled(option)) return;
    onChange(getOptionValue(option));
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === "Enter" || e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length ? (prev + 1) % filteredOptions.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : 0
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredOptions[activeIndex];
      if (target) handleSelect(target);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      {required && (
        <input
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={() => {}}
          required
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm transition-colors outline-none ${
          open
            ? "border-[#2563EB] ring-3 ring-[#2563EB]/12"
            : "border-[#e2e8f0] hover:border-[#cbd5e1]"
        }`}
      >
        <span
          className={`truncate ${
            selectedOption ? "font-medium text-[#0f172a]" : "text-[#94a3b8]"
          }`}
        >
          {selectedOption ? getOptionLabel(selectedOption) : placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-1.5 text-[#64748b]">
          {selectedOption && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="rounded p-0.5 hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              <FiX size={14} />
            </span>
          )}
          <FiChevronDown
            size={16}
            className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-[0_12px_28px_rgba(15,23,42,0.12)]">
          <div className="flex items-center gap-2 border-b border-[#f1f5f9] bg-[#f8fafc] px-3 py-2">
            <FiSearch size={14} className="shrink-0 text-[#94a3b8]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-sm text-[#0f172a] placeholder-[#94a3b8] outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="cursor-pointer border-none bg-transparent p-0.5 text-[#94a3b8] hover:text-[#0f172a]"
              >
                <FiX size={13} />
              </button>
            )}
          </div>

          <ul
            role="listbox"
            className="m-0 max-h-60 list-none overflow-y-auto p-1"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-[#94a3b8]">
                {emptyMessage}
              </li>
            ) : (
              filteredOptions.map((option, idx) => {
                const optVal = getOptionValue(option);
                const selected = optVal === value;
                const disabled = isOptionDisabled(option);
                const subtext = getOptionSubtext(option);

                return (
                  <li
                    key={optVal}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={disabled}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(option)}
                    className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                      disabled
                        ? "cursor-not-allowed opacity-45"
                        : "cursor-pointer"
                    } ${
                      selected
                        ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                        : idx === activeIndex && !disabled
                        ? "bg-[#f8fafc] text-[#0f172a]"
                        : "text-[#0f172a]"
                    }`}
                  >
                    <span className="truncate">{getOptionLabel(option)}</span>
                    {subtext && (
                      <span className="shrink-0 text-xs text-[#64748b]">
                        {subtext}
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}