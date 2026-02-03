import type { ComponentType } from 'react';

export type RemoteName = 'home' | 'chat' | 'news';

export const remoteLoaders: Record<RemoteName, () => Promise<{ default: ComponentType }>> = {
  home: () => import('home/Home'),
  chat: () => import('chat/Chat'),
  news: () => import('news/News'),
};

export const prefetchRemote = (name: RemoteName): void => {
  void remoteLoaders[name]();
};

export const prefetchAllRemotes = (): void => {
  (Object.keys(remoteLoaders) as RemoteName[]).forEach(prefetchRemote);
};

export const pathToRemote: Record<string, RemoteName> = {
  '/': 'home',
  '/chat': 'chat',
  '/news': 'news',
};
