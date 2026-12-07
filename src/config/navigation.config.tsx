import { FolderKanban, LayoutDashboard, Settings } from 'lucide-react';
import type { ReactNode } from 'react';

import type { Permission, UserRole } from '@/constants/app.constants';
import { PERMISSIONS } from '@/constants/app.constants';
import { ROUTES } from '@/constants/route.constants';

export interface NavItem {
  key: string;
  label: string;
  path: string;
  icon: ReactNode;
  roles?: UserRole[];
  permissions?: Permission[];
}

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  {
    key: 'dashboard',
    label: 'Overview',
    path: ROUTES.DASHBOARD,
    icon: <LayoutDashboard className="h-4 w-4" aria-hidden="true" />,
    permissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    key: 'projects',
    label: 'Projects',
    path: ROUTES.PROJECTS,
    icon: <FolderKanban className="h-4 w-4" aria-hidden="true" />,
    permissions: [PERMISSIONS.PROJECTS_READ],
  },
  {
    key: 'settings',
    label: 'Settings',
    path: ROUTES.SETTINGS,
    icon: <Settings className="h-4 w-4" aria-hidden="true" />,
    permissions: [PERMISSIONS.SETTINGS_MANAGE],
  },
];
