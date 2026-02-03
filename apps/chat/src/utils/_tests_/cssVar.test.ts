import { describe, expect, it } from 'vitest';
import { cssVar } from '../cssVar';

describe('cssVar', () => {
  it('возвращает объект с ключом и значением CSS-переменной', () => {
    const result = cssVar('--status-color', '#ff0000');
    expect(result).toEqual({ '--status-color': '#ff0000' });
  });

  it('возвращает новый объект при каждом вызове', () => {
    const a = cssVar('--a', '1');
    const b = cssVar('--b', '2');
    expect(a).not.toBe(b);
    expect(a).toEqual({ '--a': '1' });
    expect(b).toEqual({ '--b': '2' });
  });
});
