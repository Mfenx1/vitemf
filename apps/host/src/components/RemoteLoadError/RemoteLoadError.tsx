import styles from './RemoteLoadError.module.css';

interface RemoteLoadErrorProps {
  module: string;
  error: Error;
  onRetry: () => void;
}

export const RemoteLoadError = ({ module, error, onRetry }: RemoteLoadErrorProps) => (
  <div
    className={styles.container}
    role="alert"
    aria-live="assertive"
    aria-describedby="remote-load-error-message"
  >
    <h2 className={styles.title} id="remote-load-error-heading">
      Модуль «{module}» не загрузился
    </h2>
    <p className={styles.message} id="remote-load-error-message">
      {error.message}
    </p>
    <button type="button" className={styles.button} onClick={onRetry}>
      Повторить загрузку
    </button>
  </div>
);
