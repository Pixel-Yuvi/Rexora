import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: number | string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger';
  roles?: Array<'owner' | 'admin' | 'editor' | 'analyst' | 'viewer'>;
  shortcut?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
  isCurrent?: boolean;
}
