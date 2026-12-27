import { createClient } from '@supabase/supabase-js';

export const PAPER_BUCKET = 'lms-papers';
export const MAX_ANSWER_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
export const MAX_PAPER_FILE_BYTES = 30 * 1024 * 1024; // 30 MB

export type PaperMode = 'assignment' | 'exam';
export type PaperStatus = 'upcoming' | 'active' | 'upload_window' | 'open' | 'closed';

export interface EssayPaperRow {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  paper_category: string;
  mode: PaperMode;
  file_path: string;
  file_name: string | null;
  total_marks: number;
  due_at: string | null;
  start_at: string | null;
  duration_minutes: number | null;
  upload_grace_minutes: number | null;
  enable_watermark: boolean;
  created_at: string;
}

export interface PaperTiming {
  status: PaperStatus;
  serverNow: string;
  examStartAt: string | null;
  examEndAt: string | null;
  uploadEndAt: string | null;
  canViewPaper: boolean;
  canUpload: boolean;
}

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY හෝ NEXT_PUBLIC_SUPABASE_URL සකසා නොමැත (.env.local / Vercel env පරීක්ෂා කරන්න).');
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export function sanitizeFileName(name: string): string {
  const base = (name || 'file.pdf').trim();
  const lastDot = base.lastIndexOf('.');
  const rawStem = lastDot > 0 ? base.slice(0, lastDot) : base;
  const rawExt = lastDot > 0 ? base.slice(lastDot).toLowerCase() : '.pdf';
  const safeStem = rawStem.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').slice(0, 50) || 'file';
  const safeExt = rawExt.replace(/[^a-z0-9.]/g, '') || '.pdf';
  return `${safeStem}${safeExt}`;
}

export function isPdfFile(fileName: string, contentType?: string | null): boolean {
  const lower = (fileName || '').toLowerCase();
  return lower.endsWith('.pdf') || contentType === 'application/pdf';
}

export function isAllowedAnswerFile(fileName: string, contentType?: string | null): boolean {
  const lower = (fileName || '').toLowerCase();
  const allowedExt = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
  const allowedMime = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (allowedExt.some((ext) => lower.endsWith(ext))) return true;
  if (contentType && allowedMime.includes(contentType.toLowerCase())) return true;
  return false;
}

export function getMimeTypeFromName(fileName: string, fallback = 'application/octet-stream'): string {
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return fallback;
}

export function getPaperTiming(
  paper: Pick<EssayPaperRow, 'mode' | 'due_at' | 'start_at' | 'duration_minutes' | 'upload_grace_minutes'>,
  nowMs: number = Date.now()
): PaperTiming {
  const serverNow = new Date(nowMs).toISOString();

  if (paper.mode === 'assignment') {
    const dueMs = paper.due_at ? new Date(paper.due_at).getTime() : null;
    const isExpired = dueMs !== null && Number.isFinite(dueMs) && nowMs > dueMs;
    return {
      status: isExpired ? 'closed' : 'open',
      serverNow,
      examStartAt: null,
      examEndAt: null,
      uploadEndAt: paper.due_at,
      canViewPaper: true,
      canUpload: !isExpired,
    };
  }

  // Timed Exam Mode
  const startMs = paper.start_at ? new Date(paper.start_at).getTime() : nowMs;
  const durationMinutes = Math.max(1, Number(paper.duration_minutes || 60));
  const graceMinutes = Math.max(0, Number(paper.upload_grace_minutes ?? 15));
  const examEndMs = startMs + durationMinutes * 60_000;
  const uploadEndMs = examEndMs + graceMinutes * 60_000;

  let status: PaperStatus;
  let canViewPaper = false;
  let canUpload = false;

  if (nowMs < startMs) {
    status = 'upcoming';
    canViewPaper = false;
    canUpload = false;
  } else if (nowMs < examEndMs) {
    status = 'active';
    canViewPaper = true;
    canUpload = true;
  } else if (nowMs <= uploadEndMs) {
    status = 'upload_window';
    canViewPaper = false;
    canUpload = true;
  } else {
    status = 'closed';
    canViewPaper = false;
    canUpload = false;
  }

  return {
    status,
    serverNow,
    examStartAt: new Date(startMs).toISOString(),
    examEndAt: new Date(examEndMs).toISOString(),
    uploadEndAt: new Date(uploadEndMs).toISOString(),
    canViewPaper,
    canUpload,
  };
}

export async function verifyStudentEnrollment(
  studentId: string,
  deviceId: string | null,
  courseId: string
): Promise<
  | { ok: true; student: { id: string; full_name: string; index_number: string; whatsapp_number: string; device_id: string | null } }
  | { ok: false; status: number; error: string }
> {
  if (!studentId) {
    return { ok: false, status: 401, error: 'ශිෂ්‍ය ගිණුම හඳුනාගත නොහැකි විය. කරුණාකර නැවත Login වන්න.' };
  }

  const supabaseAdmin = getSupabaseAdmin();

  const { data: student, error: stuErr } = await supabaseAdmin
    .from('students')
    .select('id, full_name, index_number, whatsapp_number, device_id')
    .eq('id', studentId)
    .maybeSingle();

  if (stuErr || !student) {
    return { ok: false, status: 401, error: 'ශිෂ්‍ය ගිණුම සොයාගත නොහැකි විය.' };
  }

  // The existing student-auth flow stores composite values as
  // "token|hardwareSignature|deviceLabel". The PDF feature receives
  // only the token. Compare the token portion without changing the
  // existing login or device-lock implementation.
  const storedDeviceToken = String(student.device_id || '').split('|')[0].trim();
  const suppliedDeviceToken = String(deviceId || '').split('|')[0].trim();

  if (student.device_id && suppliedDeviceToken && storedDeviceToken !== suppliedDeviceToken) {
    return { ok: false, status: 403, error: 'Device සත්‍යාපනය අසාර්ථක විය. කරුණාකර ලියාපදිංචි Device එකෙන් Login වන්න.' };
  }

  if (student.device_id && !suppliedDeviceToken) {
    return { ok: false, status: 403, error: 'Device token එක හමුවූයේ නැත. කරුණාකර නැවත Login වන්න.' };
  }

  const { data: enrollment, error: enrErr } = await supabaseAdmin
    .from('enrollments')
    .select('student_id, is_active')
    .eq('student_id', studentId)
    .eq('course_id', courseId)
    .maybeSingle();

  if (enrErr || !enrollment || enrollment.is_active === false) {
    return { ok: false, status: 403, error: 'ඔබ මෙම පන්තියට Enroll කර නොමැත.' };
  }

  return { ok: true, student };
}
