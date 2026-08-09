const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

function withQuery(path: string, params?: object) {
  if (!params) {
    return path;
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (typeof value !== 'object' && value !== undefined && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `${path}?${queryString}` : path;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) {
      window.dispatchEvent(new Event('saletrack:unauthorized'));
    }
    throw new Error(body?.message ?? 'Yêu cầu thất bại');
  }

  return body?.data ?? body;
}

export interface DownloadedFile {
  blob: Blob;
  filename: string;
}

async function download(path: string, params?: object): Promise<DownloadedFile> {
  const response = await fetch(`${API_BASE_URL}${withQuery(path, params)}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) {
      window.dispatchEvent(new Event('saletrack:unauthorized'));
    }
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? 'Không thể tải file');
  }

  const disposition = response.headers.get('Content-Disposition') ?? '';
  const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1] ?? 'saletrack-export.csv';

  return { blob: await response.blob(), filename };
}

export const api = {
  download,
  get: <T>(path: string, params?: object) => request<T>(withQuery(path, params)),
  post: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  put: <T>(path: string, data: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: <T>(path: string) =>
    request<T>(path, {
      method: 'DELETE',
    }),
};
