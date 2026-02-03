import { SECTION_ID, SECTION_LABELS } from '@repo/shared';

import styles from './News.module.css';

export const NewsPage = () => (
  <div className={styles.container}>
    <header className={styles.header}>
      <h1 className={styles.title}>{SECTION_LABELS[SECTION_ID.NEWS]}</h1>
    </header>
    <div className={styles.content}>
      <p>Актуальные обновления:</p>
      <ul className={styles.list}>
        <li>Чат работает по WebSocket с поддержкой RTK Query.</li>
        <li>Доступны переключение URL и переподключение.</li>
      </ul>
    </div>
  </div>
);
