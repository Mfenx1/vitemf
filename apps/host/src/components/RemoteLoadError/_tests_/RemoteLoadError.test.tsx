import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RemoteLoadError } from '../RemoteLoadError';

describe('RemoteLoadError', () => {
  it('отображает название модуля и сообщение об ошибке', () => {
    const error = new Error('Failed to fetch');
    render(<RemoteLoadError module="Chat" error={error} onRetry={vi.fn()} />);

    expect(
      screen.getByRole('heading', { name: /Модуль «Chat» не загрузился/ })
    ).toBeInTheDocument();
    expect(screen.getByText('Failed to fetch')).toBeInTheDocument();
  });

  it('имеет role="alert" для доступности', () => {
    render(<RemoteLoadError module="News" error={new Error('err')} onRetry={vi.fn()} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('вызывает onRetry при клике на кнопку', async () => {
    const onRetry = vi.fn();
    render(<RemoteLoadError module="Home" error={new Error('err')} onRetry={onRetry} />);

    await userEvent.click(screen.getByRole('button', { name: 'Повторить загрузку' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
