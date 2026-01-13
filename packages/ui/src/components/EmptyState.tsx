import type { ReactNode } from "react";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
};

const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {/* Abstract geometric icon */}
    {icon || (
      <div className="relative mb-6">
        <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 p-1">
          <div className="flex h-full w-full items-center justify-center rounded-xl border border-white/[0.08] bg-slate-900/50">
            <svg
              className="h-8 w-8 text-slate-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
          </div>
        </div>
        {/* Decorative rings */}
        <div className="absolute -inset-2 -z-10 animate-pulse rounded-3xl bg-gradient-to-br from-indigo-500/10 to-transparent blur-xl" />
      </div>
    )}
    
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    
    {description && (
      <p className="mt-2 max-w-sm text-sm text-slate-400">{description}</p>
    )}
    
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
