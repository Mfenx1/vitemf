export const ROUTES = {
  HOME: '/',
  CHAT: '/chat',
  NEWS: '/news',
} as const;

export const ROUTE_SEGMENTS = {
  CHAT: 'chat',
  NEWS: 'news',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];
