import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createMessage } from '../message';

describe('createMessage', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-15T12:00:00'));
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it('возвращает сообщение с id, text, sender и time', () => {
    const msg = createMessage('hello', 'me');
    expect(msg.text).toBe('hello');
    expect(msg.sender).toBe('me');
    expect(typeof msg.id).toBe('number');
    expect(typeof msg.time).toBe('string');
    expect(msg.time).toMatch(/^\d{1,2}:\d{2}:\d{2}$/);
  });

  it('принимает sender «server»', () => {
    const msg = createMessage('pong', 'server');
    expect(msg.sender).toBe('server');
    expect(msg.text).toBe('pong');
  });
});
