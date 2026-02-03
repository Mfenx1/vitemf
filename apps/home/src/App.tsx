import type { Store } from '@reduxjs/toolkit';
import { ErrorBoundary } from '@repo/shared/components';
import { Provider } from 'react-redux';

import { HomePage } from '$pages';
import { store } from '$store';

export interface HomeProps {
  store?: Store;
}

export const Home = ({ store: storeProp }: HomeProps = {}) => (
  <ErrorBoundary>
    <Provider store={storeProp ?? store}>
      <HomePage />
    </Provider>
  </ErrorBoundary>
);

export default Home;
