import { createSupabaseBrowserClient } from './supabase/client';

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');
}

async function getAccessToken(): Promise<string | null> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const token = options.token ?? (await getAccessToken());
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const code = payload?.error?.code ?? 'REQUEST_FAILED';
    const message = payload?.error?.message ?? 'Permintaan ke server gagal diproses';
    throw new ApiClientError(res.status, code, message);
  }

  return payload.data as T;
}

export async function uploadFileViaSignedUrl(params: {
  bucket: 'profile-images' | 'learning-materials' | 'assignment-attachments' | 'submission-attachments';
  file: File;
  courseId?: string;
}): Promise<{ path: string; fileName: string; mimeType: string; fileSize: number }> {
  const signed = await apiRequest<{
    bucket: string;
    path: string;
    signedUrl: string;
    token: string;
  }>('/api/v1/storage/signed-upload', {
    method: 'POST',
    body: JSON.stringify({
      bucket: params.bucket,
      fileName: params.file.name,
      mimeType: params.file.type || 'application/octet-stream',
      fileSize: params.file.size,
      courseId: params.courseId,
    }),
  });

  const uploadRes = await fetch(signed.signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': params.file.type || 'application/octet-stream',
    },
    body: params.file,
  });

  if (!uploadRes.ok) {
    throw new ApiClientError(uploadRes.status, 'UPLOAD_FAILED', 'Gagal mengunggah berkas ke penyimpanan');
  }

  return {
    path: signed.path,
    fileName: params.file.name,
    mimeType: params.file.type || 'application/octet-stream',
    fileSize: params.file.size,
  };
}

export async function getSignedDownloadUrl(params: {
  bucket: 'profile-images' | 'learning-materials' | 'assignment-attachments' | 'submission-attachments';
  path: string;
  courseId?: string;
}): Promise<string> {
  const res = await apiRequest<{ signedUrl: string }>('/api/v1/storage/signed-download', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return res.signedUrl;
}
