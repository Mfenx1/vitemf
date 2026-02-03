import { SECTION_ID, SECTION_LABELS } from '@repo/shared';

import styles from './Home.module.css';

export const HomePage = () => (
  <div className={styles.container}>
    <header className={styles.header}>
      <h1 className={styles.title}>{SECTION_LABELS[SECTION_ID.HOME]}</h1>
    </header>
    <div className={styles.content}>
      <p>Добро пожаловать. Перейдите в раздел «Чат» для обмена сообщениями или в «Новости».</p>
    </div>
  </div>
);
