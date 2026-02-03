import mitt from 'mitt';

import type { EventBusPayloads } from './types';

declare global {
  interface Window {
    __SHARED_EVENT_BUS__?: ReturnType<typeof mitt<EventBusPayloads>>;
  }
}

if (typeof window !== 'undefined' && !window.__SHARED_EVENT_BUS__) {
  window.__SHARED_EVENT_BUS__ = mitt<EventBusPayloads>();
}

export const eventBus = (
  typeof window !== 'undefined' ? window.__SHARED_EVENT_BUS__ : mitt<EventBusPayloads>()
) as ReturnType<typeof mitt<EventBusPayloads>>;
