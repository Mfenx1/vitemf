export const CHAT_EVENTS = {
  MESSAGE_COUNT: 'chat:messageCount',
  CONNECTION: 'chat:connection',
} as const;

export type ChatEventType = (typeof CHAT_EVENTS)[keyof typeof CHAT_EVENTS];
