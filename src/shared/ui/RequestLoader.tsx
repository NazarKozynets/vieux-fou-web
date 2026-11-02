import { useI18n } from '../i18n/useI18n';
import { useSyncExternalStore } from 'react';
import { requestActivity } from '../api/request-activity';

/** Global indeterminate activity; local forms still own errors and disabled states. */
export function RequestLoader() {
  const { t } = useI18n();
  const pending = useSyncExternalStore(requestActivity.subscribe, requestActivity.getSnapshot);
  if (!pending) return null;
  return (
    <div className="request-loader" role="status" aria-live="polite" aria-atomic="true">
      <span className="old-man-sprite" aria-hidden="true" />
      <span>{t('Загрузка…')}</span>
    </div>
  );
}
