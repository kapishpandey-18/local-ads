import type { ReactNode } from "react";

type AlertVariant = "success" | "error" | "warning" | "info";

type AlertProps = {
  variant: AlertVariant;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
};

const variantStyles: Record<AlertVariant, { container: string; icon: string }> = {
  success: {
    container: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    icon: "text-emerald-400",
  },
  error: {
    container: "border-red-500/30 bg-red-500/10 text-red-300",
    icon: "text-red-400",
  },
  warning: {
    container: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    icon: "text-amber-400",
  },
  info: {
    container: "border-blue-500/30 bg-blue-500/10 text-blue-300",
    icon: "text-blue-400",
  },
};

const icons: Record<AlertVariant, ReactNode> = {
  success: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  ),
  error: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  ),
  warning: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  ),
  info: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  ),
};

const Alert = ({ variant, children, onDismiss, className = "" }: AlertProps) => {
  const styles = variantStyles[variant];
  
  return (
    <div
      className={`
        flex items-start gap-3 rounded-xl border px-4 py-3 text-sm
        ${styles.container}
        ${className}
      `}
      role="alert"
    >
      <svg
        className={`h-5 w-5 flex-shrink-0 ${styles.icon}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        {icons[variant]}
      </svg>
      <div className="flex-1">{children}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="flex-shrink-0 text-current opacity-60 transition-opacity hover:opacity-100"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default Alert;
