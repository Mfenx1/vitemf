import { CONNECTION_STATUS, ERRORS, RECONNECT_MODE, WS_CONFIG } from '$constants';
import type { ConnectionStatus, Message, MessagesCacheState } from '$types';
import { safeParseMessage } from '$types';
import { createMessage, delay, getWsUrl, parseJsonSafe, websocketManager } from '$utils';

import { connectionState, type OpenSocketFn } from './connectionState';

export type UpdateCacheFn = (update: (draft: MessagesCacheState) => void) => void;

export const createCacheUpdaters = (updateCache: UpdateCacheFn) => {
  const updateStatus = (status: ConnectionStatus, errorMessage?: string): void => {
    updateCache((draft) => {
      draft.status = status;
      draft.errorMessage = errorMessage;
    });
  };

  const addMessage = (text: string, sender: 'me' | 'server' = 'server'): void => {
    const message = createMessage(text, sender);
    updateCache((draft) => {
      draft.messages = draft.messages ?? [];
      draft.messages.push(message);
    });
  };

  const pushMessage = (message: Message): void => {
    updateCache((draft) => {
      draft.messages = draft.messages ?? [];
      draft.messages.push(message);
    });
  };

  return { updateStatus, addMessage, pushMessage };
};

const createAttemptReconnect = (
  updateStatus: (s: ConnectionStatus, e?: string) => void,
  getOpenSocket: () => OpenSocketFn | null,
  reconnectAttempts: { count: number }
): (() => Promise<void>) => {
  return async (): Promise<void> => {
    if (reconnectAttempts.count >= WS_CONFIG.MAX_RECONNECT_ATTEMPTS) {
      updateStatus(CONNECTION_STATUS.FAILED, ERRORS.RECONNECT_FAILED);

      return;
    }
    if (connectionState.getReconnectMode() === RECONNECT_MODE.MANUAL) {
      return;
    }

    reconnectAttempts.count += 1;
    const delayMs = Math.min(
      WS_CONFIG.INITIAL_RECONNECT_DELAY * reconnectAttempts.count,
      WS_CONFIG.MAX_RECONNECT_DELAY
    );

    updateStatus(CONNECTION_STATUS.RECONNECTING);
    await delay(delayMs);

    const openSocket = getOpenSocket();
    if (openSocket) openSocket();
  };
};

const createConnectionHandlers = (
  updateStatus: (s: ConnectionStatus, e?: string) => void,
  addMessage: (text: string, sender: 'me' | 'server') => void,
  pushMessage: (message: Message) => void,
  attemptReconnect: () => Promise<void>
) => ({
  onOpen: (): void => updateStatus(CONNECTION_STATUS.CONNECTED),
  onMessage: (event: MessageEvent): void => {
    const raw = typeof event.data === 'string' ? event.data : String(event.data);
    if (raw.trim().startsWith('{')) {
      const parsed = parseJsonSafe(raw);
      if (parsed !== null) {
        const result = safeParseMessage(parsed);
        if (result.success) {
          pushMessage(result.data);

          return;
        }
      }
    }
    addMessage(raw, 'server');
  },
  onError: (): void => updateStatus(CONNECTION_STATUS.ERROR, ERRORS.SERVER_CONNECTION_ERROR),
  onClose: (): void => {
    if (connectionState.getIsManuallyDisconnected()) {
      connectionState.setIsManuallyDisconnected(false);
      updateStatus(CONNECTION_STATUS.DISCONNECTED);

      return;
    }
    updateStatus(CONNECTION_STATUS.DISCONNECTED);
    if (connectionState.getReconnectMode() === RECONNECT_MODE.MANUAL) return;
    void attemptReconnect();
  },
});

export const createOpenSocket = (
  updateStatus: (s: ConnectionStatus, e?: string) => void,
  addMessage: (text: string, sender: 'me' | 'server') => void,
  pushMessage: (message: Message) => void,
  reconnectAttempts: { count: number },
  getOpenSocketRef: () => OpenSocketFn | null
): OpenSocketFn => {
  const attemptReconnect = createAttemptReconnect(
    updateStatus,
    getOpenSocketRef,
    reconnectAttempts
  );
  const handlers = createConnectionHandlers(
    updateStatus,
    addMessage,
    pushMessage,
    attemptReconnect
  );

  return (resetAttempts = false): void => {
    updateStatus(CONNECTION_STATUS.CONNECTING);
    if (resetAttempts) reconnectAttempts.count = 0;
    websocketManager.connect(getWsUrl(), handlers);
  };
};
