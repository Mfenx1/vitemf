import { ROUTES, SECTION_ID, SECTION_LABELS } from '@repo/shared';

import { selectChatMessageCount, useAppSelector } from '$store';
import { pathToRemote } from '$utils';

import styles from './AppNav.module.css';
import { NavItem } from './NavItem';

const navItems = [
  { path: ROUTES.HOME, label: SECTION_LABELS[SECTION_ID.HOME] },
  { path: ROUTES.CHAT, label: SECTION_LABELS[SECTION_ID.CHAT] },
  { path: ROUTES.NEWS, label: SECTION_LABELS[SECTION_ID.NEWS] },
] as const;

export const AppNav = () => {
  const messageCount = useAppSelector(selectChatMessageCount);

  return (
    <nav className={styles.nav} aria-label="Основная навигация">
      {navItems.map(({ path, label }) => {
        const remote = pathToRemote[path];
        const isChatRoute = path === ROUTES.CHAT;

        return (
          <NavItem
            key={path}
            path={path}
            label={label}
            remote={remote}
            badge={isChatRoute ? messageCount : undefined}
            isHome={path === ROUTES.HOME}
          />
        );
      })}
    </nav>
  );
};
