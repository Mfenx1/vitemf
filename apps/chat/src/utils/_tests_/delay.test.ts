import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { delay } from '../delay';

describe('delay', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('резолвится после заданных мс', async () => {
    const promise = delay(100);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(100);
    await expect(promise).resolves.toBeUndefined();
  });

  it('не резолвится до истечения мс', () => {
    const promise = delay(100);
    vi.advanceTimersByTime(99);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(1);

    return expect(promise).resolves.toBeUndefined();
  });
});
