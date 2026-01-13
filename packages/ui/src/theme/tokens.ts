/**
 * Design System Tokens
 * 
 * Tailwind class string constants for consistent styling across all dashboards.
 * Import these tokens instead of duplicating class strings.
 */

// ============================================================================
// Background Tokens
// ============================================================================

/** Base page background with noise texture */
export const pageBackground = "relative min-h-screen overflow-hidden bg-slate-950";

/** Noise texture overlay - add as child div with style */
export const noiseTexture = "absolute inset-0 opacity-[0.015] pointer-events-none";
export const noiseTextureStyle = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
};

// ============================================================================
// Gradient Tokens by Theme Variant
// ============================================================================

export type ThemeVariant = "default" | "admin";

/** Main background gradient based on theme */
export const mainGradient: Record<ThemeVariant, string> = {
  default: "absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/40",
  admin: "absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/30",
};

/** Accent colors for logos, buttons, indicators */
export const accentGradient: Record<ThemeVariant, string> = {
  default: "from-indigo-500 to-violet-600",
  admin: "from-rose-500 to-orange-600",
};

/** Shadow glow for accent elements */
export const accentShadow: Record<ThemeVariant, string> = {
  default: "shadow-indigo-500/30",
  admin: "shadow-rose-500/30",
};

/** Sidebar active item gradient */
export const sidebarItemActive: Record<ThemeVariant, string> = {
  default: "bg-gradient-to-r from-indigo-500/20 to-violet-500/20 text-white shadow-lg shadow-indigo-500/10",
  admin: "bg-gradient-to-r from-rose-500/15 to-orange-500/15 text-white",
};

/** Sidebar active indicator bar */
export const sidebarActiveBar: Record<ThemeVariant, string> = {
  default: "bg-gradient-to-b from-indigo-500 to-violet-600",
  admin: "bg-gradient-to-b from-rose-500 to-orange-500",
};

/** Icon container in active state */
export const iconContainerActive: Record<ThemeVariant, string> = {
  default: "bg-indigo-500/20 text-indigo-400",
  admin: "bg-rose-500/20 text-rose-400",
};

/** Notification badge color */
export const notificationBadge: Record<ThemeVariant, string> = {
  default: "bg-indigo-500",
  admin: "bg-rose-500",
};

/** Bottom card gradient */
export const bottomCardGradient: Record<ThemeVariant, string> = {
  default: "from-indigo-500/10 to-violet-500/10",
  admin: "from-rose-500/10 to-orange-500/10",
};

/** Focus ring color */
export const focusRingColor: Record<ThemeVariant, string> = {
  default: "focus:border-indigo-500/50 focus:ring-indigo-500/20",
  admin: "focus:border-rose-500/50 focus:ring-rose-500/20",
};

// ============================================================================
// Card Tokens
// ============================================================================

/** Glass card base styling */
export const glassCard = `
  relative overflow-hidden rounded-2xl
  border border-white/[0.08]
  bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-950/80
  shadow-xl shadow-black/20
  backdrop-blur-xl
`;

/** Glass card top highlight line */
export const glassCardHighlight = "absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none";

/** Card hover effect classes */
export const glassCardHover = "transition-all duration-300 hover:border-white/[0.12] hover:shadow-2xl hover:shadow-indigo-500/10";

// ============================================================================
// Header / Topbar Tokens
// ============================================================================

/** Header bar container */
export const headerBar = "border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl";

/** Header height class */
export const headerHeight = "h-16";

// ============================================================================
// Sidebar Tokens
// ============================================================================

/** Sidebar container */
export const sidebarBase = "fixed inset-y-0 left-0 z-40 w-64 transform border-r border-white/[0.06] bg-slate-950/95 pt-16 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0";

/** Sidebar item base (inactive) */
export const sidebarItem = "text-slate-400 hover:bg-white/[0.04] hover:text-white";

/** Icon container base */
export const iconContainer = "bg-white/[0.04] text-slate-400 group-hover:bg-white/[0.06] group-hover:text-white";

// ============================================================================
// Button Tokens
// ============================================================================

/** Primary button base */
export const btnPrimary = `
  inline-flex items-center justify-center gap-2
  rounded-xl px-5 py-3
  bg-gradient-to-r from-indigo-500 to-violet-500
  font-semibold text-white
  shadow-lg shadow-indigo-500/30
  transition-all duration-200
  hover:shadow-xl hover:shadow-indigo-500/40
  hover:from-indigo-400 hover:to-violet-400
  active:scale-[0.98]
  disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg
`;

/** Secondary button base */
export const btnSecondary = `
  inline-flex items-center justify-center gap-2
  rounded-xl px-5 py-3
  border border-white/[0.08] bg-white/[0.02]
  font-semibold text-white
  transition-all duration-200
  hover:border-white/[0.15] hover:bg-white/[0.05]
  active:scale-[0.98]
  disabled:opacity-50 disabled:cursor-not-allowed
`;

/** Ghost button base */
export const btnGhost = `
  inline-flex items-center justify-center gap-2
  rounded-xl px-4 py-2
  font-medium text-slate-400
  transition-all duration-200
  hover:bg-white/[0.04] hover:text-white
  active:scale-[0.98]
`;

// ============================================================================
// Input Tokens
// ============================================================================

/** Input field base styling */
export const inputBase = `
  w-full rounded-xl
  border border-white/[0.08] bg-slate-900/50
  px-4 py-3 text-white
  placeholder-slate-500
  transition-all duration-200
  focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
`;

/** Input hover (non-focus) */
export const inputHover = "hover:border-white/[0.12]";

// ============================================================================
// Table Tokens
// ============================================================================

/** Table header row */
export const tableHeader = "border-b border-white/[0.08] bg-slate-900/50";

/** Table header cell */
export const tableHeaderCell = "px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400";

/** Table body divider */
export const tableBodyDivider = "divide-y divide-white/[0.04]";

/** Table row hover */
export const tableRowHover = "transition-colors duration-150 hover:bg-white/[0.02]";

/** Table row selected */
export const tableRowSelected = "bg-indigo-500/10 hover:bg-indigo-500/15";

// ============================================================================
// Animation Tokens
// ============================================================================

/** Fade in animation class */
export const animateFadeIn = "animate-fade-in";

/** Slide up animation class */
export const animateSlideUp = "animate-slide-up";

// ============================================================================
// Spacing Tokens
// ============================================================================

/** Standard section margin bottom */
export const sectionMargin = "mb-8";

/** Scroll offset for anchor links */
export const scrollOffset = "scroll-mt-24";

// ============================================================================
// Typography Tokens
// ============================================================================

/** Page title */
export const pageTitle = "text-2xl font-bold text-white lg:text-3xl";

/** Page subtitle */
export const pageSubtitle = "mt-1 text-slate-400";

/** Section title */
export const sectionTitle = "text-lg font-semibold text-white";

/** Section description */
export const sectionDesc = "mt-1 text-sm text-slate-400";

/** Label styling */
export const label = "mb-2 block text-sm font-medium text-slate-300";
