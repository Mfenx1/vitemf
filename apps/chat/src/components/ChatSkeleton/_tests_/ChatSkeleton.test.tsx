import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChatSkeleton } from '../ChatSkeleton';

describe('ChatSkeleton', () => {
  it('имеет role="status" и aria-label для доступности', () => {
    render(<ChatSkeleton />);
    const status = screen.getByRole('status', { name: 'Загрузка чата' });
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-live', 'polite');
  });

  it('рендерит структуру скелетона: шапка, верхняя строка, блок сообщений, ввод', () => {
    const { container } = render(<ChatSkeleton />);
    expect(container.querySelector('header')).toBeInTheDocument();
    const topRow = container.querySelector('[class*="topRow"]');
    expect(topRow).toBeInTheDocument();
    const messagesWrapper = container.querySelector('[class*="messagesWrapper"]');
    expect(messagesWrapper).toBeInTheDocument();
    const inputWrapper = container.querySelector('[class*="inputWrapper"]');
    expect(inputWrapper).toBeInTheDocument();
  });

  it('скрывает декоративные элементы от скринридеров', () => {
    const { container } = render(<ChatSkeleton />);
    const hidden = container.querySelectorAll('[aria-hidden="true"]');
    expect(hidden.length).toBeGreaterThan(0);
  });
});
