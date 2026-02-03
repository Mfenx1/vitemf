import '@repo/shared/styles/base.css';

import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';

import { News } from './App';

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(
    <StrictMode>
      <News />
    </StrictMode>
  );
}
