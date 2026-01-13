import type { ReactNode } from "react";
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  type ThemeVariant,
  noiseTextureStyle,
  mainGradient,
  accentGradient,
  accentShadow,
  sidebarItemActive,
  sidebarActiveBar,
  iconContainerActive,
  notificationBadge,
  bottomCardGradient,
  focusRingColor,
} from "../theme/tokens";

// ============================================================================
// Types
// ============================================================================

export type NavItem = {
  to: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
};

export type NavSection = {
  title?: string;
  items: NavItem[];
};

type AppShellProps = {
  /** Theme variant - affects accent colors */
  variant?: ThemeVariant;
  /** App title shown in header */
  title: string;
  /** Subtitle shown in sidebar header */
  subtitle?: string;
  /** Environment badge text (e.g., "Dev", "Staging") */
  envBadge?: string;
  /** Navigation items (flat list) */
  navItems?: NavItem[];
  /** Navigation sections (grouped) - takes precedence over navItems */
  navSections?: NavSection[];
  /** Show global search in header */
  showSearch?: boolean;
  /** Search placeholder text */
  searchPlaceholder?: string;
  /** Bottom card content override */
  bottomCard?: ReactNode;
  /** Main content */
  children: ReactNode;
};

// ============================================================================
// Icons
// ============================================================================

