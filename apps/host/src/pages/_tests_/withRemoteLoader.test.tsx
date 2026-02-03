import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { withRemoteLoader } from '../withRemoteLoader';

const MockComponent = () => <div data-testid="mock-content">Loaded</div>;

describe('withRemoteLoader', () => {
  it('показывает DefaultSkeleton при загрузке', () => {
    const loader = vi.fn(() => new Promise<{ default: typeof MockComponent }>(() => {}));
    const Remote = withRemoteLoader(loader, 'Test');
    render(<Remote />);

    expect(screen.getByRole('status', { name: 'Загрузка' })).toBeInTheDocument();
  });

  it('рендерит компонент после успешной загрузки', async () => {
    const loader = vi.fn().mockResolvedValue({ default: MockComponent });
    const Remote = withRemoteLoader(loader, 'Test');
    render(<Remote />);

    await waitFor(() => {
      expect(screen.getByTestId('mock-content')).toBeInTheDocument();
    });
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });

  it('показывает RemoteLoadError при ошибке загрузки', async () => {
    const loader = vi.fn().mockRejectedValue(new Error('Load failed'));
    const Remote = withRemoteLoader(loader, 'Test');
    render(<Remote />);

    await waitFor(
      () => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/Модуль «Test» не загрузился/)).toBeInTheDocument();
        expect(screen.getByText('Load failed')).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
  });

  it('при нажатии «Повторить загрузку» вызывает loader снова', async () => {
    const loader = vi
      .fn()
      .mockRejectedValueOnce(new Error('Fail'))
      .mockRejectedValueOnce(new Error('Fail'))
      .mockRejectedValueOnce(new Error('Fail'))
      .mockResolvedValueOnce({ default: MockComponent });
    const Remote = withRemoteLoader(loader, 'Test');
    render(<Remote />);

    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: 'Повторить загрузку' })).toBeInTheDocument();
      },
      { timeout: 5000 }
    );

    await userEvent.click(screen.getByRole('button', { name: 'Повторить загрузку' }));

    await waitFor(() => {
      expect(screen.getByTestId('mock-content')).toBeInTheDocument();
    });
    expect(loader).toHaveBeenCalledTimes(4);
  });
});
