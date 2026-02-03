import styles from './DefaultSkeleton.module.css';

export const DefaultSkeleton = () => (
  <div className={styles.container} role="status" aria-label="Загрузка" aria-live="polite">
    <div className={styles.line} aria-hidden />
    <div className={`${styles.line} ${styles.lineShort}`} aria-hidden />
    <div className={`${styles.line} ${styles.lineMedium}`} aria-hidden />
    <div className={`${styles.line} ${styles.lineShort}`} aria-hidden />
    <div className={`${styles.line} ${styles.lineLong}`} aria-hidden />
  </div>
);
