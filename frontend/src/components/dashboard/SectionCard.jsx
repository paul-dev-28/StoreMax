import { memo } from "react";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

function SectionCard({
  title,
  Icon,
  headerRight = null,
  error = null,
  onRetry = null,
  className = "",
  children,
}) {
  return (
    <section
      className={`flex h-full min-w-0 w-full flex-col rounded-[18px] border border-[#e2e8f0] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition-shadow duration-[250ms] hover:shadow-[0_4px_16px_rgba(15,23,42,0.06)] max-[480px]:p-5 ${className}`}
    >
      <div className="mb-5 flex min-h-[32px] flex-wrap items-center justify-between gap-3 max-[700px]:flex-col max-[700px]:items-start">
        <div className="flex items-center gap-2 text-[0.9rem] font-semibold text-[#0f172a]">
          {Icon && (
            <Icon size={15} className="shrink-0 text-[#2563EB]" aria-hidden="true" />
          )}
          <span>{title}</span>
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      <div className="flex min-h-0 min-w-0 w-full flex-1 flex-col justify-center">
        {error ? (
          <div
            className="flex flex-1 flex-col items-center justify-center gap-2.5 px-4 py-8 text-center"
            role="alert"
          >
            <FiAlertTriangle
              size={18}
              className="shrink-0 text-[#dc2626]"
              aria-hidden="true"
            />
            <p className="m-0 text-sm font-medium text-[#0f172a]">{error}</p>
            {onRetry && (
              <button
                className="inline-flex shrink-0 cursor-pointer items-center gap-[0.4rem] rounded-full border border-[#d1d5db] bg-transparent px-4 py-[0.45rem] font-inherit text-sm font-medium text-[#374151] transition-colors duration-[250ms] hover:border-[#9ca3af] hover:bg-[#f8fafc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                onClick={onRetry}
                type="button"
              >
                <FiRefreshCw size={13} aria-hidden="true" />
                Retry
              </button>
            )}
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export default memo(SectionCard);