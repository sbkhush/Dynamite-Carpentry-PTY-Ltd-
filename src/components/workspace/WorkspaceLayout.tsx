import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  CheckSquare,
  ClipboardList,
  Clock,
  DollarSign,
  FileText,
  FolderOpen,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Settings,
  User,
  Users,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useWorkspaceAuth } from '../../contexts/WorkspaceAuthContext';
import { BrandLogo } from '../BrandLogo';
import { SeoHead } from '../SeoHead';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  end?: boolean;
  adminOnly?: boolean;
  subcontractorOnly?: boolean;
  showBadge?: boolean;
}

const ALL_NAV_ITEMS: NavItem[] = [
  { to: '/workspace', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/workspace/enquiries', label: 'Enquiries', icon: Inbox, adminOnly: true },
  { to: '/workspace/quotes', label: 'Quotations', icon: FileText, adminOnly: true },
  { to: '/workspace/projects', label: 'Projects', icon: Briefcase },
  { to: '/workspace/portfolio', label: 'Project Portfolio', icon: Images, adminOnly: true },
  { to: '/workspace/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/workspace/schedule', label: 'Schedule', icon: Calendar },
  { to: '/workspace/reports', label: 'Daily Reports', icon: ClipboardList },
  { to: '/workspace/attendance', label: 'Check-In', icon: Clock },
  { to: '/workspace/documents', label: 'Photos & Docs', icon: FolderOpen },
  { to: '/workspace/my-invoices', label: 'My Invoices', icon: Receipt, subcontractorOnly: true },
  { to: '/workspace/team', label: 'Team & Subs', icon: Users, adminOnly: true },
  { to: '/workspace/financials', label: 'Financials', icon: DollarSign, adminOnly: true },
  { to: '/workspace/expenses', label: 'Expenses Ledger', icon: Receipt, adminOnly: true },
  { to: '/workspace/analytics', label: 'Reports & Stats', icon: BarChart3, adminOnly: true },
  { to: '/workspace/activity', label: 'Activity Log', icon: Activity, adminOnly: true },
  { to: '/workspace/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { to: '/workspace/settings', label: 'Company', icon: Settings, adminOnly: true },
  { to: '/workspace/profile', label: 'My Profile', icon: User },
];

const MOBILE_BOTTOM_ADMIN: NavItem[] = [
  { to: '/workspace', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/workspace/projects', label: 'Projects', icon: Briefcase },
  { to: '/workspace/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/workspace/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/workspace/team', label: 'Team', icon: Users },
];

const MOBILE_BOTTOM_WORKER: NavItem[] = [
  { to: '/workspace', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/workspace/projects', label: 'Projects', icon: Briefcase },
  { to: '/workspace/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/workspace/reports', label: 'Reports', icon: FileText },
  { to: '/workspace/notifications', label: 'Alerts', icon: Bell, showBadge: true },
];

export function WorkspaceLayout() {
  const { authReady, user, profile, role, isActive, authError, unreadCount, signIn, signOutUser } =
    useWorkspaceAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F5F3] flex items-center justify-center p-6">
        <p className="text-sm font-medium text-neutral-700">Loading Dynamite Workspace…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <SeoHead
          title="Dynamite Workspace Sign In"
          description="Manage Projects. Coordinate Teams. Track Progress. Sign in to Dynamite Workspace."
          path="/workspace"
        />
        <div className="min-h-screen bg-[#151515] text-white flex flex-col justify-center items-center p-6">
          <div className="w-full max-w-md bg-white text-[#151515] border border-neutral-200 p-8 space-y-6">
            <div className="space-y-3">
              <BrandLogo variant="dark" size="md" subtitle="Dynamite Workspace" />
              <p className="text-sm text-neutral-600">
                Manage Projects. Coordinate Teams. Track Progress.
              </p>
            </div>

            {authError && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 p-3">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={() => void signIn()}
              className="w-full px-5 py-3.5 bg-[#F58220] hover:bg-[#d96c11] text-[#151515] text-sm font-bold transition-colors min-h-[44px]"
            >
              Sign in with Google
            </button>

            <div className="pt-4 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
              <span>Invited to join? Open your invite link.</span>
              <Link to="/" className="font-semibold text-[#151515] hover:text-[#C2410C]">
                Public Site →
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!role || !isActive) {
    const isPending = profile?.accountStatus === 'pending_approval';
    const isSuspended = profile?.accountStatus === 'suspended' || profile?.accountStatus === 'inactive';
    return (
      <>
        <SeoHead title="Account Access | Dynamite Workspace" description="Account verification pending." path="/workspace" />
        <div className="min-h-screen bg-[#F5F5F3] flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-white border border-neutral-200 p-8 space-y-5">
            <p className="font-mono text-xs text-[#C2410C]">DYNAMITE WORKSPACE</p>
            <h1 className="font-display text-2xl font-bold text-[#151515]">
              {isPending
                ? 'Awaiting Administrator Approval'
                : isSuspended
                  ? 'Account Currently Inactive'
                  : 'Invitation Required'}
            </h1>
            <p className="text-sm text-neutral-700 leading-relaxed">
              {isPending
                ? `Your account (${user.email}) has been submitted as a ${profile?.role?.replace('_', ' ')}. An administrator must approve your access before you can view assigned jobs.`
                : isSuspended
                  ? `Your account (${user.email}) is currently ${profile?.accountStatus}. Please contact the Dynamite Carpentry administrator.`
                  : `Your Google account (${user.email}) is not registered in Dynamite Workspace yet. Public self-registration is disabled. If you received a team invitation, open the invite link provided by your administrator.`}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/workspace/invite"
                className="px-4 py-2.5 bg-[#151515] text-white text-sm font-semibold hover:bg-[#F58220] hover:text-[#151515] transition-colors min-h-[42px] inline-flex items-center"
              >
                Check Invitation
              </Link>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="px-4 py-2.5 border border-neutral-300 text-[#151515] text-sm font-medium hover:border-[#151515] min-h-[42px]"
              >
                Sign Out
              </button>
              <Link
                to="/"
                className="px-4 py-2.5 text-sm font-medium text-neutral-600 hover:text-[#151515] inline-flex items-center"
              >
                Public Website
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const navItems = ALL_NAV_ITEMS.filter((item) => {
    if (item.adminOnly && role !== 'admin') return false;
    if (item.subcontractorOnly && role !== 'subcontractor') return false;
    return true;
  });
  const bottomNav = role === 'admin' ? MOBILE_BOTTOM_ADMIN : MOBILE_BOTTOM_WORKER;

  const roleLabel =
    role === 'admin'
      ? 'Owner / Admin'
      : role === 'subcontractor'
        ? 'Subcontractor'
        : role === 'customer'
          ? 'Customer'
          : 'Team Member';

  const currentPageLabel =
    ALL_NAV_ITEMS.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))?.label ||
    'Workspace';

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#151515] flex">
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`hidden lg:flex flex-col bg-[#151515] text-neutral-200 border-r border-white/10 shrink-0 transition-[width] duration-150 ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && (
            <Link to="/workspace" className="min-w-0">
              <BrandLogo variant="light" size="sm" subtitle={roleLabel} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-9 h-9 inline-flex items-center justify-center text-neutral-400 hover:text-white shrink-0"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" aria-hidden /> : <PanelLeftClose className="w-4 h-4" aria-hidden />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive: active }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#F58220] text-[#151515] font-semibold'
                      : 'text-neutral-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden />
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                {!collapsed && item.showBadge && unreadCount > 0 && (
                  <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 bg-[#151515] text-[#F58220] tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <Link
            to="/portal"
            className={`flex items-center gap-2.5 px-3 py-1.5 text-xs text-neutral-400 hover:text-white transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            {!collapsed ? 'Customer Portal' : 'C'}
          </Link>
          <Link
            to="/"
            className={`flex items-center gap-2.5 px-3 py-1.5 text-xs text-neutral-400 hover:text-white transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            {!collapsed ? '← Public Website' : '←'}
          </Link>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-neutral-300 hover:bg-white/10 hover:text-white transition-colors ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open workspace menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-neutral-200 text-[#151515] shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-neutral-500 truncate hidden sm:block">
                Dynamite Workspace / {currentPageLabel}
              </p>
              <p className="font-display text-sm sm:text-base font-bold text-[#151515] truncate">
                {currentPageLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/workspace/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex items-center justify-center w-10 h-10 border border-neutral-200 text-[#151515] hover:border-[#151515] transition-colors"
            >
              <Bell className="w-4 h-4" aria-hidden />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#F58220] text-[#151515] text-[10px] font-bold font-mono flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/workspace/profile"
              className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-neutral-200 min-w-0"
            >
              <div className="w-8 h-8 bg-[#151515] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {(profile?.fullName || user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-semibold text-[#151515] truncate max-w-[140px]">
                  {profile?.fullName || user.displayName || user.email}
                </p>
                <p className="text-[11px] text-neutral-500 truncate">{roleLabel}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Scrollable page body with bottom padding for mobile bottom nav */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Workspace menu"
            className="w-72 max-w-[85vw] bg-[#151515] text-white h-full flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <div>
                <p className="font-display text-sm font-bold">Dynamite Workspace</p>
                <p className="text-[11px] text-[#F58220]">{roleLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 inline-flex items-center justify-center text-neutral-300"
              >
                <X className="w-5 h-5" aria-hidden />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive: active }) =>
                      `flex items-center gap-3 px-3 py-3 text-sm font-medium ${
                        active ? 'bg-[#F58220] text-[#151515] font-semibold' : 'text-neutral-200 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden />
                    <span className="flex-1">{item.label}</span>
                    {item.showBadge && unreadCount > 0 && (
                      <span className="text-[11px] font-mono px-1.5 py-0.5 bg-[#151515] text-[#F58220]">
                        {unreadCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <Link to="/" className="block text-xs text-neutral-400 hover:text-white py-1">
                ← Public Website
              </Link>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full py-2.5 border border-white/25 text-xs font-semibold text-white"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 h-16 bg-[#151515] border-t border-white/10 grid grid-cols-5"
      >
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive: active }) =>
                `relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium ${
                  active ? 'text-[#F58220]' : 'text-neutral-400'
                }`
              }
            >
              <Icon className="w-4 h-4" aria-hidden />
              <span className="truncate max-w-full px-1">{item.label}</span>
              {item.showBadge && unreadCount > 0 && (
                <span className="absolute top-1.5 right-3 w-2 h-2 bg-[#F58220]" aria-hidden />
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
