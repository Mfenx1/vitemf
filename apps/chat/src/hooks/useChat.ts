import { useCallback, useState } from 'react';

import { CONNECTION_STATUS, SEND_ERROR_MESSAGE } from '$constants';
import { chatApi, useMessagesQuery, useSendMessageMutation } from '$services';
import { useAppDispatch } from '$store';
import type { ConnectionStatus } from '$types';
import { createMessage } from '$utils';

export const useChat = () => {
  const dispatch = useAppDispatch();
  const { data, isLoading, isError } = useMessagesQuery();
  const [triggerSendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [sendError, setSendError] = useState<string | null>(null);

  const messages = data?.messages ?? [];
  const errorMessage = data?.errorMessage;
  const status: ConnectionStatus = data?.status ?? CONNECTION_STATUS.CONNECTING;
  const isInputDisabled = status !== CONNECTION_STATUS.CONNECTED;

  const handleSendMessage = useCallback(
    (text: string) => {
      setSendError(null);
      const addedMessage = createMessage(text, 'me');
      dispatch(
        chatApi.util.updateQueryData('messages', undefined, (draft) => {
          draft.messages.push(addedMessage);
        })
      );
      triggerSendMessage(text)
        .unwrap()
        .catch(() => {
          setSendError(SEND_ERROR_MESSAGE);
          dispatch(
            chatApi.util.updateQueryData('messages', undefined, (draft) => {
              const idx = draft.messages.findIndex((m) => m.id === addedMessage.id);
              if (idx !== -1) draft.messages.splice(idx, 1);
            })
          );
        });
    },
    [dispatch, triggerSendMessage]
  );

  return {
    messages,
    status,
    errorMessage,
    isInputDisabled,
    handleSendMessage,
    isLoading,
    isError,
    isSending,
    sendError,
  };
};
