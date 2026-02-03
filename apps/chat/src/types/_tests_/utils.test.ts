import { describe, expect, it } from 'vitest';
import { toBranded, type MessageId } from '../utils';

describe('toBranded / MessageId', () => {
  const toMessageId = toBranded<'MessageId'>();

  it('создаёт branded-значение, в рантайме это обычный number', () => {
    const id = toMessageId(42);
    expect(id).toBe(42);
    const typed: MessageId = toMessageId(Date.now());
    expect(typeof typed).toBe('number');
  });
});
