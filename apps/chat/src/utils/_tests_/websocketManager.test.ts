import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { websocketManager } from '../websocketManager';

describe('websocketManager', () => {
  const createMockSocket = (readyState = 0) => ({
    readyState,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    close: vi.fn(),
    send: vi.fn(),
  });

  let MockWebSocket: ReturnType<typeof vi.fn> & { OPEN: number };

  beforeEach(() => {
    const mockSocket = createMockSocket(0);
    MockWebSocket = Object.assign(
      vi.fn(() => mockSocket),
      { OPEN: 1 }
    );
    vi.stubGlobal('WebSocket', MockWebSocket);
  });

  afterEach(() => {
    websocketManager.close();
    vi.unstubAllGlobals();
  });

  it('connect создаёт WebSocket и настраивает слушатели', () => {
    const callbacks = {
      onOpen: vi.fn(),
      onMessage: vi.fn(),
      onError: vi.fn(),
      onClose: vi.fn(),
    };
    const socket = websocketManager.connect('wss://test', callbacks);
    expect(socket).toBeDefined();
    expect(socket.addEventListener).toHaveBeenCalledWith('open', callbacks.onOpen);
    expect(socket.addEventListener).toHaveBeenCalledWith('message', callbacks.onMessage);
    expect(socket.addEventListener).toHaveBeenCalledWith('error', callbacks.onError);
    expect(socket.addEventListener).toHaveBeenCalledWith('close', callbacks.onClose);
  });

  it('connect закрывает предыдущий сокет при повторном вызове', () => {
    const firstSocket = createMockSocket(0);
    const secondSocket = createMockSocket(0);
    vi.stubGlobal(
      'WebSocket',
      Object.assign(
        vi
          .fn()
          .mockImplementationOnce(() => firstSocket)
          .mockImplementationOnce(() => secondSocket),
        { OPEN: 1 }
      )
    );
    websocketManager.connect('wss://first', {
      onOpen: vi.fn(),
      onMessage: vi.fn(),
      onError: vi.fn(),
      onClose: vi.fn(),
    });
    websocketManager.connect('wss://second', {
      onOpen: vi.fn(),
      onMessage: vi.fn(),
      onError: vi.fn(),
      onClose: vi.fn(),
    });
    expect(firstSocket.close).toHaveBeenCalled();
  });

  it('send возвращает false при отсутствии подключения', () => {
    expect(websocketManager.send('hi')).toBe(false);
  });

  it('send возвращает true и вызывает socket.send при открытом сокете', () => {
    const mockSocket = createMockSocket(1);
    vi.stubGlobal(
      'WebSocket',
      Object.assign(
        vi.fn(() => mockSocket),
        { OPEN: 1 }
      )
    );
    websocketManager.connect('wss://test', {
      onOpen: vi.fn(),
      onMessage: vi.fn(),
      onError: vi.fn(),
      onClose: vi.fn(),
    });
    expect(websocketManager.send('hello')).toBe(true);
    expect(mockSocket.send).toHaveBeenCalledWith('hello');
  });

  it('close закрывает сокет и очищает ссылку', () => {
    const mockSocket = createMockSocket(0);
    vi.stubGlobal(
      'WebSocket',
      Object.assign(
        vi.fn(() => mockSocket),
        { OPEN: 1 }
      )
    );
    websocketManager.connect('wss://test', {
      onOpen: vi.fn(),
      onMessage: vi.fn(),
      onError: vi.fn(),
      onClose: vi.fn(),
    });
    websocketManager.close();
    expect(mockSocket.close).toHaveBeenCalled();
    expect(websocketManager.send('x')).toBe(false);
  });
});
