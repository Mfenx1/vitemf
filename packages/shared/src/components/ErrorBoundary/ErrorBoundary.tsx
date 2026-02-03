import type { ErrorInfo, ReactNode } from 'react';
import { PureComponent } from 'react';
import styles from './ErrorBoundary.module.css';

export type ErrorBoundaryFallbackRender = (error: Error, reset: () => void) => ReactNode;

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ErrorBoundaryFallbackRender;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  onReset?: () => void;
  resetKeys?: unknown[];
}

interface State {
  error: Error | null;
}

interface DefaultErrorFallbackProps {
  error: Error;
  reset: () => void;
}

export const DefaultErrorFallback = ({ error, reset }: DefaultErrorFallbackProps) => {
  const copyToClipboard = (): void => {
    const text = `${error.name}: ${error.message}\n\n${error.stack ?? ''}`;
    void navigator.clipboard?.writeText(text);
  };
  const canCopy = typeof navigator?.clipboard?.writeText === 'function';

  return (
    <div
      className={styles.container}
      role="alert"
      aria-live="assertive"
      aria-describedby="error-boundary-message"
    >
      <h2 className={styles.title} id="error-boundary-heading">
        Что-то пошло не так
      </h2>
      <p className={styles.message} id="error-boundary-message">
        {error.message}
      </p>
      <p className={styles.hint}>
        Если проблема повторяется, скопируйте сообщение и обратитесь в поддержку.
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={reset}>
          Попробовать снова
        </button>
        {canCopy && (
          <button type="button" className={styles.buttonSecondary} onClick={copyToClipboard}>
            Копировать сообщение
          </button>
        )}
      </div>
    </div>
  );
};

export class ErrorBoundary extends PureComponent<ErrorBoundaryProps, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.props.onError?.(error, errorInfo);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps, prevState: State): void {
    if (prevState.error === null || this.state.error === null) return;
    const keysChanged =
      prevProps.resetKeys?.length !== this.props.resetKeys?.length ||
      this.props.resetKeys?.some((key, i) => prevProps.resetKeys?.[i] !== key);
    if (keysChanged) {
      this.reset();
    }
  }

  reset = (): void => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error === null) {
      return children;
    }

    if (typeof fallback === 'function') {
      return fallback(error, this.reset);
    }

    if (fallback != null) {
      return fallback;
    }

    return <DefaultErrorFallback error={error} reset={this.reset} />;
  }
}
