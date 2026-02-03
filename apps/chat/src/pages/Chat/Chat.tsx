import {
  ChatErrorState,
  ChatSkeleton,
  ConnectionActions,
  ConnectionStatus,
  MessageInput,
  MessageList,
  UrlSwitch,
} from '$components';
import { useChat, useMessageCountSync } from '$hooks';

import styles from './Chat.module.css';

export const ChatPage = () => {
  useMessageCountSync();

  const {
    messages,
    status,
    errorMessage,
    isInputDisabled,
    handleSendMessage,
    isLoading,
    isError,
    isSending,
    sendError,
  } = useChat();

  if (isLoading) return <ChatSkeleton />;
  if (isError) return <ChatErrorState />;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleWrapper}>
          <h1 className={styles.title}>
            <span className={styles.titleIcon} aria-hidden>
              💬
            </span>
            <span className={styles.titleText}>Чат</span>
          </h1>
          <p className={styles.subtitle}>WebSocket + RTK Query</p>
        </div>
      </header>
      <div className={styles.topRow}>
        <div className={styles.switchArea}>
          <UrlSwitch />
        </div>
        <div className={styles.statusArea}>
          <ConnectionStatus status={status} errorMessage={errorMessage} />
        </div>
        <ConnectionActions status={status} />
      </div>
      <div className={styles.messagesWrapper}>
        <MessageList messages={messages} />
      </div>
      <div className={styles.inputWrapper}>
        <MessageInput
          onSend={handleSendMessage}
          disabled={isInputDisabled}
          isSending={isSending}
          sendError={sendError}
        />
      </div>
    </div>
  );
};
