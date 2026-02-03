import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppNav } from '../AppNav';

const renderWithRouter = (initialEntries: string[] = ['/']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <AppNav />
    </MemoryRouter>
  );

describe('AppNav', () => {
  it('отображает ссылки Главная, Чат, Новости', () => {
    renderWithRouter();
    expect(screen.getByRole('navigation', { name: 'Основная навигация' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Главная' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Чат' })).toHaveAttribute('href', '/chat');
    expect(screen.getByRole('link', { name: 'Новости' })).toHaveAttribute('href', '/news');
  });

  it('отмечает активную ссылку на главной при path /', () => {
    renderWithRouter(['/']);
    const homeLink = screen.getByRole('link', { name: 'Главная' });
    expect(homeLink).toHaveAttribute('href', '/');
    expect(homeLink.className).toMatch(/linkActive/);
  });

  it('отмечает активную ссылку на чат при path /chat', () => {
    renderWithRouter(['/chat']);
    const chatLink = screen.getByRole('link', { name: 'Чат' });
    expect(chatLink.className).toMatch(/linkActive/);
  });
});
