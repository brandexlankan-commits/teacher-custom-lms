'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import {
  FileText,
  Upload,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  Download,
  Lock,
  Award,
  X,
  ShieldCheck,
  MessageSquare,
  RefreshCw,
  Send,
  Timer,
} from 'lucide-react';

const PAPER_BUCKET = 'lms-papers';
const MAX_ANSWER_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

type PaperMode = 'assignment' | 'exam';
type PaperStatus = 'upcoming' | 'active' | 'upload_window' | 'open' | 'closed';

interface PaperTiming {
  status: PaperStatus;
  serverNow: string;
  examStartAt: string | null;
  examEndAt: string | null;
  uploadEndAt: string | null;
  canViewPaper: boolean;
  canUpload: boolean;
}

interface StudentSubmission {
  id: string;
  paper_id: string;
  answer_file_name: string | null;
  submitted_at: string;
  marks: number | null;
  remarks: string | null;
  status: 'Submitted' | 'Graded';
  graded_at: string | null;
}

interface StudentEssayPaper {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  paper_category: string;
  mode: PaperMode;
  file_name: string | null;
  total_marks: number;
  due_at: string | null;
  start_at: string | null;
  duration_minutes: number | null;
  upload_grace_minutes: number | null;
  enable_watermark: boolean;
  created_at: string;
  timing: PaperTiming;
  submission: StudentSubmission | null;
}

interface StudentInfoProp {
  id: string;
  name: string;
  indexNo: string;
  phone: string;
}

interface StudentEssayPapersProps {
  courseId: string;
  courseTitle: string;
  student: StudentInfoProp;
  deviceId?: string | null;
}

interface PreviewState {
  kind: 'paper' | 'my_answer';
  paperId: string;
  mode: PaperMode;
  title: string;
  subtitle: string;
  url: string;
  downloadUrl?: string;
  isImage: boolean;
  enableWatermark: boolean;
}

const isAllowedAnswerFile = (file: File): boolean => {
  const lower = file.name.toLowerCase();
  const allowedExt = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
  const allowedMime = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  return (
    allowedExt.some((ext) => lower.endsWith(ext)) ||
    (file.type ? allowedMime.includes(file.type.toLowerCase()) : false)
  );
};

const getFallbackMime = (file: File): string => {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
};

const isImageName = (name?: string | null): boolean =>
  /\.(jpg|jpeg|png|webp)$/i.test(name || '');

