import { describe, expect, it } from 'vitest';

import { pathToRemote, prefetchAllRemotes, prefetchRemote, remoteLoaders } from '../remoteLoaders';

describe('remoteLoaders', () => {
  it('pathToRemote maps routes to remote names', () => {
    expect(pathToRemote['/']).toBe('home');
    expect(pathToRemote['/chat']).toBe('chat');
    expect(pathToRemote['/news']).toBe('news');
  });

  it('remoteLoaders has home, chat, news loaders', () => {
    expect(typeof remoteLoaders.home).toBe('function');
    expect(typeof remoteLoaders.chat).toBe('function');
    expect(typeof remoteLoaders.news).toBe('function');
  });

  it('prefetchRemote calls loader', async () => {
    prefetchRemote('home');
    const mod = await remoteLoaders.home();
    expect(mod.default).toBeDefined();
  });

  it('prefetchAllRemotes does not throw', () => {
    expect(() => prefetchAllRemotes()).not.toThrow();
  });
});
