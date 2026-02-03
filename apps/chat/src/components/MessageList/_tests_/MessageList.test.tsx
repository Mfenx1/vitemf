import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { toBranded } from '$types';
import { createMockMessage } from '$testUtils';
import { MessageList } from '../MessageList';

const toMessageId = toBranded<'MessageId'>();

describe('MessageList', () => {
  it('отображает пустое состояние при отсутствии сообщений', () => {
    render(<MessageList />);
    expect(screen.getByText('Сообщений пока нет')).toBeInTheDocument();
  });

  it('отображает пустое состояние при пустом массиве сообщений', () => {
    render(<MessageList messages={[]} />);
    expect(screen.getByText('Сообщений пока нет')).toBeInTheDocument();
  });

  it('отображает сообщение с автором, текстом и временем', () => {
    const messages = [createMockMessage('Привет', 'me')];
    render(<MessageList messages={messages} />);
    expect(screen.getByText('Вы')).toBeInTheDocument();
    expect(screen.getByText('Привет')).toBeInTheDocument();
    expect(screen.getByText('12:00')).toBeInTheDocument();
  });

  it('отображает сообщение сервера с автором «Сервер»', () => {
    const messages = [
      { ...createMockMessage('Ответ', 'server'), id: toMessageId(2), time: '12:01' },
    ];
    render(<MessageList messages={messages} />);
    expect(screen.getByText('Сервер')).toBeInTheDocument();
    expect(screen.getByText('Ответ')).toBeInTheDocument();
  });

  it('отображает несколько сообщений', () => {
    const messages = [
      createMockMessage('First', 'me'),
      { ...createMockMessage('Second', 'server'), id: toMessageId(2), time: '12:01' },
    ];
    render(<MessageList messages={messages} />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
    expect(screen.getByText('Вы')).toBeInTheDocument();
    expect(screen.getByText('Сервер')).toBeInTheDocument();
  });
});
