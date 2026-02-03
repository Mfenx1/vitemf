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
import { Chat } from '../../../App';
import { CONNECTION_STATUS } from '$constants';

function createTestStore(): AppStore {
  return configureStore({
    reducer: { [chatApi.reducerPath]: chatApi.reducer },
    middleware: (g) => g().concat(chatApi.middleware),
  });
}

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
    isFakeUrl: vi.fn(() => false),
    toggleFakeUrl: vi.fn(),
    delay: vi.fn(() => Promise.resolve()),
    getWsUrl: vi.fn(() => 'wss://test'),
    websocketManager: {
      connect: vi.fn(),
      close: vi.fn(),
      send: vi.fn().mockReturnValue(true),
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

const renderChat = (options?: { store?: ReturnType<typeof createTestStore> }) =>
  renderWithStore(<Chat store={options?.store} />, options);

describe('Chat', () => {
  it('отображает заголовок и подзаголовок', () => {
    renderChat();
    expect(screen.getByRole('heading', { name: /чат/i })).toBeInTheDocument();
    expect(screen.getByText(/WebSocket \+ RTK Query/)).toBeInTheDocument();
  });

  it('отображает UrlSwitch и блок статуса', () => {
    renderChat();
    expect(screen.getByTitle(/URL:/i)).toBeInTheDocument();
    expect(screen.getByText('Подключаемся')).toBeInTheDocument();
  });

  it('отображает пустой список сообщений при отсутствии сообщений', () => {
    renderChat();
    expect(screen.getByText('Сообщений пока нет')).toBeInTheDocument();
  });

  it('отображает поле ввода отключённым при отсутствии подключения', () => {
    renderChat();
    expect(screen.getByRole('button', { name: /отправить/i })).toBeDisabled();
  });
});

describe('Chat с замоканным состоянием подключения', () => {
  it('включает кнопку отправки при подключении и вводе сообщения', async () => {
    const { useMessagesQuery } = await import('$services');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(
        createQueryData({ status: CONNECTION_STATUS.CONNECTED })
      ) as ReturnType<typeof useMessagesQuery>
    );

    renderChat();
    const input = screen.getByPlaceholderText(/введите сообщение/i);
    await userEvent.type(input, 'hi');
    expect(screen.getByRole('button', { name: /отправить/i })).not.toBeDisabled();
  });

  it('при отправке обновляет кэш и вызывает мутацию sendMessage', async () => {
    const { useMessagesQuery } = await import('$services');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(
        createQueryData({ status: CONNECTION_STATUS.CONNECTED })
      ) as ReturnType<typeof useMessagesQuery>
    );

    const testStore = createTestStore();
    await testStore.dispatch(chatApi.endpoints.messages.initiate());
    const updateQueryDataSpy = vi.spyOn(chatApi.util, 'updateQueryData');
    const { websocketManager } = await import('$utils');

    renderChat({ store: testStore });
    await userEvent.type(screen.getByPlaceholderText(/введите сообщение/i), 'привет');
    await userEvent.click(screen.getByRole('button', { name: /отправить/i }));

    expect(updateQueryDataSpy).toHaveBeenCalledWith('messages', undefined, expect.any(Function));
    const messagesData = chatApi.endpoints.messages.select(undefined)(testStore.getState())?.data;
    expect(messagesData?.messages).toBeDefined();
    expect(messagesData?.messages).toContainEqual(
      expect.objectContaining({ text: 'привет', sender: 'me' })
    );
    expect(websocketManager.send).toHaveBeenCalledWith('привет');
    updateQueryDataSpy.mockRestore();
  });

  it('отображает сообщения из query в списке', async () => {
    const { useMessagesQuery } = await import('$services');
    const serverMsg = createMockMessage('ответ сервера', 'server');
    vi.mocked(useMessagesQuery).mockReturnValue(
      createUseMessagesQueryResult(
        createQueryData({
          status: CONNECTION_STATUS.CONNECTED,
          messages: [serverMsg],
        })
      ) as ReturnType<typeof useMessagesQuery>
    );

    renderChat();
    expect(screen.getByText('Сервер')).toBeInTheDocument();
    expect(screen.getByText('ответ сервера')).toBeInTheDocument();
  });
});
