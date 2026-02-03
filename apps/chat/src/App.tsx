import type { Store } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';

import { ChatPage } from '$pages';
import { store } from '$store';

export interface ChatProps {
  store?: Store;
}

export const Chat = ({ store: storeProp }: ChatProps = {}) => (
  <Provider store={storeProp ?? store}>
    <ChatPage />
  </Provider>
);

export default Chat;
