import { normalizeCancerTypeSlug, normalizeLegacyCancerType } from './cancerPathway';
import { getCompletedLevelsCount } from './programProgress';
import {
  asPauseReason,
  asPauseReasonNote,
  asQuitReason,
} from './progressHold';
import { asSessionFeedback, type SessionFeedback } from './sessionFeedback';
import { probeOnline, requestFailureKind, setOnline } from './networkStatus';
import { getSupabase } from './supabase';
import type {
  AgeRange,
  AppAvatar,
  AppGender,
  AppLanguage,
  BreastSide,
  TreatmentType,
} from '../store/useAppStore';
import { useAppStore } from '../store/useAppStore';

export type CloudLoadResult = {
  ok: boolean;
  onboardingComplete: boolean;
};

function asBreastSide(value: unknown): BreastSide | null {
  return value === 'left' || value === 'right' || value === 'both' ? value : null;
}

function asRecordNumber(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (Number.isFinite(n)) out[key] = n;
  }
  return out;
}

function asParqAnswers(value: unknown): (boolean | null)[] {
  if (!Array.isArray(value)) return Array(7).fill(null);
  const next = value.slice(0, 7).map((v) => (typeof v === 'boolean' ? v : null));
  while (next.length < 7) next.push(null);
  return next;
}

export function computeOnboardingComplete(state: {
  language: AppLanguage | null;
  username: string;
  gender: AppGender | null;
  avatar: AppAvatar | null;
  age: number | null;
  ageRange: AgeRange | null;
  cancerType?: string | null;
  parqCleared: boolean | null;
}): boolean {
  return Boolean(
    state.language &&
      state.username.trim() &&
      state.gender &&
      state.avatar &&
      (state.age != null || state.ageRange) &&
      normalizeCancerTypeSlug(state.cancerType) &&
      state.parqCleared !== null,
  );
}

/** Ensure a patients row exists for the signed-in auth user. */
export async function ensurePatientRow(userId: string, displayName = ''): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data: existing, error: selectError } = await supabase
    .from('patients')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (selectError) {
    console.warn('[CloudSync] ensurePatientRow select failed', selectError.message);
    return null;
  }
  if (existing?.id) return existing.id as string;

  const { data: inserted, error: insertError } = await supabase
    .from('patients')
    .upsert(
      {
        user_id: userId,
        name: displayName,
      },
      { onConflict: 'user_id', ignoreDuplicates: false },
    )
    .select('id')
    .single();

  if (insertError) {
    console.warn('[CloudSync] ensurePatientRow insert failed', insertError.message);
    return null;
  }
  return (inserted?.id as string) ?? null;
}

async function markCloudLoadFailed(error?: unknown): Promise<void> {
  const issue =
    error == null ? ((await probeOnline()) ? 'failed' : 'offline') : requestFailureKind(error);
  if (issue === 'offline') setOnline(false);
  useAppStore.getState().setCloudSyncIssue(issue);
  useAppStore.getState().setCloudProfileReady(true);
}

