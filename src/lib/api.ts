import 'server-only';
import { cookies } from 'next/headers';

const SESSION_COOKIE = 'bm_session';
const DEFAULT_API_URL = 'http://127.0.0.1:4000';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getSessionToken(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token && /^[A-Za-z0-9._~-]{20,256}$/.test(token) ? token : null;
}

function endpoint(path: string): string {
  const configured = process.env.BACKEND_API_URL?.trim() || DEFAULT_API_URL;
  let base: URL;
  try {
    base = new URL(configured);
  } catch {
    throw new ApiError(500, 'INVALID_API_URL', 'การตั้งค่าเซิร์ฟเวอร์ API ไม่ถูกต้อง');
  }
  if (!['http:', 'https:'].includes(base.protocol)) {
    throw new ApiError(500, 'INVALID_API_URL', 'การตั้งค่าเซิร์ฟเวอร์ API ไม่ถูกต้อง');
  }
  return new URL(path, `${base.origin}/`).toString();
}

type ApiOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  token?: string;
};

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const token = auth ? options.token ?? await getSessionToken() : null;
  if (auth && !token) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'กรุณาเข้าสู่ระบบอีกครั้ง');
  }

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(endpoint(path), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(503, 'BACKEND_UNAVAILABLE', 'เชื่อมต่อเซิร์ฟเวอร์ B Money ไม่ได้ กรุณาตรวจสอบว่า Backend B Money กำลังทำงาน แล้วลองอีกครั้ง');
  }

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new ApiError(502, 'BAD_RESPONSE', 'เซิร์ฟเวอร์ API ส่งข้อมูลที่ไม่ถูกต้อง');
    }
  }

  if (!response.ok) {
    const error = payload && typeof payload === 'object' && 'error' in payload
      ? (payload as { error?: { code?: unknown; message?: unknown } }).error
      : undefined;
    const code = typeof error?.code === 'string' ? error.code : 'API_ERROR';
    const message = typeof error?.message === 'string' && error.message
      ? error.message
      : response.status === 401
        ? 'กรุณาเข้าสู่ระบบอีกครั้ง'
        : 'ดำเนินการไม่สำเร็จ กรุณาลองอีกครั้ง';
    throw new ApiError(response.status, code, message);
  }

  if (!payload || typeof payload !== 'object') {
    throw new ApiError(502, 'BAD_RESPONSE', 'เซิร์ฟเวอร์ API ส่งข้อมูลที่ไม่ถูกต้อง');
  }
  return payload as T;
}
