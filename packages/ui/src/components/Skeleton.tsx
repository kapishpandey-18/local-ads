type SkeletonProps = {
  className?: string;
  variant?: "text" | "circular" | "rectangular" | "card";
  width?: string;
  height?: string;
  lines?: number;
};

const Skeleton = ({
  className = "",
  variant = "rectangular",
  width,
  height,
  lines = 1,
}: SkeletonProps) => {
  const baseClass = "animate-pulse bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 bg-[length:200%_100%]";
  
  const variantClasses = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-lg",
    card: "rounded-2xl",
  };

  if (variant === "text" && lines > 1) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`${baseClass} h-4 rounded`}
            style={{
              width: i === lines - 1 ? "60%" : "100%",
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`${baseClass} ${variantClasses[variant]} ${className}`}
      style={{ width, height }}
    />
  );
};

// Preset skeletons for common use cases
export const StatCardSkeleton = () => (
  <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-6">
    <div className="flex items-start justify-between">
      <div className="flex-1 space-y-3">
        <Skeleton variant="text" className="h-4 w-24" />
        <Skeleton variant="text" className="h-8 w-32" />
      </div>
      <Skeleton variant="circular" className="h-12 w-12" />
    </div>
  </div>
);

export const TableRowSkeleton = ({ columns = 4 }: { columns?: number }) => (
  <tr className="border-b border-white/[0.04]">
    {Array.from({ length: columns }).map((_, i) => (
      <td key={i} className="px-6 py-4">
        <Skeleton variant="text" className={`h-4 ${i === 0 ? "w-32" : "w-20"}`} />
      </td>
    ))}
  </tr>
);

export default Skeleton;