const formatDateTime = (iso?: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const formatCountdown = (targetIso: string | null | undefined, nowMs: number): string => {
  if (!targetIso || nowMs <= 0) return '--:--:--';
  const targetMs = new Date(targetIso).getTime();
  if (!Number.isFinite(targetMs)) return '--:--:--';
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
};

const computeLiveTiming = (paper: StudentEssayPaper, nowMs: number): PaperTiming => {
  if (nowMs <= 0) return paper.timing;

  if (paper.mode === 'assignment') {
    const dueMs = paper.due_at ? new Date(paper.due_at).getTime() : null;
    const isExpired = dueMs !== null && Number.isFinite(dueMs) && nowMs > dueMs;
    return {
      status: isExpired ? 'closed' : 'open',
      serverNow: new Date(nowMs).toISOString(),
      examStartAt: null,
      examEndAt: null,
      uploadEndAt: paper.due_at,
      canViewPaper: true,
      canUpload: !isExpired,
    };
  }

  const startMs = paper.start_at ? new Date(paper.start_at).getTime() : nowMs;
  const durationMinutes = Math.max(1, Number(paper.duration_minutes || 60));
  const graceMinutes = Math.max(0, Number(paper.upload_grace_minutes ?? 15));
  const examEndMs = startMs + durationMinutes * 60_000;
  const uploadEndMs = examEndMs + graceMinutes * 60_000;

  if (nowMs < startMs) {
    return {
      status: 'upcoming',
      serverNow: new Date(nowMs).toISOString(),
      examStartAt: new Date(startMs).toISOString(),
      examEndAt: new Date(examEndMs).toISOString(),
      uploadEndAt: new Date(uploadEndMs).toISOString(),
      canViewPaper: false,
      canUpload: false,
    };
  }

  if (nowMs < examEndMs) {
    return {
      status: 'active',
      serverNow: new Date(nowMs).toISOString(),
      examStartAt: new Date(startMs).toISOString(),
      examEndAt: new Date(examEndMs).toISOString(),
      uploadEndAt: new Date(uploadEndMs).toISOString(),
      canViewPaper: true,
      canUpload: true,
    };
  }

  if (nowMs <= uploadEndMs) {
    return {
      status: 'upload_window',
      serverNow: new Date(nowMs).toISOString(),
      examStartAt: new Date(startMs).toISOString(),
      examEndAt: new Date(examEndMs).toISOString(),
      uploadEndAt: new Date(uploadEndMs).toISOString(),
      canViewPaper: false,
      canUpload: true,
    };
  }

  return {
    status: 'closed',
    serverNow: new Date(nowMs).toISOString(),
    examStartAt: new Date(startMs).toISOString(),
    examEndAt: new Date(examEndMs).toISOString(),
    uploadEndAt: new Date(uploadEndMs).toISOString(),
    canViewPaper: false,
    canUpload: false,
  };
};

export default function StudentEssayPapers({
  courseId,
  courseTitle,
  student,
  deviceId,
}: StudentEssayPapersProps) {
  const [papers, setPapers] = useState<StudentEssayPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'exam' | 'assignment'>('all');

  // Server-synced clock
  const serverOffsetRef = useRef<number>(0);
  const [nowMs, setNowMs] = useState<number>(0);

  // Per-paper Upload States
  const [selectedFiles, setSelectedFiles] = useState<Record<string, File | null>>({});
  const [uploadingPaperId, setUploadingPaperId] = useState<string | null>(null);
  const [uploadStage, setUploadStage] = useState('');
  const [paperErrors, setPaperErrors] = useState<Record<string, string>>({});
  const [paperNotices, setPaperNotices] = useState<Record<string, string>>({});

  // Global notice (e.g., exam auto-closed)
  const [examEndedNotice, setExamEndedNotice] = useState('');

  // Preview Modal
  const [preview, setPreview] = useState<PreviewState | null>(null);

  // Resolved device token (uses prop first, falls back to localStorage)
  const getDeviceToken = useCallback((): string => {
    if (deviceId) return deviceId;
    if (typeof window !== 'undefined') {
      return localStorage.getItem('lms_device_token') || '';
    }
    return '';
  }, [deviceId]);

  const fetchPapers = useCallback(
    async (silent = false) => {
      if (!courseId || !student?.id) return;
      if (!silent) setLoading(true);
      setLoadError('');

      try {
        const dId = getDeviceToken();
        const params = new URLSearchParams({
          courseId,
          viewer: 'student',
          studentId: student.id,
        });
        if (dId) params.set('deviceId', dId);

        const res = await fetch(`/api/essay-papers?${params.toString()}`, {
          cache: 'no-store',
          headers: {
            'x-student-id': student.id,
            ...(dId ? { 'x-device-id': dId } : {}),
          },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'ප්‍රශ්න පත්‍ර ලබාගැනීමට නොහැකි විය.');
        }

        if (data.serverNow) {
          const serverMs = new Date(data.serverNow).getTime();
          if (Number.isFinite(serverMs)) {
            serverOffsetRef.current = serverMs - Date.now();
            setNowMs(serverMs);
          }
        }
        setPapers(data.papers || []);
      } catch (err: unknown) {
        if (!silent) {
          setLoadError(err instanceof Error ? err.message : 'දෝෂයක් මතු විය.');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [courseId, student?.id, getDeviceToken]
  );

  useEffect(() => {
    fetchPapers(false);
  }, [fetchPapers]);

  // 1-second server-synced live clock
  useEffect(() => {
    setNowMs(Date.now() + serverOffsetRef.current);
    const interval = setInterval(() => {
      setNowMs(Date.now() + serverOffsetRef.current);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Re-sync with server every 60 seconds
  useEffect(() => {
    const syncTimer = setInterval(() => {
      fetchPapers(true);
    }, 60_000);
    return () => clearInterval(syncTimer);
  }, [fetchPapers]);

  // Compute live timings for all papers
  const papersWithTiming = useMemo(() => {
    return papers.map((p) => ({
      paper: p,
      timing: computeLiveTiming(p, nowMs),
    }));
  }, [papers, nowMs]);

  // Auto-close Exam PDF preview modal the exact moment exam time expires
  useEffect(() => {
    if (!preview || preview.kind !== 'paper' || preview.mode !== 'exam') return;
    const match = papersWithTiming.find((item) => item.paper.id === preview.paperId);
    if (!match || !match.timing.canViewPaper) {
      setPreview(null);
      setExamEndedNotice(
        match?.timing.status === 'upload_window'
          ? `⏱️ "${match.paper.title}" විභාග කාලය අවසන් විය! ප්‍රශ්න පත්‍රය ස්වයංක්‍රීයව වසා ඇත. දැන් පිළිතුරු පත්‍රය Upload කිරීමට ඇති කාලය තුළ Upload කරන්න.`
          : `⛔ "${match?.paper.title || 'විභාගය'}" අවසන් වී ඇත.`
      );
      fetchPapers(true);
    }
  }, [preview, papersWithTiming, fetchPapers]);

  // Block Print / Save shortcuts while an Exam paper is open
  useEffect(() => {
    if (!preview || preview.kind !== 'paper' || preview.mode !== 'exam') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === 'p' || key === 's')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [preview]);

  const buildFileUrl = (paperId: string, purpose: 'paper' | 'my_answer', download = false) => {
    const dId = getDeviceToken();
    const params = new URLSearchParams({
      viewer: 'student',
      paperId,
      purpose,
      studentId: student.id,
      t: String(Date.now()),
    });
    if (dId) params.set('deviceId', dId);
    if (download) params.set('download', '1');
    return `/api/essay-papers/file?${params.toString()}`;
  };

  const handleOpenPaperPreview = (paper: StudentEssayPaper, timing: PaperTiming) => {
    if (!timing.canViewPaper) return;
    setExamEndedNotice('');
    const rawUrl = buildFileUrl(paper.id, 'paper', false);
    const isExam = paper.mode === 'exam';
    setPreview({
      kind: 'paper',
      paperId: paper.id,
      mode: paper.mode,
      title: paper.title,
      subtitle: isExam
        ? 'Protected Exam Preview — Download Disable කර ඇත'
        : paper.file_name || 'paper.pdf',
      url: isExam ? `${rawUrl}#toolbar=0&navpanes=0&scrollbar=1` : rawUrl,
      downloadUrl: isExam ? undefined : buildFileUrl(paper.id, 'paper', true),
      isImage: false,
      enableWatermark: isExam ? paper.enable_watermark !== false : false,
    });
  };

  const handleOpenMyAnswerPreview = (paper: StudentEssayPaper) => {
    if (!paper.submission) return;
    const rawUrl = buildFileUrl(paper.id, 'my_answer', false);
    setPreview({
      kind: 'my_answer',
      paperId: paper.id,
      mode: paper.mode,
      title: `මගේ පිළිතුරු පත්‍රය — ${paper.title}`,
      subtitle: paper.submission.answer_file_name || 'answer-sheet',
      url: rawUrl,
      downloadUrl: buildFileUrl(paper.id, 'my_answer', true),
      isImage: isImageName(paper.submission.answer_file_name),
      enableWatermark: false,
    });
  };

  const handleAnswerFilePick = (paperId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setPaperErrors((prev) => ({ ...prev, [paperId]: '' }));
    setPaperNotices((prev) => ({ ...prev, [paperId]: '' }));
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFiles((prev) => ({ ...prev, [paperId]: null }));
      return;
    }
    if (!isAllowedAnswerFile(file)) {
      setPaperErrors((prev) => ({
        ...prev,
        [paperId]: 'PDF, JPG, PNG හෝ WEBP ගොනුවක් පමණක් තෝරන්න.',
      }));
      e.target.value = '';
      return;
    }
    if (file.size > MAX_ANSWER_FILE_BYTES) {
      setPaperErrors((prev) => ({
        ...prev,
        [paperId]: 'පිළිතුරු ගොනුව 25 MB ට වඩා කුඩා විය යුතුයි.',
      }));
      e.target.value = '';
      return;
    }
    setSelectedFiles((prev) => ({ ...prev, [paperId]: file }));
  };

  const handleUploadAnswer = async (paper: StudentEssayPaper, timing: PaperTiming) => {
    const file = selectedFiles[paper.id];
    if (!file) {
      setPaperErrors((prev) => ({
        ...prev,
        [paper.id]: 'කරුණාකර මුලින්ම පිළිතුරු ගොනුව (PDF / Photo) තෝරන්න.',
      }));
      return;
    }
    if (!timing.canUpload) {
      setPaperErrors((prev) => ({
        ...prev,
        [paper.id]: 'Upload කිරීමේ කාල සීමාව අවසන් වී ඇත.',
      }));
      return;
    }

    const dId = getDeviceToken();
    const contentType = getFallbackMime(file);

    setUploadingPaperId(paper.id);
    setPaperErrors((prev) => ({ ...prev, [paper.id]: '' }));
    setPaperNotices((prev) => ({ ...prev, [paper.id]: '' }));

    try {
      // 1. Get Signed Upload URL (server strictly checks deadline & enrollment)
      setUploadStage('සත්‍යාපනය කරමින්...');
      const urlRes = await fetch('/api/essay-papers/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'answer',
          paperId: paper.id,
          studentId: student.id,
          deviceId: dId || null,
          fileName: file.name,
          contentType,
          fileSize: file.size,
        }),
      });
      const urlData = await urlRes.json();
      if (!urlRes.ok) {
        throw new Error(urlData.error || 'Upload URL ලබාගත නොහැකි විය.');
      }

      // 2. Upload file directly to private Supabase bucket
      setUploadStage('පිළිතුරු පත්‍රය Upload වෙමින්...');
      const { error: uploadErr } = await supabase.storage
        .from(PAPER_BUCKET)
        .uploadToSignedUrl(urlData.path, urlData.token, file, {
          contentType,
        });

      if (uploadErr) {
        throw new Error(`Upload දෝෂය: ${uploadErr.message}`);
      }

      // 3. Confirm submission in database (server re-checks deadline)
      setUploadStage('Submission සුරකිමින්...');
      const saveRes = await fetch('/api/essay-papers/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paperId: paper.id,
          studentId: student.id,
          deviceId: dId || null,
          filePath: urlData.path,
          fileName: file.name,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        throw new Error(saveData.error || 'පිළිතුරු පත්‍රය සුරැකීමට නොහැකි විය.');
      }

      // Update local state immediately
      setPapers((prev) =>
        prev.map((p) =>
          p.id === paper.id ? { ...p, submission: saveData.submission } : p
        )
      );
      setSelectedFiles((prev) => ({ ...prev, [paper.id]: null }));
      setPaperNotices((prev) => ({
        ...prev,
        [paper.id]: 'ඔබගේ පිළිතුරු පත්‍රය සාර්ථකව Submit විය! ගුරුතුමා පරීක්ෂා කර ලකුණු යොදනු ඇත.',
      }));
      const inputEl = document.getElementById(`answer-input-${paper.id}`) as HTMLInputElement | null;
      if (inputEl) inputEl.value = '';
    } catch (err: unknown) {
      setPaperErrors((prev) => ({
        ...prev,
        [paper.id]: err instanceof Error ? err.message : 'Upload කිරීම අසාර්ථක විය.',
      }));
    } finally {
      setUploadingPaperId(null);
      setUploadStage('');
    }
  };

  const filteredItems = useMemo(() => {
    if (filterMode === 'all') return papersWithTiming;
    return papersWithTiming.filter((item) => item.paper.mode === filterMode);
  }, [papersWithTiming, filterMode]);

  const activeExamBannerItem = useMemo(
    () =>
      papersWithTiming.find(
        (item) =>
          item.paper.mode === 'exam' &&
          (item.timing.status === 'active' ||
            item.timing.status === 'upload_window' ||
            item.timing.status === 'upcoming')
      ) || null,
    [papersWithTiming]
  );

  const activePreviewTiming = useMemo(() => {
    if (!preview || preview.kind !== 'paper') return null;
    return papersWithTiming.find((i) => i.paper.id === preview.paperId)?.timing || null;
  }, [preview, papersWithTiming]);

  return (
    <div className="bg-[#0c1322] border border-slate-800/80 p-5 md:p-6 rounded-3xl space-y-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white">
              Structured Essay, Essay Exams & Assignments ({papers.length})
            </h3>
            <p className="text-[11px] text-slate-400">
              Timed Exams, Assignments, පිළිතුරු පත්‍ර Upload කිරීම සහ ලකුණු බැලීම
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#070b14] border border-slate-800 rounded-xl p-0.5">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'exam', label: 'Exams' },
                { id: 'assignment', label: 'Assignments' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterMode(f.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  filterMode === f.id
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchPapers(false)}
            disabled={loading}
            title="Refresh"
            className="p-2 rounded-xl bg-[#070b14] border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Exam Auto-Ended Notice */}
      {examEndedNotice && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Timer className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
            <span className="leading-relaxed">{examEndedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setExamEndedNotice('')}
            className="cursor-pointer flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Highlighted Exam Notice Banner */}
      {activeExamBannerItem && activeExamBannerItem.timing.status !== 'closed' && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            activeExamBannerItem.timing.status === 'active'
              ? 'bg-emerald-950/30 border-emerald-500/40'
              : activeExamBannerItem.timing.status === 'upload_window'
              ? 'bg-blue-950/30 border-blue-500/40'
              : 'bg-amber-950/30 border-amber-500/30'
          }`}
        >
          <div className="space-y-1">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider ${
                activeExamBannerItem.timing.status === 'active'
                  ? 'text-emerald-400'
                  : activeExamBannerItem.timing.status === 'upload_window'
                  ? 'text-blue-400'
                  : 'text-amber-400'
              }`}
            >
              {activeExamBannerItem.timing.status === 'active'
                ? '🟢 විභාගය දැන් සජීවීව පැවැත්වේ!'
                : activeExamBannerItem.timing.status === 'upload_window'
                ? '📤 පිළිතුරු Upload කිරීමේ අවසන් කාලය!'
                : '📢 ඉදිරි විභාග නිවේදනය'}
            </span>
            <h4 className="text-xs sm:text-sm font-bold text-white">
              {activeExamBannerItem.paper.title}
            </h4>
          </div>

          <div className="px-4 py-2 rounded-xl bg-[#070b14] border border-slate-700/80 font-mono text-xs sm:text-sm font-black flex items-center gap-2 w-fit">
            <Clock
              className={`w-4 h-4 ${
                activeExamBannerItem.timing.status === 'active'
                  ? 'text-emerald-400 animate-pulse'
                  : activeExamBannerItem.timing.status === 'upload_window'
                  ? 'text-blue-400 animate-pulse'
                  : 'text-amber-400'
              }`}
            />
            <span className="text-white">
              {activeExamBannerItem.timing.status === 'upcoming' &&
                `ආරම්භයට: ${formatCountdown(activeExamBannerItem.timing.examStartAt, nowMs)}`}
              {activeExamBannerItem.timing.status === 'active' &&
                `ඉතිරි කාලය: ${formatCountdown(activeExamBannerItem.timing.examEndAt, nowMs)}`}
              {activeExamBannerItem.timing.status === 'upload_window' &&
                `Upload අවසන් වීමට: ${formatCountdown(activeExamBannerItem.timing.uploadEndAt, nowMs)}`}
            </span>
          </div>
        </div>
      )}

      {/* Load Error */}
      {loadError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Papers List */}
      {loading ? (
        <div className="py-10 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> ප්‍රශ්න පත්‍ර ලෝඩ් වෙමින් පවතී...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-10 text-center text-slate-500 text-xs bg-[#070b14] border border-dashed border-slate-800 rounded-2xl">
          දැනට මෙම පන්තිය සඳහා Structured Essay / Essay ප්‍රශ්න පත්‍ර හෝ Assignments දමා නැත.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map(({ paper, timing }) => {
            const sub = paper.submission;
            const isGraded = sub?.status === 'Graded';
            const canUploadNow = timing.canUpload && !isGraded;
            const isUploading = uploadingPaperId === paper.id;
            const pickedFile = selectedFiles[paper.id] || null;
            const errMsg = paperErrors[paper.id];
            const okMsg = paperNotices[paper.id];

            const badge = (() => {
              if (paper.mode === 'assignment') {
                return timing.status === 'closed'
                  ? { label: 'Deadline Closed', cls: 'bg-red-500/10 text-red-400 border-red-500/20' }
                  : { label: 'Open Assignment', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
              }
              switch (timing.status) {
                case 'upcoming':
                  return { label: 'Upcoming Exam', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
                case 'active':
                  return { label: 'Exam Live', cls: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse' };
                case 'upload_window':
                  return { label: 'Upload Window', cls: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
                default:
                  return { label: 'Closed', cls: 'bg-slate-700/40 text-slate-300 border-slate-600/40' };
              }
            })();

            const percentage =
              isGraded && sub?.marks !== null && paper.total_marks > 0
                ? Math.round((Number(sub.marks) / Number(paper.total_marks)) * 100)
                : null;

            return (
              <div
                key={paper.id}
                className="bg-[#131c31] border border-slate-700/60 rounded-2xl p-5 space-y-4 shadow-lg"
              >
                {/* Top Info Row */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                          paper.mode === 'exam'
                            ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                        }`}
                      >
                        {paper.mode === 'exam' ? 'Timed Exam' : 'Assignment'}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-[#070b14] px-2 py-0.5 rounded-lg border border-slate-800">
                        {paper.paper_category} • {paper.total_marks} Marks
                      </span>
                    </div>

                    <h4 className="font-bold text-sm sm:text-base text-white break-words">
                      {paper.title}
                    </h4>

                    {paper.description && (
                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                        {paper.description}
                      </p>
                    )}
                  </div>

                  {/* Live Countdown Chip */}
                  {paper.mode === 'assignment' && timing.status === 'open' && (
                    <div className="bg-[#070b14] border border-emerald-500/30 px-3.5 py-2 rounded-xl text-right flex-shrink-0">
                      <span className="text-[10px] text-emerald-400 font-bold block uppercase">
                        Deadline ඉතිරි කාලය
                      </span>
                      <span className="font-mono font-black text-xs text-white">
                        {formatCountdown(paper.due_at, nowMs)}
                      </span>
                    </div>
                  )}

                  {paper.mode === 'exam' && timing.status === 'upcoming' && (
                    <div className="bg-[#070b14] border border-amber-500/30 px-3.5 py-2 rounded-xl text-right flex-shrink-0">
                      <span className="text-[10px] text-amber-400 font-bold block uppercase">
                        ආරම්භ වීමට
                      </span>
                      <span className="font-mono font-black text-sm text-amber-300">
                        {formatCountdown(timing.examStartAt, nowMs)}
                      </span>
                    </div>
                  )}

                  {paper.mode === 'exam' && timing.status === 'active' && (
                    <div className="bg-[#070b14] border border-emerald-500/40 px-3.5 py-2 rounded-xl text-right flex-shrink-0">
                      <span className="text-[10px] text-emerald-400 font-bold block uppercase">
                        ප්‍රශ්න පත්‍රය ඉතිරි කාලය
                      </span>
                      <span className="font-mono font-black text-sm text-emerald-300 animate-pulse">
                        {formatCountdown(timing.examEndAt, nowMs)}
                      </span>
                    </div>
                  )}

                  {paper.mode === 'exam' && timing.status === 'upload_window' && (
                    <div className="bg-[#070b14] border border-blue-500/40 px-3.5 py-2 rounded-xl text-right flex-shrink-0">
                      <span className="text-[10px] text-blue-400 font-bold block uppercase">
                        Upload කාලය අවසන් වීමට
                      </span>
                      <span className="font-mono font-black text-sm text-blue-300 animate-pulse">
                        {formatCountdown(timing.uploadEndAt, nowMs)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Schedule Metadata */}
                <div className="bg-[#070b14] border border-slate-800/80 rounded-xl p-3 text-[11px] text-slate-300 flex flex-wrap gap-x-5 gap-y-1.5">
                  {paper.mode === 'assignment' ? (
                    <>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        Deadline: <strong className="text-white">{formatDateTime(paper.due_at)}</strong>
                      </span>
                      <span className="text-slate-400">
                        * නියමිත වේලාවට පසු පිළිතුරු භාරගනු නොලැබේ.
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        🟢 ආරම්භය: <strong className="text-white">{formatDateTime(paper.start_at)}</strong>
                      </span>
                      <span>
                        ⏱️ කාලය: <strong className="text-white">විනාඩි {paper.duration_minutes}</strong>
                      </span>
                      <span>
                        🔴 අවසානය: <strong className="text-amber-300">{formatDateTime(timing.examEndAt)}</strong>
                      </span>
                      <span>
                        📤 Upload අවසානය:{' '}
                        <strong className="text-blue-300">{formatDateTime(timing.uploadEndAt)}</strong>{' '}
                        <span className="text-slate-500">(+{paper.upload_grace_minutes ?? 15} mins)</span>
                      </span>
                    </>
                  )}
                </div>

                {/* Question Paper Access Block */}
                {paper.mode === 'assignment' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenPaperPreview(paper, timing)}
                      className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-blue-600/20"
                    >
                      <Eye className="w-4 h-4" /> View Question Paper
                    </button>
                    <a
                      href={buildFileUrl(paper.id, 'paper', true)}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
                    >
                      <Download className="w-4 h-4" /> Download PDF
                    </a>
                  </div>
                )}

                {paper.mode === 'exam' && timing.status === 'upcoming' && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2.5">
                    <Lock className="w-4 h-4 flex-shrink-0 text-amber-400" />
                    <span>
                      විභාගය ආරම්භ වන වේලාව (<strong>{formatDateTime(paper.start_at)}</strong>) වන තෙක් ප්‍රශ්න පත්‍රය සඟවා ඇත. නියමිත වේලාවට මෙතැනින්ම open කරගත හැක.
                    </span>
                  </div>
                )}

                {paper.mode === 'exam' && timing.status === 'active' && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenPaperPreview(paper, timing)}
                      className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/25"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Open Exam Paper (Preview Only)</span>
                    </button>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                      Download කළ නොහැක • කාලය අවසන් වූ විට ස්වයංක්‍රීයව වැසේ
                    </span>
                  </div>
                )}

                {paper.mode === 'exam' && timing.status === 'upload_window' && (
                  <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-200 text-xs flex items-center gap-2.5">
                    <Timer className="w-4 h-4 flex-shrink-0 text-blue-400 animate-pulse" />
                    <span>
                      විභාග කාලය අවසන් වී ඇති නිසා ප්‍රශ්න පත්‍රය සඟවා ඇත. කරුණාකර{' '}
                      <strong className="font-mono text-white">
                        {formatCountdown(timing.uploadEndAt, nowMs)}
                      </strong>{' '}
                      ඇතුළත ඔබගේ පිළිතුරු පත්‍රය Upload කරන්න!
                    </span>
                  </div>
                )}

                {paper.mode === 'exam' && timing.status === 'closed' && (
                  <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-400 text-xs flex items-center gap-2">
                    <Lock className="w-4 h-4 flex-shrink-0" />
                    <span>මෙම විභාගය සහ පිළිතුරු Upload කිරීමේ කාලය අවසන් වී ඇත.</span>
                  </div>
                )}

                {/* Graded Result Card */}
                {isGraded && sub && (
                  <div className="bg-gradient-to-r from-emerald-950/50 to-teal-950/30 border border-emerald-500/30 rounded-2xl p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                        <Award className="w-5 h-5" />
                        <span>ලකුණු ලබා දී ඇත (Graded)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-base text-white bg-emerald-600/30 border border-emerald-500/40 px-3 py-1 rounded-xl">
                          {sub.marks} / {paper.total_marks}
                        </span>
                        {percentage !== null && (
                          <span className="font-mono font-bold text-xs text-emerald-300">
                            ({percentage}%)
                          </span>
                        )}
                      </div>
                    </div>

                    {sub.remarks && (
                      <div className="bg-[#070b14]/80 border border-emerald-500/20 rounded-xl p-3 text-xs text-slate-200 flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-emerald-400 block uppercase mb-0.5">
                            Teacher Remark
                          </span>
                          <p className="leading-relaxed">{sub.remarks}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Existing Submission Info */}
                {sub && (
                  <div className="bg-[#070b14] border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-xs font-bold text-emerald-300 block">
                          {isGraded ? 'පිළිතුරු පත්‍රය Submit කර ලකුණු කර ඇත' : 'පිළිතුරු පත්‍රය සාර්ථකව Submit කර ඇත'}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 block truncate">
                          📎 {sub.answer_file_name || 'answer-sheet'} • {formatDateTime(sub.submitted_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenMyAnswerPreview(paper)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <a
                        href={buildFileUrl(paper.id, 'my_answer', true)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1.5 transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  </div>
                )}

                {/* Upload Answer Sheet Section */}
                {canUploadNow && (
                  <div className="pt-1 border-t border-slate-800/80 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-bold text-purple-300">
                        {sub
                          ? 'පිළිතුරු පත්‍රය නැවත Upload කරන්න (Replace before deadline)'
                          : 'ඔබගේ පිළිතුරු පත්‍රය Upload කරන්න (PDF / Photo — Max 25 MB)'}
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <label
                        htmlFor={`answer-input-${paper.id}`}
                        className={`flex-1 flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-dashed text-xs cursor-pointer transition min-w-0 ${
                          pickedFile
                            ? 'border-emerald-500/50 bg-emerald-500/5 text-emerald-300'
                            : 'border-slate-700 bg-[#070b14] text-slate-400 hover:border-purple-500/50'
                        }`}
                      >
                        <Upload className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">
                          {pickedFile
                            ? `${pickedFile.name} (${(pickedFile.size / (1024 * 1024)).toFixed(2)} MB)`
                            : 'PDF, JPG, PNG හෝ WEBP ගොනුව තෝරන්න...'}
                        </span>
                        <input
                          id={`answer-input-${paper.id}`}
                          type="file"
                          accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp"
                          onChange={(e) => handleAnswerFilePick(paper.id, e)}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => handleUploadAnswer(paper, timing)}
                        disabled={isUploading || !pickedFile}
                        className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 shadow-md shadow-purple-600/20"
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>{uploadStage || 'Uploading...'}</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>{sub ? 'Replace Answer' : 'Submit Answer'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Per-paper Feedback */}
                {errMsg && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{errMsg}</span>
                  </div>
                )}
                {okMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{okMsg}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* PREVIEW MODAL (Protected Exam PDF Viewer with Watermark & Auto-Hide) */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-2 sm:p-4"
          onContextMenu={(e) => {
            if (preview.kind === 'paper' && preview.mode === 'exam') {
              e.preventDefault();
            }
          }}
        >
          <div className="bg-[#0c1322] border border-slate-800 rounded-2xl sm:rounded-3xl w-full max-w-5xl h-[94vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-3 bg-[#0c1322]">
              <div className="min-w-0">
                <h4 className="font-bold text-xs sm:text-sm text-white truncate">{preview.title}</h4>
                <span className="text-[10px] sm:text-[11px] text-slate-400 truncate block">
                  {preview.subtitle}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {preview.kind === 'paper' && preview.mode === 'exam' && activePreviewTiming && (
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono font-bold text-xs flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span>{formatCountdown(activePreviewTiming.examEndAt, nowMs)}</span>
                  </div>
                )}

                {preview.downloadUrl && (
                  <a
                    href={preview.downloadUrl}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-400 hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Exam Security Strip */}
            {preview.kind === 'paper' && preview.mode === 'exam' && (
              <div className="px-4 py-1.5 bg-purple-950/50 border-b border-purple-500/20 text-[10px] sm:text-[11px] text-purple-200 flex items-center justify-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                <span>
                  Exam Mode: මෙම ප්‍රශ්න පත්‍රය Preview සඳහා පමණි. කාලය අවසන් වූ වහාම ස්වයංක්‍රීයව වැසෙනු ඇත.
                </span>
              </div>
            )}

            {/* Viewer Body */}
            <div className="relative flex-1 bg-[#070b14] overflow-hidden flex items-center justify-center">
              {preview.isImage ? (
                <img
                  src={preview.url}
                  alt={preview.title}
                  className="max-w-full max-h-full object-contain p-2 select-none"
                  draggable={false}
                />
              ) : (
                <iframe
                  src={preview.url}
                  title={preview.title}
                  className="w-full h-full border-none bg-white"
                  referrerPolicy="no-referrer"
                />
              )}

              {/* Repeating Watermark Overlay for Exam Mode */}
              {preview.enableWatermark && (
                <div className="pointer-events-none select-none absolute inset-0 z-20 overflow-hidden grid grid-cols-2 grid-rows-3 place-items-center opacity-[0.14]">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="rotate-[-28deg] text-center font-mono font-black text-xs sm:text-sm text-slate-900 leading-tight drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]"
                    >
                      <div>{student.name}</div>
                      <div>{student.indexNo} • {student.phone}</div>
                      <div className="text-[10px]">{courseTitle}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
