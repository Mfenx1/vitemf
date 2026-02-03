import { RECONNECT_MODE } from '$constants';
import type { ReconnectModeKey } from '$types';

export type OpenSocketFn = (resetAttempts?: boolean) => void;

export interface ConnectionStateApi {
  getOpenSocketRef: () => OpenSocketFn | null;
  setOpenSocketRef: (ref: OpenSocketFn | null) => void;
  getReconnectMode: () => ReconnectModeKey;
  setReconnectMode: (mode: ReconnectModeKey) => void;
  getIsManuallyDisconnected: () => boolean;
  setIsManuallyDisconnected: (value: boolean) => void;
}

export const createConnectionState = (): ConnectionStateApi => {
  let openSocketRef: OpenSocketFn | null = null;
  let reconnectMode: ReconnectModeKey = RECONNECT_MODE.AUTO;
  let isManuallyDisconnected = false;

  return {
    getOpenSocketRef: () => openSocketRef,
    setOpenSocketRef: (ref) => {
      openSocketRef = ref;
    },
    getReconnectMode: () => reconnectMode,
    setReconnectMode: (mode) => {
      reconnectMode = mode;
    },
    getIsManuallyDisconnected: () => isManuallyDisconnected,
    setIsManuallyDisconnected: (value) => {
      isManuallyDisconnected = value;
    },
  };
};

export const connectionState = createConnectionState();
