import { Navigate, type RouteObject } from 'react-router-dom';
import { ApprovalsPage } from '../features/approvals/components/ApprovalsPage';
import { ForgotPasswordPage, ResetPasswordPage } from '../features/auth/components/PasswordPages';
import { LoginPage } from '../features/auth/components/LoginPage';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { GrantsPage } from '../features/grants/components/GrantsPage';
import { ADMIN_ROLES, APPROVER_ROLES } from '../features/auth/roles';
import { ReportsPage } from '../features/reports/components/ReportsPage';
import { MyReservationsPage } from '../features/reservations/components/MyReservationsPage';
import { ResourceCalendarPage } from '../features/resources/components/ResourceCalendarPage';
import { ResourceDetailPage } from '../features/resources/components/ResourceDetailPage';
import { ResourcesPage } from '../features/resources/components/ResourcesPage';
import { UsersPage } from '../features/users/components/UsersPage';
import { AppLayout } from '../shared/components/AppLayout';
import { NotFoundPage } from '../shared/components/NotFoundPage';

/**
 * Toate rutele aplicației. `/login` este publică; restul trec prin `ProtectedRoute`. Paginile noi
 * se adaugă ca rute copil ale layout-ului; o pagină doar pentru anumite roluri se înfășoară în
 * `{ element: <ProtectedRoute roles={[...]} />, children: [...] }`.
 */
export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/am-uitat-parola', element: <ForgotPasswordPage /> },
  { path: '/resetare-parola', element: <ResetPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'resources', element: <ResourcesPage /> },
          { path: 'resources/:resourceId', element: <ResourceDetailPage /> },
          { path: 'calendar', element: <ResourceCalendarPage /> },
          { path: 'reservations', element: <MyReservationsPage /> },
          { path: 'grants', element: <GrantsPage /> },
          { path: 'reports', element: <ReportsPage /> },
          {
            element: <ProtectedRoute roles={APPROVER_ROLES} />,
            children: [{ path: 'approvals', element: <ApprovalsPage /> }],
          },
          {
            element: <ProtectedRoute roles={ADMIN_ROLES} />,
            children: [{ path: 'admin/users', element: <UsersPage /> }],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
