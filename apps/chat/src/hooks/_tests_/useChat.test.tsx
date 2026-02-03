import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import {
  renderWithStore,
  screen,
  createQueryData,
  createUseMessagesQueryResult,
  createMockMessage,
  defaultQueryData,
} from '$testUtils';
import { toBranded } from '$types';
import { chatApi } from '$services';
import type { AppStore } from '$store';
import { useChat } from '../useChat';
import { CONNECTION_STATUS } from '$constants';

const TestChatConsumer = () => {
  const { messages, status, errorMessage, isInputDisabled, handleSendMessage, isLoading, isError } =
    useChat();

  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="is-loading">{String(isLoading)}</span>
      <span data-testid="is-error">{String(isError)}</span>
      <span data-testid="is-input-disabled">{String(isInputDisabled)}</span>
      {errorMessage != null ? <span data-testid="error-message">{errorMessage}</span> : null}
      <ul data-testid="messages">
        {messages.map((m) => (
          <li key={m.id}>
            {m.sender}: {m.text}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => handleSendMessage('тест')} disabled={isInputDisabled}>
        Отправить
      </button>
    </div>
  );
};

const createTestStore = (): AppStore =>
  configureStore({
    reducer: { [chatApi.reducerPath]: chatApi.reducer },
    middleware: (g) => g().concat(chatApi.middleware),
  });

const { mockSend } = vi.hoisted(() => ({
  mockSend: vi.fn(),
}));
vi.mock('$utils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('$utils')>();

  return {
    ...actual,
    createMessage: vi.fn((text: string, sender: 'me' | 'server') => ({
      id: toBranded<'MessageId'>()(1),
      text,
      sender,
      time: '12:00',
    })),
    websocketManager: {
      connect: vi.fn(),
      close: vi.fn(),
      send: mockSend,
    },
  };
});

vi.mock('$services', async (importOriginal) => {
  const mod = await importOriginal<typeof import('$services')>();

  return {
    ...mod,
    useMessagesQuery: vi.fn(),
  };
});

beforeEach(async () => {
  const { useMessagesQuery } = await import('$services');
  vi.mocked(useMessagesQuery).mockReturnValue(
    createUseMessagesQueryResult(defaultQueryData) as ReturnType<typeof useMessagesQuery>
  );
});

describe('useChat', () => {
  it('возвращает статус, сообщения и флаги из useMessagesQuery', () => {
    renderWithStore(<TestChatConsumer />);
    expect(screen.getByTestId('status')).toHaveTextContent(CONNECTION_STATUS.CONNECTING);
    expect(screen.getByTestId('is-loading')).toHaveTextContent('false');
    expect(screen.getByTestId('is-error')).toHaveTextContent('false');
    expect(screen.getByTestId('is-input-disabled')).toHaveTextContent('true');
    expect(screen.getByTestId('messages')).toBeInTheDocument();
    expect(screen.getByTestId('messages').children).toHaveLength(0);
  });

  it('при status CONNECTED возвращает isInputDisabled: false', async () => {
    const { useMessagesQuery } = await import('$services');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(
        createQueryData({ status: CONNECTION_STATUS.CONNECTED })
      ) as ReturnType<typeof useMessagesQuery>
    );
    renderWithStore(<TestChatConsumer />);
    expect(screen.getByTestId('is-input-disabled')).toHaveTextContent('false');
    expect(screen.getByRole('button', { name: /отправить/i })).not.toBeDisabled();
  });

  it('отображает сообщения из data.messages', async () => {
    const { useMessagesQuery } = await import('$services');
    const msg = createMockMessage('привет от сервера', 'server');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(createQueryData({ messages: [msg] })) as ReturnType<
        typeof useMessagesQuery
      >
    );
    renderWithStore(<TestChatConsumer />);
    const listItem = screen.getByRole('listitem');
    expect(listItem).toHaveTextContent('привет от сервера');
    expect(listItem).toHaveTextContent('server');
  });

  it('отображает errorMessage из data', async () => {
    const { useMessagesQuery } = await import('$services');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(
        createQueryData({ errorMessage: 'Ошибка соединения' })
      ) as ReturnType<typeof useMessagesQuery>
    );
    renderWithStore(<TestChatConsumer />);
    expect(screen.getByTestId('error-message')).toHaveTextContent('Ошибка соединения');
  });

  it('handleSendMessage добавляет сообщение в кэш и вызывает мутацию sendMessage', async () => {
    const { useMessagesQuery } = await import('$services');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(
        createQueryData({ status: CONNECTION_STATUS.CONNECTED })
      ) as ReturnType<typeof useMessagesQuery>
    );
    mockSend.mockReturnValue(true);
    const testStore = createTestStore();
    await testStore.dispatch(chatApi.endpoints.messages.initiate());
    const updateQueryDataSpy = vi.spyOn(chatApi.util, 'updateQueryData');

    renderWithStore(<TestChatConsumer />, { store: testStore });
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));

    expect(updateQueryDataSpy).toHaveBeenCalledWith('messages', undefined, expect.any(Function));
    const messagesData = chatApi.endpoints.messages.select(undefined)(testStore.getState())?.data;
    expect(messagesData?.messages).toBeDefined();
    expect(messagesData?.messages).toContainEqual(
      expect.objectContaining({ text: 'тест', sender: 'me' })
    );
    expect(mockSend).toHaveBeenCalledWith('тест');
    updateQueryDataSpy.mockRestore();
  });
});
