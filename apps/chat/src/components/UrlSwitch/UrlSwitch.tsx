import { useCallback, useState } from 'react';

import { disconnectSocket, reconnectSocket } from '$services';
import { delay, isFakeUrl, toggleFakeUrl } from '$utils';

import styles from './UrlSwitch.module.css';

export const UrlSwitch = () => {
  const [checked, setChecked] = useState(() => isFakeUrl());

  const handleToggle = useCallback(async () => {
    disconnectSocket();
    toggleFakeUrl();
    setChecked((prev) => !prev);
    await delay(100);
    reconnectSocket();
  }, []);

  return (
    <label
      className={styles.switch}
      title={`URL: ${checked ? 'фейк' : 'обычный'}`}
      data-testid="url-switch"
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={handleToggle}
        aria-label="Переключить URL (обычный / фейк)"
      />
      <span className={styles.slider} />
    </label>
  );
};
