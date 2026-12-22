import { useCallback, useState } from 'react';

import { syncNextExerciseNotification } from '../lib/nextExerciseNotification';
import { saveAttenderMode } from '../lib/userCloudSync';
import { useAppStore } from '../store/useAppStore';

/** Shared by the Home and Settings switches: saves the mode, or reverts it on failure. */
export function useAttenderModeSwitch() {
  const setAttenderMode = useAppStore((state) => state.setAttenderMode);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = useCallback(
    (enabled: boolean) => {
      const userId = useAppStore.getState().activeAuthUserId;
      if (!userId || busy) return;
      setAttenderMode(enabled);
      setFailed(false);
      setBusy(true);
      void saveAttenderMode(userId, enabled)
        .catch(() => false)
        .then((saved) => {
          setBusy(false);
          const current = useAppStore.getState();
          if (current.activeAuthUserId !== userId) return;
          if (saved) {
            // The pending reminder was scheduled with the previous wording.
            void syncNextExerciseNotification(current.dayCompletedAt, {
              paused: current.progressPaused,
            });
            return;
          }
          setAttenderMode(!enabled);
          setFailed(true);
        });
    },
    [busy, setAttenderMode],
  );

  return { busy, failed, change };
}
