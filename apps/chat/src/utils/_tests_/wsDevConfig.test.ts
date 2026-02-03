import { describe, expect, it } from 'vitest';
import { getWsUrl, isFakeUrl, toggleFakeUrl } from '../wsDevConfig';
import { WS_CONFIG } from '$constants';

describe('wsDevConfig', () => {
  it('getWsUrl возвращает URL или URL_FAKE в зависимости от isFakeUrl', () => {
    const wasFake = isFakeUrl();
    if (!wasFake) {
      expect(getWsUrl()).toBe(WS_CONFIG.URL);
    } else {
      expect(getWsUrl()).toBe(WS_CONFIG.URL_FAKE);
    }
  });

  it('toggleFakeUrl переключает isFakeUrl', () => {
    const before = isFakeUrl();
    toggleFakeUrl();
    expect(isFakeUrl()).toBe(!before);
    toggleFakeUrl();
    expect(isFakeUrl()).toBe(before);
  });

  it('getWsUrl возвращает URL_FAKE при isFakeUrl true', () => {
    while (!isFakeUrl()) toggleFakeUrl();
    expect(getWsUrl()).toBe(WS_CONFIG.URL_FAKE);
  });

  it('getWsUrl возвращает URL при isFakeUrl false', () => {
    while (isFakeUrl()) toggleFakeUrl();
    expect(getWsUrl()).toBe(WS_CONFIG.URL);
  });
});
