import type { Store } from '@reduxjs/toolkit';
import { cleanup, render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';

import { store as defaultStore } from '$store';
import type { MessagesCacheState } from '$types';
import type { Message } from '$types';
import { toBranded } from '$types';

export { screen, waitFor, within } from '@testing-library/react';
export { cleanup };

export const defaultQueryData: MessagesCacheState = {
  status: 'connecting',
  messages: [],
};

export function createQueryData(overrides: Partial<MessagesCacheState> = {}): MessagesCacheState {
  return { ...defaultQueryData, ...overrides };
}

export function createMockMessage(text: string, sender: 'me' | 'server'): Message {
  return {
    id: toBranded<'MessageId'>()(1),
    text,
    sender,
    time: '12:00',
  };
}

export function createUseMessagesQueryResult(data: MessagesCacheState) {
  return {
    data,
    isLoading: false,
    isError: false,
    isSuccess: true,
    isFetching: false,
    isUninitialized: false,
    status: 'fulfilled' as const,
    error: undefined,
    refetch: () => ({}),
    currentData: data,
  };
}

export function renderWithStore(ui: ReactElement, options?: { store?: Store }) {
  const { store, ...renderOptions } = options ?? {};
  const storeToUse = store ?? defaultStore;

  return {
    ...render(<Provider store={storeToUse}>{ui}</Provider>, renderOptions),
    store: storeToUse,
  };
}