/** Pull this auth user's cloud profile into the local Zustand store. */
export async function loadCloudProfileIntoStore(userId: string): Promise<CloudLoadResult> {
  const supabase = getSupabase();
  if (!supabase) {
    await markCloudLoadFailed();
    return { ok: false, onboardingComplete: false };
  }

  useAppStore.getState().setActiveAuthUserId(userId);

  const patientId = await ensurePatientRow(userId);
  if (!patientId) {
    console.warn('[CloudSync] load aborted — could not ensure patient row');
    await markCloudLoadFailed();
    return { ok: false, onboardingComplete: false };
  }

  const { data, error } = await supabase
    .from('patients')
    .select(
      'id,user_id,name,language,gender,avatar,age,age_range,cancer_type,treatment_undergoing,underwent_surgery,anaemia_diagnosed,breast_side,attender_mode,parq_answers,parq_cleared,progress_paused,progress_hold_type,pause_reason,pause_reason_note,quit_reason,quit_reason_note,pain_scores,day_completed_at,levels_completed,onboarding_complete,coach_tour_seen',
    )
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.warn('[CloudSync] load failed', error.message);
    await markCloudLoadFailed(error);
    return { ok: false, onboardingComplete: false };
  }
  if (!data) {
    await markCloudLoadFailed();
    return { ok: false, onboardingComplete: false };
  }

  const onboardingComplete = Boolean(data.onboarding_complete);
  const dayCompletedAt = asRecordNumber(data.day_completed_at);
  const keptLanguage = useAppStore.getState().language;
  const hasCompletedAnyDay = Object.keys(dayCompletedAt).length > 0;

  // Fresh rows default parq_cleared=false; only treat as answered once onboarded.
  const parqCleared = onboardingComplete
    ? typeof data.parq_cleared === 'boolean'
      ? data.parq_cleared
      : true
    : null;

  const progressPaused = Boolean(data.progress_paused);
  const progressHoldType = progressPaused ? 'pause' : null;
  const pauseReason = progressPaused ? asPauseReason(data.pause_reason) : null;
  const pauseReasonNote =
    progressPaused && pauseReason === 'other' ? asPauseReasonNote(data.pause_reason_note) : null;
  const quitReason = asQuitReason(data.quit_reason);
  const quitReasonNote = asPauseReasonNote(data.quit_reason_note);

  useAppStore.getState().hydrateFromCloud({
    activeAuthUserId: userId,
    username: (data.name ?? '').trim(),
    language: (data.language as AppLanguage | null) ?? keptLanguage ?? null,
    gender: (data.gender as AppGender | null) ?? null,
    avatar: (data.avatar as AppAvatar | null) ?? null,
    age: typeof data.age === 'number' ? data.age : null,
    ageRange: (data.age_range as AgeRange | null) ?? null,
    cancerType: normalizeLegacyCancerType(data.cancer_type) ?? data.cancer_type ?? '',
    treatmentUndergoing: (data.treatment_undergoing as TreatmentType | null) ?? null,
    underwentSurgery:
      typeof data.underwent_surgery === 'boolean' ? data.underwent_surgery : null,
    anaemiaDiagnosed:
      typeof data.anaemia_diagnosed === 'boolean' ? data.anaemia_diagnosed : null,
    breastSide: asBreastSide(data.breast_side),
    parqAnswers: asParqAnswers(data.parq_answers),
    parqCleared,
    progressPaused,
    progressHoldType,
    pauseReason,
    pauseReasonNote,
    quitReason,
    quitReasonNote,
    painScores: asRecordNumber(data.pain_scores),
    dayCompletedAt,
    levelsCompleted:
      typeof data.levels_completed === 'number'
        ? data.levels_completed
        : getCompletedLevelsCount(dayCompletedAt),
    // First-time onboarded users only; anyone with a completed day skips auto tips.
    coachTourSeen: data.coach_tour_seen === true || hasCompletedAnyDay,
    attenderMode: data.attender_mode === true,
  });

  await loadSessionBpmIntoStore(patientId);

  return { ok: true, onboardingComplete };
}

/** Pull session start/end BPM rows into the local store for this patient. */
export async function loadSessionBpmIntoStore(patientId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;

  const { data, error } = await supabase
    .from('exercise_completions')
    .select('session_key,start_bpm,end_bpm,session_feedback,session_feedback_note')
    .eq('patient_id', patientId);

  if (error) {
    console.warn('[CloudSync] load session BPM failed', error.message);
    return;
  }

  const entries: Record<string, { startBpm: number; endBpm: number }> = {};
  const feedbackEntries: Record<string, SessionFeedback> = {};
  const feedbackNotes: Record<string, string | null> = {};
  for (const row of data ?? []) {
    const key = typeof row.session_key === 'string' ? row.session_key : '';
    if (!key) continue;
    const startBpm =
      typeof row.start_bpm === 'number' ? row.start_bpm : Number(row.start_bpm);
    const endBpm = typeof row.end_bpm === 'number' ? row.end_bpm : Number(row.end_bpm);
    if (Number.isFinite(startBpm) && Number.isFinite(endBpm) && startBpm > 0 && endBpm > 0) {
      entries[key] = { startBpm, endBpm };
    }
    const feedback = asSessionFeedback(row.session_feedback);
    if (feedback) {
      feedbackEntries[key] = feedback;
      feedbackNotes[key] =
        feedback === 'other' ? asPauseReasonNote(row.session_feedback_note) : null;
    }
  }

  if (Object.keys(entries).length > 0) {
    useAppStore.getState().mergeSessionBpmFromCloud(entries);
  }
  if (Object.keys(feedbackEntries).length > 0) {
    useAppStore.getState().mergeSessionFeedbackFromCloud(feedbackEntries, feedbackNotes);
  }
}

