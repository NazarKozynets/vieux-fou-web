import { api } from '../../../shared/api/http';
import type { NewsletterResult } from '../../../shared/api/types';

export function subscribeNewsletter(email: string) {
  return api<NewsletterResult>('/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email, consent: true }),
  });
}
