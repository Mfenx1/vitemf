import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DefaultSkeleton } from '../DefaultSkeleton';

describe('DefaultSkeleton', () => {
  it('имеет role="status" и aria-label для доступности', () => {
    render(<DefaultSkeleton />);
    const status = screen.getByRole('status', { name: 'Загрузка' });
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-live', 'polite');
  });

  it('рендерит контейнер со скелетон-линиями', () => {
    const { container } = render(<DefaultSkeleton />);
    const lines = container.querySelectorAll('[aria-hidden="true"]');
    expect(lines.length).toBeGreaterThan(0);
  });
});
