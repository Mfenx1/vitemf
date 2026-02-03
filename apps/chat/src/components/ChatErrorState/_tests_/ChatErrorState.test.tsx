import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatErrorState } from '../ChatErrorState';

describe('ChatErrorState', () => {
  it('отображает заголовок ошибки', () => {
    render(<ChatErrorState />);
    expect(screen.getByText('Не удалось загрузить чат')).toBeInTheDocument();
  });

  it('отображает подсказку для пользователя', () => {
    render(<ChatErrorState />);
    expect(screen.getByText('Проверьте соединение и обновите страницу')).toBeInTheDocument();
  });

  it('имеет role="alert" и aria-label для доступности', () => {
    render(<ChatErrorState />);
    const alert = screen.getByRole('alert', { name: 'Ошибка загрузки чата' });
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveAttribute('aria-live', 'assertive');
  });
});
