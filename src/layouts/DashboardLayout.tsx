import type { MenuProps } from 'antd';
import {
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

import { BrandMark } from '@/assets/icons/BrandMark';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { Avatar, Drawer, Dropdown, Tooltip } from '@/components/ui/OverlayAndDisplay';
import { appConfig } from '@/config/app.config';
import { DASHBOARD_NAV_ITEMS, type NavItem } from '@/config/navigation.config';
import { ROUTES } from '@/constants/route.constants';
import { cn } from '@/lib/utils';
import { hasRequiredPermissions, hasRequiredRole, useAuthUser } from '@/stores/auth.store';
import { useMobileNavOpen, useSidebarCollapsed, useUiStore } from '@/stores/ui.store';
import type { AuthUser } from '@/types';

const CURRENT_YEAR = new Date().getFullYear();

export interface DashboardLayoutProps {
  navItems?: NavItem[];
  onLogout?: () => void | Promise<void>;
}

function SidebarContent({
  items,
  collapsed,
  user,
  onNavigate,
}: {
  items: NavItem[];
  collapsed: boolean;
  user: AuthUser | null;
  onNavigate?: () => void;
}) {
  const visibleItems = items.filter(
    (item) => hasRequiredRole(user, item.roles) && hasRequiredPermissions(user, item.permissions),
  );

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'flex h-16 items-center border-b border-[var(--color-border)] px-4',
          collapsed ? 'justify-center' : 'gap-2.5',
        )}
      >
        <BrandMark size={30} />
        {!collapsed ? (
          <span className="truncate text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">
            {appConfig.name}
          </span>
        ) : null}
      </div>

      <nav aria-label="Sidebar navigation" className="flex-1 space-y-1 p-3">
        {visibleItems.map((item) => {
          const link = (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === ROUTES.DASHBOARD}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium no-underline transition-colors',
                  collapsed ? 'justify-center px-2' : '',
                  isActive
                    ? 'bg-[var(--color-primary-subtle)] text-[var(--color-primary)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]',
                )
              }
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </NavLink>
          );

          return collapsed ? (
            <Tooltip key={item.key} title={item.label} placement="right">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      {!collapsed ? (
        <div className="border-t border-[var(--color-border)] px-4 py-3 text-xs text-[var(--color-text-muted)]">
          Environment: <span className="font-medium capitalize">{appConfig.environment}</span>
        </div>
      ) : null}
    </div>
  );
}

export function DashboardLayout({
  navItems = DASHBOARD_NAV_ITEMS,
  onLogout,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const user = useAuthUser();
  const collapsed = useSidebarCollapsed();
  const mobileNavOpen = useMobileNavOpen();
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const initials =
    user?.fullName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ?? 'U';

  const profileMenuItems: MenuProps['items'] = [
    {
      key: 'user-info',
      label: (
        <div className="px-1 py-0.5">
          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            {user?.fullName ?? 'Guest'}
          </p>
          <p className="text-xs text-[var(--color-text-muted)]">{user?.email ?? ''}</p>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    {
      key: 'settings',
      icon: <Settings className="h-4 w-4" aria-hidden="true" />,
      label: 'Workspace Settings',
      onClick: () => {
        void navigate(ROUTES.SETTINGS);
      },
    },
    {
      key: 'logout',
      icon: <LogOut className="h-4 w-4" aria-hidden="true" />,
      label: 'Sign out',
      danger: true,
      onClick: () => {
        void onLogout?.();
      },
    },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Primary sidebar"
        className={cn(
          'hidden shrink-0 border-r border-[var(--color-border)] bg-[var(--color-bg-surface)] transition-[width] duration-200 lg:block',
          collapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]',
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent items={navItems} collapsed={collapsed} user={user} />
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      <Drawer
        placement="left"
        open={mobileNavOpen}
        onClose={() => {
          setMobileNavOpen(false);
        }}
        size={260}
        styles={{ body: { padding: 0 }, header: { display: 'none' } }}
      >
        <SidebarContent
          items={navItems}
          collapsed={false}
          user={user}
          onNavigate={() => {
            setMobileNavOpen(false);
          }}
        />
      </Drawer>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-[var(--z-sticky)] flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-bg-surface)]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="lg:hidden"
              aria-label="Open navigation menu"
              icon={<Menu className="h-5 w-5" aria-hidden="true" />}
              onClick={() => {
                setMobileNavOpen(true);
              }}
            />
            <Button
              variant="ghost"
              className="hidden lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              icon={
                collapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )
              }
              onClick={toggleSidebar}
            />
            <Link
              to={ROUTES.DASHBOARD}
              className="text-sm font-medium text-[var(--color-text-secondary)] no-underline hover:text-[var(--color-text-primary)] lg:hidden"
            >
              {appConfig.name}
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Dropdown
              menu={{ items: profileMenuItems }}
              trigger={['click']}
              placement="bottomRight"
            >
              <button
                type="button"
                aria-label="Open user account menu"
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-transparent px-2 py-1 text-left transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-bg-muted)]"
              >
                <Avatar
                  size={32}
                  src={user?.avatarUrl}
                  icon={!user ? <UserIcon className="h-4 w-4" /> : undefined}
                  className="bg-[var(--color-primary)] text-xs font-semibold text-white"
                >
                  {initials}
                </Avatar>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold leading-tight text-[var(--color-text-primary)]">
                    {user?.fullName ?? 'Guest User'}
                  </p>
                  <p className="text-[11px] capitalize leading-tight text-[var(--color-text-muted)]">
                    {user?.role ?? 'member'}
                  </p>
                </div>
                <ChevronDown
                  className="h-3.5 w-3.5 text-[var(--color-text-muted)]"
                  aria-hidden="true"
                />
              </button>
            </Dropdown>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          <Outlet />
        </main>

        <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-surface)] px-6 py-3 text-xs text-[var(--color-text-muted)]">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <span>
              &copy; {CURRENT_YEAR} {appConfig.name}
            </span>
            <span>v{appConfig.version}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
