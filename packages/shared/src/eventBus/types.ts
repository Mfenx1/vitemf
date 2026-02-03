export interface ChatMessageCountPayload {
  count: number;
  timestamp: number;
}

export interface ChatConnectionPayload {
  isConnected: boolean;
  url?: string;
}

export type EventBusPayloads = {
  'chat:messageCount': ChatMessageCountPayload;
  'chat:connection': ChatConnectionPayload;
};

export type EventName = keyof EventBusPayloads;
export type EventPayload<T extends EventName> = EventBusPayloads[T];
