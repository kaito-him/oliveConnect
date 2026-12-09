import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import routes from './routeRegistry.js';
import { useAuth } from '../controllers/AuthController.jsx';
import PublicLayout from '../views/layouts/PublicLayout.jsx';
import AppLayout from '../views/layouts/AppLayout.jsx';
import RouteGuard from '../views/components/RouteGuard.jsx';
import NotFoundPage from '../views/pages/NotFoundPage.jsx';
import Spinner from '../views/components/ui/Spinner.jsx';

function LoadingFallback() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '50vh',
      }}
    >
      <Spinner size="lg" />
    </div>
  );
}

// Lazy components are created once, not on every render, so pages are not remounted.
const entries = routes.map((entry) => ({ entry, Page: React.lazy(entry.loader) }));

/** 'public' | 'app' | 'auto' (auto = AppLayout when logged in, PublicLayout otherwise). */
function Layout({ layout = 'public', children }) {
  const { user } = useAuth();
  const useAppLayout = layout === 'app' || (layout === 'auto' && !!user);
  return useAppLayout ? <AppLayout>{children}</AppLayout> : <PublicLayout>{children}</PublicLayout>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {entries.map(({ entry, Page }) => (
        <Route
          key={entry.path}
          path={entry.path}
          element={
            <RouteGuard access={entry.access} roles={entry.roles}>
              <Layout layout={entry.layout}>
                <Suspense fallback={<LoadingFallback />}>
                  <Page />
                </Suspense>
              </Layout>
            </RouteGuard>
          }
        />
      ))}
      <Route
        path="*"
        element={
          <Layout layout="auto">
            <NotFoundPage />
          </Layout>
        }
      />
    </Routes>
  );
}
