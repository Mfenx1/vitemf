import '@repo/shared/styles/base.css';

import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';

import { Home } from './App';

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <StrictMode>
      <Home />
    </StrictMode>
  );
}
