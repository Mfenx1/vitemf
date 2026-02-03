import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { UrlSwitch } from '../UrlSwitch';

vi.mock('$utils', () => ({
  isFakeUrl: vi.fn(),
  toggleFakeUrl: vi.fn(),
  delay: vi.fn(() => Promise.resolve()),
}));

vi.mock('$services', () => ({
  reconnectSocket: vi.fn(),
  disconnectSocket: vi.fn(),
}));

beforeEach(async () => {
  vi.mocked((await import('$utils')).isFakeUrl).mockReturnValue(false);
});

describe('UrlSwitch', () => {
  it('отображает чекбокс с заголовком для URL по умолчанию', () => {
    render(<UrlSwitch />);
    const label = screen.getByTitle(/URL:/i);
    expect(label).toBeInTheDocument();
    expect(label).toHaveAttribute('title', 'URL: обычный');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('отображает отмеченным, когда isFakeUrl возвращает true', async () => {
    vi.mocked((await import('$utils')).isFakeUrl).mockReturnValue(true);
    render(<UrlSwitch />);
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.getByTitle(/URL:/i)).toHaveAttribute('title', 'URL: фейк');
  });

  it('вызывает disconnectSocket, toggleFakeUrl, reconnectSocket при переключении', async () => {
    const { disconnectSocket, reconnectSocket } = await import('$services');
    const { toggleFakeUrl } = await import('$utils');
    render(<UrlSwitch />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(disconnectSocket).toHaveBeenCalled();
    expect(toggleFakeUrl).toHaveBeenCalled();
    expect(reconnectSocket).toHaveBeenCalled();
  });
});
