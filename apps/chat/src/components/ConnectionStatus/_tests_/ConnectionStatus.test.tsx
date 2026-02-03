import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConnectionStatus } from '../ConnectionStatus';
import { CONNECTION_STATUS } from '$constants';

describe('ConnectionStatus', () => {
  it('отображает текст статуса для connected', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.CONNECTED} />);
    expect(screen.getByText('Подключено')).toBeInTheDocument();
  });

  it('отображает текст статуса для connecting', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.CONNECTING} />);
    expect(screen.getByText('Подключаемся')).toBeInTheDocument();
  });

  it('отображает сообщение об ошибке, когда оно передано', () => {
    render(
      <ConnectionStatus
        status={CONNECTION_STATUS.ERROR}
        errorMessage="Ошибка соединения с сервером"
      />
    );
    expect(screen.getByText('Ошибка соединения с сервером')).toBeInTheDocument();
  });

  it('не отображает блок ошибки, когда errorMessage не передан', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.CONNECTED} />);
    expect(screen.queryByTestId('status-error')).not.toBeInTheDocument();
  });

  it('не отображает блок ошибки при пустой строке errorMessage', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.ERROR} errorMessage="" />);
    expect(screen.queryByTestId('status-error')).not.toBeInTheDocument();
  });

  it('отображает текст статуса для reconnecting', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.RECONNECTING} />);
    expect(screen.getByText('Переподключение...')).toBeInTheDocument();
  });

  it('отображает текст статуса для disconnected', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.DISCONNECTED} />);
    expect(screen.getByText('Отключено')).toBeInTheDocument();
  });

  it('отображает текст статуса для failed', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.FAILED} />);
    expect(screen.getByText('Не удалось подключиться')).toBeInTheDocument();
  });

  it('отображает текст статуса для error без errorMessage', () => {
    render(<ConnectionStatus status={CONNECTION_STATUS.ERROR} />);
    expect(screen.getByText('Ошибка соединения')).toBeInTheDocument();
  });
});
