import { CHAT_EVENTS, eventBus } from '@repo/shared';
import { useEffect } from 'react';

import { useMessagesQuery } from '$services';

export const useMessageCountSync = (): void => {
  const { data } = useMessagesQuery();
  const messages = data?.messages ?? [];
  const count = messages.length;

  useEffect(() => {
    eventBus.emit(CHAT_EVENTS.MESSAGE_COUNT, {
      count,
      timestamp: Date.now(),
    });
  }, [count]);
};
