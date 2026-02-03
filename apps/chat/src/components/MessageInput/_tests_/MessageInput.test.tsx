import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { MessageInput } from '../MessageInput';

describe('MessageInput', () => {
  it('отображает поле ввода и кнопку отправки', () => {
    render(<MessageInput onSend={vi.fn()} disabled={false} />);
    expect(screen.getByPlaceholderText(/введите сообщение/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /отправить/i })).toBeInTheDocument();
  });

  it('кнопка отправки отключена при пустом поле ввода', () => {
    render(<MessageInput onSend={vi.fn()} disabled={false} />);
    expect(screen.getByRole('button', { name: /отправить/i })).toBeDisabled();
  });

  it('вызывает onSend с обрезанным текстом при отправке', async () => {
    const onSend = vi.fn();
    render(<MessageInput onSend={onSend} disabled={false} />);
    await userEvent.type(screen.getByRole('textbox'), '  hello  ');
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));
    expect(onSend).toHaveBeenCalledWith('hello');
  });

  it('очищает поле ввода после отправки', async () => {
    const onSend = vi.fn();
    render(<MessageInput onSend={onSend} disabled={false} />);
    await userEvent.type(screen.getByRole('textbox'), 'hi');
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('не вызывает onSend при disabled', async () => {
    const onSend = vi.fn();
    render(<MessageInput onSend={onSend} disabled={true} />);
    await userEvent.type(screen.getByRole('textbox'), 'hi');
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));
    expect(onSend).not.toHaveBeenCalled();
  });

  it('кнопка отправки отключена при disabled=true', () => {
    render(<MessageInput onSend={vi.fn()} disabled={true} />);
    expect(screen.getByRole('button', { name: /отправить/i })).toBeDisabled();
  });

  it('не вызывает onSend при отправке только пробелов', async () => {
    const onSend = vi.fn();
    render(<MessageInput onSend={onSend} disabled={false} />);
    await userEvent.type(screen.getByRole('textbox'), '   ');
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));
    expect(onSend).not.toHaveBeenCalled();
  });

  it('передаёт длинный текст в onSend без обрезки', async () => {
    const onSend = vi.fn();
    const longText = 'а'.repeat(500);
    render(<MessageInput onSend={onSend} disabled={false} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: longText } });
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));
    expect(onSend).toHaveBeenCalledWith(longText);
  });
});
