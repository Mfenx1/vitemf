import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { AppLayout } from '../AppLayout';

const renderWithRouter = (initialEntries: string[] = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<span>Home content</span>} />
          <Route path="chat" element={<span>Chat content</span>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe('AppLayout', () => {
  it('отображает навигацию', () => {
    renderWithRouter();
    expect(screen.getByRole('navigation', { name: 'Основная навигация' })).toBeInTheDocument();
  });

  it('отображает main с контентом outlet', () => {
    renderWithRouter();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByText('Home content')).toBeInTheDocument();
  });

  it('рендерит outlet для активного маршрута', () => {
    renderWithRouter(['/chat']);
    expect(screen.getByText('Chat content')).toBeInTheDocument();
  });
});
