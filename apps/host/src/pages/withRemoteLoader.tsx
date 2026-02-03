import { ErrorBoundary } from '@repo/shared/components';
import type { ComponentType } from 'react';
import { useCallback, useEffect, useState } from 'react';

import { DefaultSkeleton, RemoteLoadError } from '$components';

const loadWithRetries = async <T,>(loader: () => Promise<T>, retries = 2): Promise<T> => {
  try {
    return await loader();
  } catch (err) {
    if (retries <= 0) throw err;

    return loadWithRetries(loader, retries - 1);
  }
};

export const withRemoteLoader = <P extends object>(
  loader: () => Promise<{ default: ComponentType<P> }>,
  moduleName: string
): ComponentType<P> => {
  const RemoteRoute = (props: P) => {
    const [Component, setComponent] = useState<ComponentType<P> | null>(null);
    const [error, setError] = useState<Error | null>(null);

    const load = useCallback(() => {
      setComponent(null);
      setError(null);

      loadWithRetries(loader)
        .then((mod) => {
          setComponent(() => mod.default);
        })
        .catch((err) => {
          setError(err instanceof Error ? err : new Error(String(err)));
        });
    }, []);

    const renderError = useCallback(
      (err: Error) => <RemoteLoadError module={moduleName} error={err} onRetry={load} />,
      [load]
    );

    useEffect(() => {
      queueMicrotask(() => load());
    }, [load]);

    if (error) {
      return <RemoteLoadError module={moduleName} error={error} onRetry={load} />;
    }

    if (!Component) {
      return <DefaultSkeleton />;
    }

    return (
      <ErrorBoundary fallback={renderError}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };

  return RemoteRoute;
};
