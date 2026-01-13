/**
 * @kridai/ui - Shared Design System
 * 
 * This is the main entry point for the shared UI library.
 * Import components and utilities from this module.
 * 
 * @example
 * import { AppShell, GlassCard, Button, Badge } from '@kridai/ui';
 * import { useAuth } from '@kridai/ui';
 * import '@kridai/ui/styles/base.css';
 */

// ============================================================================
// Components
// ============================================================================

// Layout
export { default as AppShell } from "./components/AppShell";
export type { NavItem, NavSection } from "./components/AppShell";

// Cards & Containers
export { default as GlassCard } from "./components/GlassCard";
export { default as StatsCard } from "./components/StatsCard";

// Data Display
export { default as DataTable } from "./components/DataTable";
export { default as Badge, getStatusVariant } from "./components/Badge";
export { default as ProgressBar } from "./components/ProgressBar";

// Form & Input
export { default as Button } from "./components/Button";
export { default as SearchInput } from "./components/SearchInput";
export { default as DateRangeFilter } from "./components/DateRangeFilter";
export { default as StatusFilter } from "./components/StatusFilter";
export { default as CopyButton } from "./components/CopyButton";

// Feedback
export { default as Alert } from "./components/Alert";
export { default as Skeleton, StatCardSkeleton, TableRowSkeleton } from "./components/Skeleton";
export { default as EmptyState } from "./components/EmptyState";

// Utilities
export { default as ErrorBoundary } from "./components/ErrorBoundary";
export { default as ProtectedRoute } from "./components/ProtectedRoute";

// ============================================================================
// Context & Hooks
// ============================================================================

export { AuthProvider, useAuth } from "./context/AuthContext";

// ============================================================================
// API
// ============================================================================

export { apiClient, setAuthToken, getAuthToken, clearAuthToken } from "./lib/apiClient";

// ============================================================================
// Theme
// ============================================================================

export * from "./theme/tokens";
