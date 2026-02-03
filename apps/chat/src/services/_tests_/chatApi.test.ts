import { configureStore } from '@reduxjs/toolkit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { chatApi, disconnectSocket, reconnectSocket } from '../chatApi';
import { CONNECTION_STATUS, ERRORS } from '$constants';

const createStore = () =>
  configureStore({
    reducer: { [chatApi.reducerPath]: chatApi.reducer },
    middleware: (g) => g().concat(chatApi.middleware),
  });

const getMessagesData = (store: ReturnType<typeof createStore>) =>
  chatApi.endpoints.messages.select(undefined)(store.getState())?.data;

type WsHandlers = {
  onOpen: () => void;
  onMessage: (e: MessageEvent) => void;
  onError: () => void;
  onClose: () => void;
};

const getConnectHandlers = (callIndex: number): WsHandlers => {
  const call = mockConnect.mock.calls[callIndex];
  const handlers = call?.[1];
  if (handlers == null) throw new Error('mockConnect was not called');

  return handlers as WsHandlers;
};

const { mockConnect, mockClose, mockSend, mockDelay, delayState } = vi.hoisted(() => {
  const delayState = { resolve: () => {} };

  return {
    mockConnect: vi.fn(),
    mockClose: vi.fn(),
    mockSend: vi.fn(),
    mockDelay: vi.fn(
      () =>
        new Promise<void>((r) => {
          delayState.resolve = r;
        })
    ),
    delayState,
  };
});
vi.mock('$utils', async (importOriginal) => {
  const { toBranded } = await import('$types');
  const actual = await importOriginal<typeof import('$utils')>();

  return {
    ...actual,
    createMessage: vi.fn((text: string, sender: string) => ({
      id: toBranded<'MessageId'>()(1),
      text,
      sender,
      time: '12:00',
    })),
    delay: mockDelay,
    getWsUrl: vi.fn(() => 'wss://test'),
    websocketManager: {
      connect: mockConnect,
      close: mockClose,
      send: mockSend,
    },
  };
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('chatApi', () => {
  describe('disconnectSocket', () => {
    it('вызывает websocketManager.close', () => {
      disconnectSocket();
      expect(mockClose).toHaveBeenCalled();
    });
  });

  describe('reconnectSocket', () => {
    it('не падает при вызове без активного сокета', () => {
      expect(() => reconnectSocket()).not.toThrow();
    });
  });

  describe('sendMessage mutation', () => {
    it('возвращает success: true при успешной отправке', async () => {
      mockSend.mockReturnValue(true);
      const store = createStore();
      const result = await store.dispatch(chatApi.endpoints.sendMessage.initiate('test'));
      expect('data' in result).toBe(true);
      if ('data' in result) {
        expect(result.data).toEqual({ success: true });
      }
      expect(mockSend).toHaveBeenCalledWith('test');
    });

    it('возвращает ошибку при неудачной отправке', async () => {
      mockSend.mockReturnValue(false);
      const store = createStore();
      const result = await store.dispatch(chatApi.endpoints.sendMessage.initiate('test'));
      expect('error' in result).toBe(true);
      if ('error' in result && 'data' in result.error) {
        expect(result.error.data).toBe('Соединение не установлено');
      }
    });
  });

  describe('messages query', () => {
    it('queryFn возвращает начальное состояние', async () => {
      const store = createStore();
      const result = await store.dispatch(chatApi.endpoints.messages.initiate());
      expect(result.data).toEqual({
        status: CONNECTION_STATUS.CONNECTING,
        errorMessage: undefined,
        messages: [],
      });
      expect(mockConnect).toHaveBeenCalledWith('wss://test', expect.any(Object));
    });
  });

  describe('messages query onCacheEntryAdded', () => {
    it('onOpen обновляет статус на CONNECTED', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      const handlers = getConnectHandlers(0);
      handlers.onOpen();
      expect(getMessagesData(store)?.status).toBe(CONNECTION_STATUS.CONNECTED);
    });

    it('onMessage добавляет сообщение в кэш', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      const handlers = getConnectHandlers(0);
      handlers.onMessage({ data: 'привет' } as MessageEvent);
      const data = getMessagesData(store);
      expect(data?.messages).toHaveLength(1);
      expect(data?.messages?.[0]?.text).toBe('привет');
      expect(data?.messages?.[0]?.sender).toBe('server');
    });

    it('onMessage с валидным JSON (Message) парсит и добавляет сообщение', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      const handlers = getConnectHandlers(0);
      const json = JSON.stringify({
        id: 42,
        text: 'Ответ сервера',
        sender: 'server',
        time: '12:34',
      });
      handlers.onMessage({ data: json } as MessageEvent);
      const data = getMessagesData(store);
      expect(data?.messages).toHaveLength(1);
      expect(data?.messages?.[0]?.text).toBe('Ответ сервера');
      expect(data?.messages?.[0]?.sender).toBe('server');
      expect(data?.messages?.[0]?.time).toBe('12:34');
      expect(data?.messages?.[0]?.id).toBe(42);
    });

    it('onError обновляет статус на ERROR и errorMessage', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      const handlers = getConnectHandlers(0);
      handlers.onError();
      const data = getMessagesData(store);
      expect(data?.status).toBe(CONNECTION_STATUS.ERROR);
      expect(data?.errorMessage).toBe(ERRORS.SERVER_CONNECTION_ERROR);
    });

    it('onClose обновляет статус на DISCONNECTED', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      const handlers = getConnectHandlers(0);
      handlers.onClose();
      expect(getMessagesData(store)?.status).toBe(CONNECTION_STATUS.DISCONNECTED);
    });

    it('onClose при manual disconnect обновляет статус на DISCONNECTED без повторного connect', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      const handlers = getConnectHandlers(0);
      disconnectSocket();
      handlers.onClose();
      expect(getMessagesData(store)?.status).toBe(CONNECTION_STATUS.DISCONNECTED);
      expect(mockConnect).toHaveBeenCalledTimes(1);
    });

    it('после 3 попыток переподключения статус FAILED', async () => {
      const store = createStore();
      await store.dispatch(chatApi.endpoints.messages.initiate());
      let handlers = getConnectHandlers(0);
      for (let i = 0; i < 4; i++) {
        handlers.onClose();
        delayState.resolve();
        await new Promise((r) => setTimeout(r, 0));
        if (mockConnect.mock.calls.length > i + 1) {
          handlers = getConnectHandlers(mockConnect.mock.calls.length - 1);
        }
      }
      const data = getMessagesData(store);
      expect(data?.status).toBe(CONNECTION_STATUS.FAILED);
      expect(data?.errorMessage).toBe(ERRORS.RECONNECT_FAILED);
    });
  });
});
