import type { ReactNode } from "react";
import { TableRowSkeleton } from "./Skeleton";
import EmptyState from "./EmptyState";

type Column<T> = {
  key: string;
  header: string;
  render?: (item: T) => ReactNode;
  className?: string;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  loading?: boolean;
  loadingRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRowClick?: (item: T) => void;
  selectedKey?: string | null;
};

function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyExtractor,
  loading = false,
  loadingRows = 5,
  emptyTitle = "No data found",
  emptyDescription,
  emptyAction,
  onRowClick,
  selectedKey,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-white/[0.08] bg-slate-900/50">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400 ${col.className || ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {loading ? (
            Array.from({ length: loadingRows }).map((_, i) => (
              <TableRowSkeleton key={i} columns={columns.length} />
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <EmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                  action={emptyAction}
                />
              </td>
            </tr>
          ) : (
            data.map((item) => {
              const key = keyExtractor(item);
              const isSelected = selectedKey === key;
              return (
                <tr
                  key={key}
                  onClick={() => onRowClick?.(item)}
                  className={`
                    transition-colors duration-150
                    ${onRowClick ? "cursor-pointer" : ""}
                    ${isSelected
                      ? "bg-indigo-500/10 hover:bg-indigo-500/15"
                      : "hover:bg-white/[0.02]"
                    }
                  `}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-6 py-4 ${col.className || ""}`}>
                      {col.render
                        ? col.render(item)
                        : (item[col.key] as ReactNode)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
