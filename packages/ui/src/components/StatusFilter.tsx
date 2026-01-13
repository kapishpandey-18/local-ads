type StatusOption = {
  value: string;
  label: string;
  count?: number;
};

type StatusFilterProps = {
  value: string;
  onChange: (value: string) => void;
  options: StatusOption[];
  className?: string;
};

const StatusFilter = ({ value, onChange, options, className = "" }: StatusFilterProps) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={`
      rounded-xl border border-white/[0.08] bg-slate-900/50
      px-4 py-2.5 text-sm text-white
      transition-all
      focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
      ${className}
    `}
  >
    {options.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
        {option.count !== undefined && ` (${option.count})`}
      </option>
    ))}
  </select>
);

export default StatusFilter;
