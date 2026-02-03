import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../ErrorBoundary';

const ThrowError = ({ message = 'Ошибка в дочернем компоненте' }: { message?: string }) => {
  throw new Error(message);
};

const ThrowWhenTrue = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) throw new Error('test');
  return <div data-testid="child-ok">OK</div>;
};

describe('ErrorBoundary', () => {
  it('рендерит детей, когда ошибки нет', () => {
    render(
      <ErrorBoundary>
        <span data-testid="child">Дочерний контент</span>
      </ErrorBoundary>
    );
    expect(screen.getByTestId('child')).toHaveTextContent('Дочерний контент');
  });

  it('при ошибке в ребёнке показывает дефолтный fallback с сообщением и кнопкой «Попробовать снова»', () => {
    render(
      <ErrorBoundary>
        <ThrowError message="Сетевая ошибка" />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /что-то пошло не так/i })).toBeInTheDocument();
    expect(screen.getByText('Сетевая ошибка')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /попробовать снова/i })).toBeInTheDocument();
  });

  it('вызывает onError при перехвате ошибки', () => {
    const onError = vi.fn();
    render(
      <ErrorBoundary onError={onError}>
        <ThrowError message="Ошибка для onError" />
      </ErrorBoundary>
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Ошибка для onError' }),
      expect.objectContaining({ componentStack: expect.any(String) })
    );
  });

  it('при нажатии «Попробовать снова» вызывает onReset и снова рендерит детей, если ребёнок больше не бросает', async () => {
    const TestApp = () => {
      const [shouldThrow, setShouldThrow] = useState(true);
      return (
        <ErrorBoundary onReset={() => setShouldThrow(false)}>
          <ThrowWhenTrue shouldThrow={shouldThrow} />
        </ErrorBoundary>
      );
    };
    render(<TestApp />);
    expect(screen.queryByTestId('child-ok')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /попробовать снова/i }));
    expect(screen.getByTestId('child-ok')).toHaveTextContent('OK');
  });

  it('рендерит кастомный fallback (ReactNode), если передан', () => {
    render(
      <ErrorBoundary fallback={<div data-testid="custom-fallback">Кастомный fallback</div>}>
        <ThrowError />
      </ErrorBoundary>
    );
    expect(screen.getByTestId('custom-fallback')).toHaveTextContent('Кастомный fallback');
    expect(screen.queryByRole('heading', { name: /что-то пошло не так/i })).not.toBeInTheDocument();
  });

  it('рендерит результат кастомного fallback-функции (error, reset) => ReactNode', () => {
    const fallbackFn = vi.fn((error: Error, reset: () => void) => (
      <div data-testid="fn-fallback">
        <span data-testid="err-msg">{error.message}</span>
        <button type="button" onClick={reset}>
          Retry
        </button>
      </div>
    ));
    render(
      <ErrorBoundary fallback={fallbackFn}>
        <ThrowError message="Ошибка из функции" />
      </ErrorBoundary>
    );
    expect(fallbackFn).toHaveBeenCalled();
    expect(fallbackFn).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Ошибка из функции' }),
      expect.any(Function)
    );
    expect(screen.getByTestId('fn-fallback')).toBeInTheDocument();
    expect(screen.getByTestId('err-msg')).toHaveTextContent('Ошибка из функции');
  });

  it('при изменении resetKeys сбрасывает ошибку и снова рендерит детей (если ребёнок больше не бросает)', () => {
    const TestAppWithResetKeys = ({
      resetKey,
      shouldThrow,
    }: {
      resetKey: number;
      shouldThrow: boolean;
    }) => (
      <ErrorBoundary resetKeys={[resetKey]}>
        <ThrowWhenTrue shouldThrow={shouldThrow} />
      </ErrorBoundary>
    );
    const { rerender } = render(<TestAppWithResetKeys resetKey={1} shouldThrow={true} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    rerender(<TestAppWithResetKeys resetKey={2} shouldThrow={false} />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByTestId('child-ok')).toHaveTextContent('OK');
  });
});
