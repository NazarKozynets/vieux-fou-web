import { API_BASE_URL } from '../config/environment';
import { requestActivity } from './request-activity';
import { getLocale } from '../i18n/locale';
import { messages } from '../i18n/messages';
import type { Size } from './types';

export interface StockConflict {
  productId: string;
  size: Size;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly stockConflict?: StockConflict,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  return request<T>(`${API_BASE_URL}${path}`, options);
}

/** Same request lifecycle for generated manifests served beside the storefront. */
export async function staticAsset<T>(path: string, options?: RequestInit): Promise<T> {
  return request<T>(path, options);
}

/** Prepared models share cancellation/activity/error handling, with time for large assets. */
export async function staticBinaryAsset(path: string, options?: RequestInit): Promise<ArrayBuffer> {
  return request(path, options, (response) => response.arrayBuffer(), 120000);
}

async function request<T>(
  url: string,
  options?: RequestInit,
  read: (response: Response) => Promise<T> = (response) => response.json() as Promise<T>,
  timeoutMs = 12000,
): Promise<T> {
  const finish = requestActivity.begin();
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': getLocale(),
        ...options?.headers,
      },
      signal: options?.signal
        ? AbortSignal.any([options.signal, AbortSignal.timeout(timeoutMs)])
        : AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      const stock =
        response.status === 409 && typeof data?.message === 'string'
          ? /^Недостатньо товару: ([^,\r\n]{1,200}), (XS|S|M|L|XL)$/.exec(data.message)
          : null;
      const message =
        typeof data?.message === 'string' && Object.hasOwn(messages, data.message)
          ? data.message
          : response.status === 400
            ? 'Проверьте данные формы и попробуйте ещё раз.'
            : 'Не удалось выполнить запрос. Попробуйте ещё раз.';
      throw new ApiError(
        message,
        response.status,
        stock ? { productId: stock[1], size: stock[2] as Size } : undefined,
      );
    }
    return await read(response);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Нет связи с магазином. Проверьте соединение и попробуйте ещё раз.', 0);
  } finally {
    finish();
  }
}
