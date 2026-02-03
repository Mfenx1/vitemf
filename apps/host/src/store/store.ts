import { configureStore } from '@reduxjs/toolkit';

import { chatEventMiddleware } from './middleware';
import { externalChatReducer } from './slices';

export const store = configureStore({
  reducer: {
    externalChat: externalChatReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(chatEventMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
