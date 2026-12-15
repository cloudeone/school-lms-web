import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { formatDateId, getInitials } from '@/lib/utils';

describe('Frontend utilities and UI states', () => {
  it('computes initials and formats Indonesian dates', () => {
    expect(getInitials('Akhwan Dalil Saban')).toBe('AD');
    expect(getInitials('Budi')).toBe('B');
    expect(formatDateId('2026-12-20T00:00:00Z')).toContain('2026');
  });

  it('renders loading, empty, and error states with accessible roles', () => {
    render(
      <div>
        <LoadingState message="Memuat data..." />
        <EmptyState title="Kosong" description="Belum ada data." />
        <ErrorState message="Terjadi galat" />
      </div>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Memuat data...');
    expect(screen.getByText('Kosong')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Terjadi galat');
  });
});
