'use client';

import * as React from 'react';
import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { Button } from './button';

export function LoadingState({ message = 'Memuat data...' }: { message?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border border-outline-variant bg-surface p-8 text-center"
    >
      <Loader2 className="h-6 w-6 animate-spin text-secondary" aria-hidden="true" />
      <p className="text-sm font-medium text-text-secondary">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-outline bg-surface p-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-subtle text-text-secondary">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-on-surface">{title}</h3>
        <p className="text-sm text-text-secondary">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = 'Gagal Memuat Data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border border-danger-container bg-surface p-8 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-danger-container text-danger">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-on-surface">{title}</h3>
        <p className="text-sm text-text-secondary">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Muat Ulang</span>
        </Button>
      ) : null}
    </div>
  );
}
