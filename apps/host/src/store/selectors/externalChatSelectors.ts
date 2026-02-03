import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '../store';

export const selectExternalChat = (state: RootState) => state.externalChat;

export const selectChatMessageCount = createSelector(
  [selectExternalChat],
  (chat) => chat.messageCount
);
