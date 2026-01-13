type BadgeVariant = "success" | "warning" | "error" | "info" | "neutral";

type BadgeProps = {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: "sm" | "md";
  dot?: boolean;
};

const variantStyles: Record<BadgeVariant, string> = {
  success: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  error: "bg-red-500/15 text-red-400 border-red-500/30",
  info: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  neutral: "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

const dotStyles: Record<BadgeVariant, string> = {
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  error: "bg-red-400",
  info: "bg-blue-400",
  neutral: "bg-slate-400",
};

const sizeStyles = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-xs",
};

const Badge = ({
  children,
  variant = "neutral",
  size = "md",
  dot = false,
}: BadgeProps) => (
  <span
    className={`
      inline-flex items-center gap-1.5 rounded-full border font-medium
      ${variantStyles[variant]}
      ${sizeStyles[size]}
    `}
  >
    {dot && (
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[variant]}`} />
    )}
    {children}
  </span>
);

// Helper function to get badge variant from status string
export const getStatusVariant = (status: string): BadgeVariant => {
  const statusMap: Record<string, BadgeVariant> = {
    active: "success",
    running: "success",
    live: "success",
    paused: "warning",
    pending: "warning",
    draft: "neutral",
    inactive: "neutral",
    stopped: "error",
    exhausted: "error",
    error: "error",
  };
  return statusMap[status.toLowerCase()] || "neutral";
};

export default Badge;
