import type { ConnectionStatusValue, RECONNECT_MODE } from '$constants';

import type { ValueOf } from './valueOf';

export type ConnectionStatus = ConnectionStatusValue;

export type ReconnectModeKey = ValueOf<typeof RECONNECT_MODE>;
