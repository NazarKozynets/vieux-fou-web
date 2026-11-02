import { API_BASE_URL } from '../config/environment';
import { requestActivity } from './request-activity';
import { getLocale } from '../i18n/locale';
import { messages } from '../i18n/messages';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const finish = requestActivity.begin();
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': getLocale(),
        ...options?.headers,
      },
      signal: options?.signal
        ? AbortSignal.any([options.signal, AbortSignal.timeout(12000)])
        : AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as {
        message?: string | string[];
      } | null;
      const message =
        typeof data?.message === 'string' && Object.hasOwn(messages, data.message)
          ? data.message
          : response.status === 400
            ? 'Проверьте данные формы и попробуйте ещё раз.'
            : 'Не удалось выполнить запрос. Попробуйте ещё раз.';
      throw new ApiError(message, response.status);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Нет связи с магазином. Проверьте соединение и попробуйте ещё раз.', 0);
  } finally {
    finish();
  }
}
