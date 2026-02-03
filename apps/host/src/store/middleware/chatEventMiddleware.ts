import type { Middleware } from '@reduxjs/toolkit';
import { CHAT_EVENTS, type ChatMessageCountPayload, subscribeWithCleanup } from '@repo/shared';

import { updateMessageCount } from '../slices';

export const chatEventMiddleware: Middleware = (store) => {
  const { dispatch } = store;

  const handleMessageCount = (payload: ChatMessageCountPayload) => {
    dispatch(updateMessageCount(payload));
  };

  subscribeWithCleanup(CHAT_EVENTS.MESSAGE_COUNT, handleMessageCount);

  return (next) => (action) => next(action);
};
