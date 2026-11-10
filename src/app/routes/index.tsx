import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShellLayout } from '@/app/layouts/AppShellLayout';
import { ErrorBoundary } from './ErrorBoundary';
import { NotFound } from './NotFound';

// Feature Views
import { OverviewPage } from '@/features/overview/OverviewPage';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import { ContentStudioPage } from '@/features/content/ContentStudioPage';
import { PostsPage } from '@/features/content/PostsPage';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { ApprovalsPage } from '@/features/approvals/ApprovalsPage';
import { AccountsPage } from '@/features/accounts/AccountsPage';
import { MediaLibraryPage } from '@/features/media/MediaLibraryPage';
import { TeamPage } from '@/features/team/TeamPage';
import { ChatPage } from '@/features/chat/ChatPage';
import { NotificationsPage } from '@/features/notifications/NotificationsPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { ActivityLogPage } from '@/features/activity/ActivityLogPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/app/summit-agency/overview" replace />,
  },
  {
    path: '/overview',
    element: <Navigate to="/app/summit-agency/overview" replace />,
  },
  {
    path: '/analytics',
    element: <Navigate to="/app/summit-agency/analytics" replace />,
  },
  {
    path: '/accounts',
    element: <Navigate to="/app/summit-agency/accounts" replace />,
  },
  {
    path: '/content',
    element: <Navigate to="/app/summit-agency/studio" replace />,
  },
  {
    path: '/posts',
    element: <Navigate to="/app/summit-agency/posts" replace />,
  },
  {
    path: '/calendar',
    element: <Navigate to="/app/summit-agency/calendar" replace />,
  },
  {
    path: '/media',
    element: <Navigate to="/app/summit-agency/media" replace />,
  },
  {
    path: '/approvals',
    element: <Navigate to="/app/summit-agency/approvals" replace />,
  },
  {
    path: '/team',
    element: <Navigate to="/app/summit-agency/team" replace />,
  },
  {
    path: '/chat',
    element: <Navigate to="/app/summit-agency/chat" replace />,
  },
  {
    path: '/notifications',
    element: <Navigate to="/app/summit-agency/notifications" replace />,
  },
  {
    path: '/reports',
    element: <Navigate to="/app/summit-agency/reports" replace />,
  },
  {
    path: '/activity',
    element: <Navigate to="/app/summit-agency/activity" replace />,
  },
  {
    path: '/settings',
    element: <Navigate to="/app/summit-agency/settings" replace />,
  },
  {
    path: '/app/:workspaceSlug',
    element: <AppShellLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        index: true,
        element: <Navigate to="overview" replace />,
      },
      {
        path: 'overview',
        element: <OverviewPage />,
      },
      {
        path: 'analytics',
        element: <AnalyticsPage />,
      },
      {
        path: 'studio',
        element: <ContentStudioPage />,
      },
      {
        path: 'posts',
        element: <PostsPage />,
      },
      {
        path: 'calendar',
        element: <CalendarPage />,
      },
      {
        path: 'approvals',
        element: <ApprovalsPage />,
      },
      {
        path: 'accounts',
        element: <AccountsPage />,
      },
      {
        path: 'media',
        element: <MediaLibraryPage />,
      },
      {
        path: 'team',
        element: <TeamPage />,
      },
      {
        path: 'chat',
        element: <ChatPage />,
      },
      {
        path: 'notifications',
        element: <NotificationsPage />,
      },
      {
        path: 'reports',
        element: <ReportsPage />,
      },
      {
        path: 'activity',
        element: <ActivityLogPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);
