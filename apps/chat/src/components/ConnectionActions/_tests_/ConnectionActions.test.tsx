import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { ConnectionActions } from '../ConnectionActions';
import { CONNECTION_STATUS } from '$constants';

vi.mock('$utils', () => ({
  isFakeUrl: vi.fn(),
}));

vi.mock('$services', () => ({
  reconnectSocket: vi.fn(),
  disconnectSocket: vi.fn(),
}));

let services: typeof import('$services');

beforeEach(async () => {
  vi.mocked((await import('$utils')).isFakeUrl).mockReturnValue(false);
  services = await import('$services');
});

describe('ConnectionActions', () => {
  it('возвращает null, когда isFakeUrl равен true', async () => {
    vi.mocked((await import('$utils')).isFakeUrl).mockReturnValue(true);
    const { container } = render(<ConnectionActions status={CONNECTION_STATUS.CONNECTED} />);
    expect(container.firstChild).toBeNull();
  });

  it('показывает кнопку отключения при подключении и не фейковом URL', () => {
    render(<ConnectionActions status={CONNECTION_STATUS.CONNECTED} />);
    expect(screen.getByRole('button', { name: /разорвать соединение/i })).toBeInTheDocument();
  });

  it('показывает кнопку переподключения при статусе error', () => {
    render(<ConnectionActions status={CONNECTION_STATUS.ERROR} />);
    expect(screen.getByRole('button', { name: /переподключиться/i })).toBeInTheDocument();
  });

  it('показывает кнопку переподключения при статусе failed', () => {
    render(<ConnectionActions status={CONNECTION_STATUS.FAILED} />);
    expect(screen.getByRole('button', { name: /переподключиться/i })).toBeInTheDocument();
  });

  it('показывает кнопку переподключения при статусе disconnected', () => {
    render(<ConnectionActions status={CONNECTION_STATUS.DISCONNECTED} />);
    expect(screen.getByRole('button', { name: /переподключиться/i })).toBeInTheDocument();
  });

  it('вызывает disconnectSocket при клике по кнопке отключения', async () => {
    render(<ConnectionActions status={CONNECTION_STATUS.CONNECTED} />);
    await userEvent.click(screen.getByRole('button', { name: /разорвать соединение/i }));
    expect(services.disconnectSocket).toHaveBeenCalled();
  });

  it('вызывает reconnectSocket при клике по кнопке переподключения', async () => {
    render(<ConnectionActions status={CONNECTION_STATUS.ERROR} />);
    await userEvent.click(screen.getByRole('button', { name: /переподключиться/i }));
    expect(services.reconnectSocket).toHaveBeenCalled();
  });
});
