import { ErrorBoundary } from '@repo/shared/components';
import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { AppNav } from '../AppNav';
import { DefaultSkeleton } from '../DefaultSkeleton';
import styles from './AppLayout.module.css';

export const AppLayout = () => {
  const location = useLocation();

  return (
    <div className={styles.layout}>
      <AppNav />
      <main className={styles.main}>
        <ErrorBoundary resetKeys={[location.pathname]}>
          <Suspense fallback={<DefaultSkeleton />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
};
