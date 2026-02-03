import type { EventBusPayloads } from './types';
import { eventBus } from './eventBus';

export const subscribeWithCleanup = <K extends keyof EventBusPayloads>(
  event: K,
  handler: (payload: EventBusPayloads[K]) => void
): void => {
  eventBus.on(event, handler);

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      eventBus.off(event, handler);
    });
  }
};

export const unsubscribe = <K extends keyof EventBusPayloads>(
  event: K,
  handler: (payload: EventBusPayloads[K]) => void
): void => {
  eventBus.off(event, handler);
};
