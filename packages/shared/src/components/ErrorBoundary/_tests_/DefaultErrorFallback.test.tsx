import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { DefaultErrorFallback } from '../ErrorBoundary';

describe('DefaultErrorFallback', () => {
  it('отображает заголовок, сообщение об ошибке и подсказку', () => {
    const error = new Error('Текст ошибки');
    render(<DefaultErrorFallback error={error} reset={vi.fn()} />);
    expect(screen.getByRole('heading', { name: /что-то пошло не так/i })).toBeInTheDocument();
    expect(screen.getByText('Текст ошибки')).toBeInTheDocument();
    expect(
      screen.getByText(/если проблема повторяется, скопируйте сообщение/i)
    ).toBeInTheDocument();
  });

  it('имеет role="alert" и aria-describedby для доступности', () => {
    render(<DefaultErrorFallback error={new Error('x')} reset={vi.fn()} />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('aria-describedby', 'error-boundary-message');
  });

  it('при нажатии «Попробовать снова» вызывает reset', async () => {
    const reset = vi.fn();
    render(<DefaultErrorFallback error={new Error('err')} reset={reset} />);
    await userEvent.click(screen.getByRole('button', { name: /попробовать снова/i }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('при наличии navigator.clipboard показывает кнопку «Копировать сообщение» и копирует текст по клику', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const error = new Error('Сообщение для копирования');
    error.stack = 'Error: Сообщение для копирования\n  at test';
    render(<DefaultErrorFallback error={error} reset={vi.fn()} />);
    expect(screen.getByRole('button', { name: /копировать сообщение/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /копировать сообщение/i }));
    expect(writeText).toHaveBeenCalledWith(
      'Error: Сообщение для копирования\n\nError: Сообщение для копирования\n  at test'
    );
  });

  it('не показывает кнопку «Копировать сообщение», если clipboard недоступен', () => {
    const originalClipboard = navigator.clipboard;
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    render(<DefaultErrorFallback error={new Error('x')} reset={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /копировать сообщение/i })).not.toBeInTheDocument();
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
    });
  });
});
