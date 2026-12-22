import { requestFailureKind, type ConnectionIssue } from './networkStatus';
import { getSupabase } from './supabase';

/** Admin-only: turn attender mode on or off for one patient ID. */
export async function setAdminAttenderMode(
  userId: string,
  enabled: boolean,
): Promise<{ ok: true } | { ok: false; error: ConnectionIssue }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: 'failed' };

  const { error } = await supabase.rpc('admin_set_attender_mode', {
    target_user_id: userId,
    enabled,
  });
  if (error) {
    console.warn('[Admin] set attender mode failed', error.message);
    return { ok: false, error: requestFailureKind(error) };
  }
  return { ok: true };
}
