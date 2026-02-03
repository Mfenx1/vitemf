import { CONNECTION_STATUS } from '$constants';
import { disconnectSocket, reconnectSocket } from '$services';
import type { ConnectionStatus } from '$types';
import { isFakeUrl } from '$utils';

import styles from './ConnectionActions.module.css';

export interface ConnectionActionsProps {
  status: ConnectionStatus;
}

export const ConnectionActions = ({ status }: ConnectionActionsProps) => {
  const showReconnectButton =
    status === CONNECTION_STATUS.ERROR ||
    status === CONNECTION_STATUS.FAILED ||
    status === CONNECTION_STATUS.DISCONNECTED;
  const showWhenConnected = status === CONNECTION_STATUS.CONNECTED;

  if (isFakeUrl()) {
    return null;
  }

  return (
    <div className={styles.actionsArea}>
      {showWhenConnected ? (
        <button
          type="button"
          onClick={disconnectSocket}
          className={`${styles.actionButton} ${styles.disconnectButton}`}
        >
          Разорвать соединение
        </button>
      ) : null}
      {showReconnectButton ? (
        <button
          type="button"
          onClick={reconnectSocket}
          className={`${styles.actionButton} ${styles.reconnectButton}`}
        >
          Переподключиться
        </button>
      ) : null}
    </div>
  );
};
