import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface ExternalChatState {
  messageCount: number;
  lastUpdateTimestamp: number;
  isConnected: boolean;
}

const initialState: ExternalChatState = {
  messageCount: 0,
  lastUpdateTimestamp: 0,
  isConnected: false,
};

const externalChatSlice = createSlice({
  name: 'externalChat',
  initialState,
  reducers: {
    updateMessageCount(state, action: PayloadAction<{ count: number; timestamp: number }>) {
      state.messageCount = action.payload.count;
      state.lastUpdateTimestamp = action.payload.timestamp;
    },

    updateConnectionStatus(state, action: PayloadAction<{ isConnected: boolean }>) {
      state.isConnected = action.payload.isConnected;
    },

    resetChatData() {
      return initialState;
    },
  },
});

export const { updateMessageCount, updateConnectionStatus, resetChatData } =
  externalChatSlice.actions;

export default externalChatSlice.reducer;
