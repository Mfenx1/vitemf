import '@repo/shared/styles/base.css';

import { ErrorBoundary } from '@repo/shared/components';
import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';

import { Chat } from './App';

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <StrictMode>
      <ErrorBoundary>
        <Chat />
      </ErrorBoundary>
    </StrictMode>
  );
}
