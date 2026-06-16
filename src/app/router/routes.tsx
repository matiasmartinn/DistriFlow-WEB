/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';

import { AuthenticatedLayout } from 'app/layouts/authenticated-layout';
import { PublicLayout } from 'app/layouts/public-layout';
import { LoadingState } from 'shared/components/loading-state';

import { AdministratorGuard, AuthenticatedGuard, PublicOnlyGuard } from './auth-guards';
import { PATHS } from './paths';

const LoginPage = lazy(() =>
  import('features/auth/login-page').then((module) => ({ default: module.LoginPage })),
);
const OnboardingPage = lazy(() =>
  import('features/auth/onboarding-page').then((module) => ({ default: module.OnboardingPage })),
);
const DashboardPage = lazy(() =>
  import('features/dashboard/dashboard-page').then((module) => ({ default: module.DashboardPage })),
);
const ProductsPage = lazy(() =>
  import('features/products/products-page').then((module) => ({ default: module.ProductsPage })),
);
const StockPage = lazy(() =>
  import('features/stock/stock-page').then((module) => ({ default: module.StockPage })),
);
const CustomersPage = lazy(() =>
  import('features/customers/customers-page').then((module) => ({ default: module.CustomersPage })),
);
const PriceListsPage = lazy(() =>
  import('features/price-lists/price-lists-page').then((module) => ({
    default: module.PriceListsPage,
  })),
);
const OrdersPage = lazy(() =>
  import('features/orders/orders-page').then((module) => ({ default: module.OrdersPage })),
);
const UsersPage = lazy(() =>
  import('features/users/users-page').then((module) => ({ default: module.UsersPage })),
);
const SettingsPage = lazy(() =>
  import('features/settings/settings-page').then((module) => ({
    default: module.SettingsPage,
  })),
);

const withSuspense = (element: ReactNode) => (
  <Suspense fallback={<LoadingState label="Cargando pantalla..." />}>{element}</Suspense>
);

export const routes: RouteObject[] = [
  {
    element: <PublicOnlyGuard />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: PATHS.public.login, element: withSuspense(<LoginPage />) },
          { path: PATHS.public.onboarding, element: withSuspense(<OnboardingPage />) },
        ],
      },
    ],
  },
  {
    element: <AuthenticatedGuard />,
    children: [
      {
        element: <AuthenticatedLayout />,
        children: [
          { path: PATHS.app.dashboard, element: withSuspense(<DashboardPage />) },
          { path: PATHS.app.products, element: withSuspense(<ProductsPage />) },
          { path: PATHS.app.stock, element: withSuspense(<StockPage />) },
          { path: PATHS.app.customers, element: withSuspense(<CustomersPage />) },
          {
            path: PATHS.app.priceLists,
            element: <AdministratorGuard>{withSuspense(<PriceListsPage />)}</AdministratorGuard>,
          },
          { path: PATHS.app.orders, element: withSuspense(<OrdersPage />) },
          {
            path: PATHS.app.users,
            element: <AdministratorGuard>{withSuspense(<UsersPage />)}</AdministratorGuard>,
          },
          {
            path: PATHS.app.settings,
            element: <AdministratorGuard>{withSuspense(<SettingsPage />)}</AdministratorGuard>,
          },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to={PATHS.app.dashboard} replace /> },
  { path: '*', element: <Navigate to={PATHS.app.dashboard} replace /> },
];
