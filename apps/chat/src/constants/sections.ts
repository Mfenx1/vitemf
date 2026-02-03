export const SECTION_ID = {
  HOME: 'home',
  CHAT: 'chat',
  NEWS: 'news',
} as const;

export type SectionId = (typeof SECTION_ID)[keyof typeof SECTION_ID];

export const SECTION_LABELS: Record<SectionId, string> = {
  [SECTION_ID.HOME]: 'Главная',
  [SECTION_ID.CHAT]: 'Чат',
  [SECTION_ID.NEWS]: 'Новости',
};
