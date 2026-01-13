import type { ReactNode } from "react";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
};

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

const GlassCard = ({
  children,
  className = "",
  padding = "md",
  hover = false,
}: GlassCardProps) => (
  <div
    className={`
      relative overflow-hidden rounded-2xl
      border border-white/[0.08]
      bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-950/80
      shadow-xl shadow-black/20
      backdrop-blur-xl
      ${hover ? "transition-all duration-300 hover:border-white/[0.12] hover:shadow-2xl hover:shadow-indigo-500/10" : ""}
      ${paddingMap[padding]}
      ${className}
    `}
  >
    {/* Subtle top gradient line */}
    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    {children}
  </div>
);

export default GlassCard;
