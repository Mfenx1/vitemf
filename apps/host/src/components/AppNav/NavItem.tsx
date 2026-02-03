import { useCallback } from 'react';
import { NavLink } from 'react-router-dom';

import type { RemoteName } from '$utils';
import { prefetchRemote } from '$utils';

import styles from './AppNav.module.css';

export interface NavItemProps {
  path: string;
  label: string;
  remote: RemoteName | undefined;
  badge?: number;
  isHome?: boolean;
}

export const NavItem = ({ path, label, remote, badge, isHome }: NavItemProps) => {
  const handleMouseEnter = useCallback(() => {
    if (remote) {
      prefetchRemote(remote);
    }
  }, [remote]);

  return (
    <NavLink
      to={path}
      className={({ isActive }) => (isActive ? `${styles.link} ${styles.linkActive}` : styles.link)}
      end={isHome}
      onMouseEnter={handleMouseEnter}
    >
      <span className={styles.linkText}>{label}</span>
      {badge !== undefined ? <span className={styles.badge}>{badge}</span> : null}
    </NavLink>
  );
};