/**
 * Push current local store profile/progress to Supabase for this auth user.
 * Leaves out attender_mode: an admin can change it for this ID, and this
 * snapshot may still hold the old value. See saveAttenderMode.
 */
export async function saveCloudProfileFromStore(userId: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  const patientId = await ensurePatientRow(userId);
  if (!patientId) return false;

  const state = useAppStore.getState();
  const onboardingComplete = computeOnboardingComplete(state);

  const { error } = await supabase
    .from('patients')
    .update({
      name: state.username.trim(),
      language: state.language,
      gender: state.gender,
      avatar: state.avatar,
      age: state.age,
      age_range: state.ageRange,
      cancer_type: state.cancerType,
      treatment_undergoing: state.treatmentUndergoing,
      underwent_surgery: state.underwentSurgery,
      anaemia_diagnosed: state.anaemiaDiagnosed,
      breast_side: normalizeCancerTypeSlug(state.cancerType) === 'breast' ? state.breastSide : null,
      parq_answers: state.parqAnswers,
      parq_cleared: state.parqCleared,
      progress_paused: state.progressPaused,
      progress_hold_type: state.progressPaused ? 'pause' : null,
      pause_reason: state.progressPaused ? state.pauseReason : null,
      pause_reason_note:
        state.progressPaused && state.pauseReason === 'other' ? state.pauseReasonNote : null,
      quit_reason: state.quitReason,
      quit_reason_note: state.quitReason ? state.quitReasonNote : null,
      ...(state.progressPaused
        ? {}
        : {
            paused_at: null,
            progress_hold_type: null,
            pause_reason: null,
            pause_reason_note: null,
          }),
      pain_scores: state.painScores,
      day_completed_at: state.dayCompletedAt,
      levels_completed: state.levelsCompleted,
      onboarding_complete: onboardingComplete,
      coach_tour_seen: state.coachTourSeen === true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', patientId);

  if (error) {
    console.warn('[CloudSync] save failed', error.message);
    return false;
  }

  // Stamp paused_at once when newly paused (admin can see when).
  if (state.progressPaused && state.pauseReason) {
    const { error: pauseStampError } = await supabase
      .from('patients')
      .update({ paused_at: new Date().toISOString() })
      .eq('id', patientId)
      .is('paused_at', null);
    if (pauseStampError) {
      console.warn('[CloudSync] paused_at stamp failed', pauseStampError.message);
    }
  }
  // Stamp quit_at on every quit event (does not pause progress).
  if (state.quitReason) {
    const { error: quitStampError } = await supabase
      .from('patients')
      .update({ quit_at: new Date().toISOString() })
      .eq('id', patientId);
    if (quitStampError) {
      console.warn('[CloudSync] quit_at stamp failed', quitStampError.message);
    }
  }

  return true;
}

/**
 * Immediately push the current store progress to Supabase.
 * Used after admin testing mutations so progress survives app restarts.
 */
export async function flushProgressToCloud(userId?: string | null): Promise<boolean> {
  const id = userId ?? useAppStore.getState().activeAuthUserId;
  if (!id) return false;

  const state = useAppStore.getState();
  const saved = await saveCloudProfileFromStore(id);
  if (!saved) return false;

  for (const [key, at] of Object.entries(state.dayCompletedAt)) {
    const match = /^L(\d+)D(\d+)$/.exec(key);
    if (!match) continue;
    const level = Number(match[1]);
    const dayInLevel = Number(match[2]);
    const painScore = state.painScores[`${level}:${dayInLevel}`];
    const bpm = state.sessionBpmByKey[key];
    await upsertSessionCompletion({
      userId: id,
      level,
      dayInLevel,
      completedAt: at,
      painScore,
      startBpm: bpm?.startBpm,
      endBpm: bpm?.endBpm,
    });
  }

  return true;
}

/** Save the attender switch when someone changes it on this phone. */
export async function saveAttenderMode(userId: string, enabled: boolean): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const patientId = await ensurePatientRow(userId);
  if (!patientId) return false;
  const { error } = await supabase
    .from('patients')
    .update({ attender_mode: enabled, updated_at: new Date().toISOString() })
    .eq('id', patientId);
  if (error) {
    console.warn('[CloudSync] attender_mode save failed', error.message);
    return false;
  }
  return true;
}

/** Mark that this patient changed their password (admin sees status only). */
export async function markPasswordChanged(userId: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const patientId = await ensurePatientRow(userId);
  if (!patientId) return;
  const { error } = await supabase
    .from('patients')
    .update({
      password_changed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', patientId);
  if (error) {
    console.warn('[CloudSync] password_changed_at save failed', error.message);
  }
}

/**
 * Persist one completed session + full progress snapshot.
 * Call after every day completion so logout never loses progress.
 */
export async function persistSessionProgress(params: {
  userId: string;
  level: number;
  dayInLevel: number;
  completedAt: number;
  painScore?: number;
  startBpm?: number;
  endBpm?: number;
}): Promise<void> {
  await upsertSessionCompletion(params);
  await saveCloudProfileFromStore(params.userId);
}

/** Upsert one completed session row (best-effort; patients JSON is source of truth). */
export async function upsertSessionCompletion(params: {
  userId: string;
  level: number;
  dayInLevel: number;
  completedAt: number;
  painScore?: number;
  startBpm?: number;
  endBpm?: number;
  sessionFeedback?: SessionFeedback;
  sessionFeedbackNote?: string | null;
}): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const patientId = await ensurePatientRow(params.userId);
  if (!patientId) return;

  const sessionKey = `L${params.level}D${params.dayInLevel}`;
  const row: Record<string, unknown> = {
    patient_id: patientId,
    day: params.dayInLevel,
    level: params.level,
    day_in_level: params.dayInLevel,
    session_key: sessionKey,
    completed_at: new Date(params.completedAt).toISOString(),
  };

  if (params.painScore != null && Number.isFinite(params.painScore)) {
    row.pain_score = params.painScore;
  }

  // Never overwrite stored BPM with null when a sync omits heart-rate values.
  if (params.startBpm != null && params.startBpm > 0) {
    row.start_bpm = params.startBpm;
  }
  if (params.endBpm != null && params.endBpm > 0) {
    row.end_bpm = params.endBpm;
  }
  if (params.sessionFeedback) {
    row.session_feedback = params.sessionFeedback;
    row.session_feedback_note =
      params.sessionFeedback === 'other' ? asPauseReasonNote(params.sessionFeedbackNote) : null;
  }

  const { error } = await supabase.from('exercise_completions').upsert(row, {
    onConflict: 'patient_id,session_key',
  });
  if (error) {
    console.warn('[CloudSync] completion upsert failed', error.message);
  }
}

/** Save how the finished session felt, without touching progress. */
export async function saveSessionFeedback(params: {
  userId: string;
  level: number;
  dayInLevel: number;
  feedback: SessionFeedback;
  note?: string | null;
}): Promise<void> {
  const state = useAppStore.getState();
  const key = `L${params.level}D${params.dayInLevel}`;
  const completedAt = state.dayCompletedAt[key] ?? Date.now();
  const bpm = state.sessionBpmByKey[key];
  const painScore = state.painScores[`${params.level}:${params.dayInLevel}`];
  await upsertSessionCompletion({
    userId: params.userId,
    level: params.level,
    dayInLevel: params.dayInLevel,
    completedAt,
    painScore,
    startBpm: bpm?.startBpm,
    endBpm: bpm?.endBpm,
    sessionFeedback: params.feedback,
    sessionFeedbackNote: params.note,
  });
}
