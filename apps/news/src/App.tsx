import type { Store } from '@reduxjs/toolkit';
import { ErrorBoundary } from '@repo/shared/components';
import { Provider } from 'react-redux';

import { NewsPage } from '$pages';
import { store } from '$store';

export interface NewsProps {
  store?: Store;
}

export const News = ({ store: storeProp }: NewsProps = {}) => (
  <ErrorBoundary>
    <Provider store={storeProp ?? store}>
      <NewsPage />
    </Provider>
  </ErrorBoundary>
);

export default News;