const Icons = {
  menu: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  close: (
    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  search: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  bell: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  ),
  logout: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  ),
  chevronDown: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  ),
  settings: (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

// ============================================================================
// Component
// ============================================================================

const AppShell = ({
  variant = "default",
  title,
  subtitle,
  envBadge,
  navItems,
  navSections,
  showSearch = false,
  searchPlaceholder = "Search...",
  bottomCard,
  children,
}: AppShellProps) => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const displayName = user?.id?.slice(0, 8) || "User";
  const isAdmin = variant === "admin";

  // Convert flat navItems to sections if provided
  const sections: NavSection[] = navSections || (navItems ? [{ items: navItems }] : []);

  const handleNavClick = (to: string) => {
    setSidebarOpen(false);
    if (to.includes("#")) {
      const [, hash] = to.split("#");
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    }
  };

  const isActiveRoute = (to: string) => {
    if (to.includes("#")) {
      return location.pathname + location.hash === to;
    }
    return location.pathname === to;
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      {/* Background gradient mesh */}
      <div className="pointer-events-none fixed inset-0 z-0">
        {/* Main gradient */}
        <div className={mainGradient[variant]} />

        {/* Noise texture overlay */}
        <div className="absolute inset-0 opacity-[0.015]" style={noiseTextureStyle} />

        {/* Gradient orbs */}
        <div className={`absolute -left-40 top-0 h-[500px] w-[500px] rounded-full blur-[120px] ${isAdmin ? "bg-indigo-500/8" : "bg-indigo-500/10"}`} />
        <div className={`absolute -right-40 bottom-0 h-[600px] w-[600px] rounded-full blur-[120px] ${isAdmin ? "bg-rose-500/5" : "bg-violet-500/10"}`} />
        <div className={`absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px] ${isAdmin ? "bg-violet-500/5" : "bg-cyan-500/5"}`} />
      </div>

      {/* Top header bar */}
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between px-4 lg:px-6">
            {/* Left: Menu + Logo */}
            <div className="flex items-center gap-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
                aria-label="Toggle menu"
              >
                {sidebarOpen ? Icons.close : Icons.menu}
              </button>

              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${accentGradient[variant]} shadow-lg ${accentShadow[variant]}`}>
                  <span className="text-lg font-bold text-white">K</span>
                </div>
                <div className="hidden sm:block">
                  {envBadge ? (
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${isAdmin ? "bg-rose-500/20 text-rose-400" : "bg-indigo-500/20 text-indigo-400"}`}>
                        {envBadge}
                      </span>
                    </div>
                  ) : (
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-500">KridAI Ads</p>
                  )}
                  {envBadge ? (
                    <p className="text-[10px] text-slate-500">{subtitle || "Control Panel"}</p>
                  ) : (
                    <p className="text-sm font-semibold text-white">{title}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Center: Global Search (optional) */}
            {showSearch && (
              <div className="hidden flex-1 max-w-md mx-8 lg:block">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    {Icons.search}
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className={`w-full rounded-xl border border-white/[0.08] bg-slate-900/50 py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 transition-all focus:outline-none focus:ring-2 ${focusRingColor[variant]}`}
                  />
                  <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-500 sm:inline">
                    ⌘K
                  </kbd>
                </div>
              </div>
            )}

            {/* Right: Notifications + Profile */}
            <div className="flex items-center gap-2">
              {/* Notifications */}
              <button className="relative rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white">
                {Icons.bell}
                <span className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full ${notificationBadge[variant]} ${isAdmin ? "ring-2 ring-slate-950" : ""}`} />
              </button>

              {/* Profile dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-white/[0.06]"
                >
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium text-white ${isAdmin ? "bg-gradient-to-br from-rose-600 to-orange-600" : "bg-gradient-to-br from-slate-700 to-slate-800"}`}>
                    {displayName[0]?.toUpperCase()}
                  </div>
                  {isAdmin && (
                    <div className="hidden text-left sm:block">
                      <p className="text-sm font-medium text-white">{displayName}</p>
                      <p className="text-[10px] text-slate-500 capitalize">{user?.role}</p>
                    </div>
                  )}
                  <span className="hidden text-slate-400 sm:block">{Icons.chevronDown}</span>
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-white/[0.08] bg-slate-900/95 p-2 shadow-2xl backdrop-blur-xl">
                      <div className="border-b border-white/[0.08] px-3 pb-3 pt-2">
                        <p className="text-sm font-medium text-white">{displayName}</p>
                        <p className="text-xs text-slate-400 capitalize">{user?.role}{isAdmin ? " • Full Access" : ""}</p>
                      </div>
                      {isAdmin && (
                        <div className="py-2">
                          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 transition-colors hover:bg-white/[0.04] hover:text-white">
                            {Icons.settings}
                            Settings
                          </button>
                        </div>
                      )}
                      <div className={isAdmin ? "border-t border-white/[0.08] pt-2" : "mt-2"}>
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            logout();
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10"
                        >
                          {Icons.logout}
                          Sign out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-64 transform border-r border-white/[0.06]
          bg-slate-950/95 pt-16 backdrop-blur-xl transition-transform duration-300
          lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-full flex-col px-3 py-4">
          {/* Subtitle (non-sectioned nav) */}
          {subtitle && !navSections && (
            <div className="mb-4 px-3">
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                {subtitle}
              </p>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 space-y-6 overflow-y-auto">
            {sections.map((section, sectionIndex) => (
              <div key={sectionIndex}>
                {section.title && (
                  <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-500">
                    {section.title}
                  </p>
                )}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const isActive = isActiveRoute(item.to);
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => handleNavClick(item.to)}
                        className={`
                          group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all
                          ${isActive ? sidebarItemActive[variant] : "text-slate-400 hover:bg-white/[0.04] hover:text-white"}
                        `}
                      >
                        {/* Active indicator bar (admin only) */}
                        {isActive && isAdmin && (
                          <div className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full ${sidebarActiveBar[variant]}`} />
                        )}

                        {item.icon && (
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              isActive
                                ? iconContainerActive[variant]
                                : "bg-white/[0.04] text-slate-400 group-hover:bg-white/[0.06] group-hover:text-white"
                            }`}
                          >
                            {item.icon}
                          </span>
                        )}
                        <span className="flex-1">{item.label}</span>

                        {item.badge !== undefined && (
                          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${isAdmin ? "bg-rose-500/20 text-rose-400" : "bg-indigo-500/20 text-indigo-400"}`}>
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Bottom section */}
          <div className="mt-4 pt-4 border-t border-white/[0.06]">
            {bottomCard || (
              <div className={`rounded-xl border border-white/[0.06] bg-gradient-to-br ${bottomCardGradient[variant]} p-4`}>
                {isAdmin ? (
                  <>
                    <p className="text-xs font-medium text-white">System Status</p>
                    <p className="mt-1 text-xs text-slate-400">All services operational</p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs text-emerald-400">Healthy</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-medium text-white">Need help?</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Check our documentation for guides and API references.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="relative z-10 min-h-screen pt-16 lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">{children}</div>
      </main>
    </div>
  );
};

export default AppShell;
