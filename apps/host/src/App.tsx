import '@repo/shared/styles/base.css';

import { ROUTE_SEGMENTS, ROUTES } from '@repo/shared';
import { ErrorBoundary } from '@repo/shared/components';
import { StrictMode, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { AppLayout, ChatWidget } from '$components';
import { withRemoteLoader } from '$pages';
import { store } from '$store';
import { prefetchAllRemotes, remoteLoaders } from '$utils';

const Home = withRemoteLoader(remoteLoaders.home, 'Home');
const Chat = withRemoteLoader(remoteLoaders.chat, 'Chat');
const News = withRemoteLoader(remoteLoaders.news, 'News');

const PrefetchOnIdle = () => {
  useEffect(() => {
    const id = requestIdleCallback(() => prefetchAllRemotes(), { timeout: 2000 });

    return () => cancelIdleCallback(id);
  }, []);

  return null;
};

const layoutRoutes = [
  { index: true as const, Component: Home },
  { path: ROUTE_SEGMENTS.CHAT, Component: Chat },
  { path: ROUTE_SEGMENTS.NEWS, Component: News },
];

const App = () => (
  <Provider store={store}>
    <ErrorBoundary>
      <BrowserRouter>
        <PrefetchOnIdle />
        <Routes>
          <Route path={ROUTES.HOME} element={<AppLayout />}>
            {layoutRoutes.map((route) =>
              route.index ? (
                <Route key="index" index element={<route.Component />} />
              ) : (
                <Route key={route.path} path={route.path} element={<route.Component />} />
              )
            )}
          </Route>
        </Routes>
        <ChatWidget />
      </BrowserRouter>
    </ErrorBoundary>
  </Provider>
);

export const renderApp = (root: HTMLElement | null): void => {
  if (root == null) return;
  ReactDOM.createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
};
