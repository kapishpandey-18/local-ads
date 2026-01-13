type ProgressBarProps = {
  value: number;
  max: number;
  variant?: "default" | "success" | "warning" | "error";
  size?: "sm" | "md";
  showLabel?: boolean;
  className?: string;
};

const variantColors = {
  default: "from-indigo-500 to-violet-500",
  success: "from-emerald-500 to-teal-500",
  warning: "from-amber-500 to-orange-500",
  error: "from-red-500 to-rose-500",
};

const getVariantFromPercentage = (percentage: number): "default" | "success" | "warning" | "error" => {
  if (percentage >= 90) return "error";
  if (percentage >= 75) return "warning";
  return "default";
};

const ProgressBar = ({
  value,
  max,
  variant,
  size = "md",
  showLabel = false,
  className = "",
}: ProgressBarProps) => {
  const percentage = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const autoVariant = variant || getVariantFromPercentage(percentage);
  
  return (
    <div className={className}>
      {showLabel && (
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-slate-400">Progress</span>
          <span className="font-medium text-white">{percentage.toFixed(1)}%</span>
        </div>
      )}
      <div
        className={`
          relative overflow-hidden rounded-full bg-slate-800/50
          ${size === "sm" ? "h-1.5" : "h-2.5"}
        `}
      >
        <div
          className={`
            absolute inset-y-0 left-0 rounded-full bg-gradient-to-r transition-all duration-500
            ${variantColors[autoVariant]}
          `}
          style={{ width: `${percentage}%` }}
        />
        {/* Subtle shine effect */}
        <div
          className={`
            absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-white/20 to-transparent
          `}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
