import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useAppStore } from '../store/useAppStore';

/**
 * Same `t()` as the rest of the app, plus attender-context keys when this
 * patient ID has attender mode on. Missing `_attender` strings fall back.
 */
export function useRoleT() {
  const { t, i18n } = useTranslation();
  const attenderMode = useAppStore((state) => state.attenderMode);

  const roleT = useCallback(
    (key: string, options?: Record<string, unknown>) =>
      t(key, {
        ...(options ?? {}),
        context: attenderMode ? 'attender' : undefined,
      }),
    [attenderMode, t],
  );

  return { t: roleT, i18n, attenderMode };
}
