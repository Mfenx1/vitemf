import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { CONNECTION_STATUS, ERRORS, RECONNECT_MODE } from '$constants';
import type { MessagesCacheState } from '$types';
import { websocketManager } from '$utils';

import { connectionState } from './connectionState';
import { createCacheUpdaters, createOpenSocket } from './wsConnection';

const INITIAL_STATE: MessagesCacheState = {
  status: CONNECTION_STATUS.CONNECTING,
  errorMessage: undefined,
  messages: [],
};

export const chatApi = createApi({
  reducerPath: 'chatApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/' }),
  endpoints: (builder) => ({
    messages: builder.query<MessagesCacheState, void>({
      queryFn: () => ({
        data: {
          ...INITIAL_STATE,
          messages: [],
        },
      }),
      async onCacheEntryAdded(_arg, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        const { updateStatus, addMessage, pushMessage } = createCacheUpdaters(updateCachedData);
        const reconnectAttempts = { count: 0 };

        let openSocketRef: ReturnType<typeof createOpenSocket> | null = null;
        const openSocket = createOpenSocket(
          updateStatus,
          addMessage,
          pushMessage,
          reconnectAttempts,
          () => openSocketRef
        );
        openSocketRef = openSocket;

        try {
          await cacheDataLoaded;
          connectionState.setReconnectMode(RECONNECT_MODE.AUTO);
          openSocket(true);
          connectionState.setOpenSocketRef(openSocket);
        } catch {
          updateStatus(CONNECTION_STATUS.ERROR, ERRORS.INIT_CONNECTION_ERROR);
        }

        await cacheEntryRemoved;

        connectionState.setReconnectMode(RECONNECT_MODE.MANUAL);
        connectionState.setOpenSocketRef(null);
        websocketManager.close();
      },
    }),
    sendMessage: builder.mutation<{ success: boolean }, string>({
      queryFn: (message) => {
        const success = websocketManager.send(message);
        if (success) {
          return { data: { success: true } };
        }

        return {
          error: {
            status: 'CUSTOM_ERROR',
            error: ERRORS.NOT_CONNECTED,
            data: ERRORS.NOT_CONNECTED,
          },
        };
      },
    }),
  }),
});

export const { useMessagesQuery, useSendMessageMutation } = chatApi;

export const reconnectSocket = (): void => {
  connectionState.setReconnectMode(RECONNECT_MODE.AUTO);
  const openSocketRef = connectionState.getOpenSocketRef();
  if (openSocketRef) openSocketRef(true);
};

export const disconnectSocket = (): void => {
  connectionState.setIsManuallyDisconnected(true);
  connectionState.setReconnectMode(RECONNECT_MODE.MANUAL);
  websocketManager.close();
};
