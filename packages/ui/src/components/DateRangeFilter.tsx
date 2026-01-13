import { useState } from "react";

type DateRange = "7d" | "30d" | "90d" | "custom";

type DateRangeFilterProps = {
  value: DateRange;
  onChange: (range: DateRange) => void;
  disabled?: boolean;
};

const DateRangeFilter = ({ value, onChange, disabled }: DateRangeFilterProps) => {
  const [showCustom, setShowCustom] = useState(false);

  const options: { value: DateRange; label: string }[] = [
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
    { value: "90d", label: "90 days" },
    { value: "custom", label: "Custom" },
  ];

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-xl border border-white/[0.08] bg-slate-900/50 p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              if (option.value === "custom") {
                setShowCustom(true);
              } else {
                setShowCustom(false);
                onChange(option.value);
              }
            }}
            disabled={disabled}
            className={`
              rounded-lg px-3 py-1.5 text-xs font-medium transition-all
              ${value === option.value
                ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
          >
            {option.label}
          </button>
        ))}
      </div>
      
      {showCustom && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-slate-900/50 px-2 py-1.5">
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            UI only
          </span>
        </div>
      )}
    </div>
  );
};

export default DateRangeFilter;
