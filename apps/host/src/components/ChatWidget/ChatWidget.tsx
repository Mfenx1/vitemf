import { ErrorBoundary } from '@repo/shared/components';
import { lazy, Suspense, useCallback, useState } from 'react';

import { RemoteLoadError } from '$components';
import { remoteLoaders } from '$utils';

import styles from './ChatWidget.module.css';

const Chat = lazy(remoteLoaders.chat);

interface ChatWidgetContentProps {
  onClose: () => void;
}

const ChatWidgetContent = ({ onClose }: ChatWidgetContentProps) => {
  const [key, setKey] = useState(0);

  const handleRetry = useCallback(() => {
    setKey((prev) => prev + 1);
  }, []);

  const renderError = useCallback(
    (error: Error) => <RemoteLoadError module="Chat" error={error} onRetry={handleRetry} />,
    [handleRetry]
  );

  return (
    <div className={styles.widget}>
      <div className={styles.header}>
        <button className={styles.closeButton} onClick={onClose} aria-label="Закрыть чат">
          ✕
        </button>
      </div>
      <div className={styles.chatContainer}>
        <ErrorBoundary key={key} fallback={renderError}>
          <Suspense fallback={<div className={styles.loading}>Loading chat...</div>}>
            <Chat />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
};

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  const openChat = useCallback(() => setIsOpen(true), []);
  const closeChat = useCallback(() => setIsOpen(false), []);

  return (
    <>
      <button
        className={styles.floatingButton}
        onClick={openChat}
        aria-label="Открыть чат"
        title="Открыть чат"
      >
        💬
      </button>
      {isOpen ? (
        <>
          <button
            type="button"
            className={styles.overlay}
            onClick={closeChat}
            aria-label="Закрыть чат"
          />
          <ChatWidgetContent onClose={closeChat} />
        </>
      ) : null}
    </>
  );
};
