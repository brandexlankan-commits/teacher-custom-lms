'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import {
  FileText,
  Upload,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Eye,
  Download,
  ArrowLeft,
  RefreshCw,
  Award,
  Users,
  X,
  Search,
  ShieldCheck,
  ExternalLink,
  ClipboardCheck,
  Copy,
  MessageSquare,
  Plus,
} from 'lucide-react';

const PAPER_BUCKET = 'lms-papers';
const MAX_PAPER_FILE_BYTES = 30 * 1024 * 1024; // 30 MB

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

interface EssayPaper {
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
  timing: PaperTiming;
  submission_count: number;
  graded_count: number;
}

interface StudentMini {
  id: string;
  full_name: string;
  index_number: string;
  whatsapp_number: string;
  grade?: string | null;
}

interface EssaySubmission {
  id: string;
  paper_id: string;
  student_id: string;
  answer_file_path: string;
  answer_file_name: string | null;
  submitted_at: string;
  marks: number | null;
  remarks: string | null;
  status: 'Submitted' | 'Graded';
  graded_at: string | null;
  student: StudentMini | null;
}

interface PreviewModalState {
  title: string;
  subtitle?: string;
  url: string;
  downloadUrl: string;
  isImage: boolean;
}

interface TeacherEssayPapersProps {
  courseId: string;
  courseTitle: string;
}

const isImageFile = (fileName?: string | null): boolean =>
  /\.(jpg|jpeg|png|webp)$/i.test(fileName || '');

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

const getStatusBadge = (mode: PaperMode, status: PaperStatus) => {
  if (mode === 'assignment') {
    if (status === 'closed') {
      return {
        label: 'Deadline Closed',
        className: 'bg-red-500/10 text-red-400 border-red-500/20',
      };
    }
    return {
      label: 'Open for Submission',
      className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    };
  }

  switch (status) {
    case 'upcoming':
      return {
        label: 'Scheduled (Hidden)',
        className: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      };
    case 'active':
      return {
        label: 'Exam Live Now',
        className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse',
      };
    case 'upload_window':
      return {
        label: 'Upload Window',
        className: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      };
    default:
      return {
        label: 'Exam Closed',
        className: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
      };
  }
};

export default function TeacherEssayPapers({
  courseId,
  courseTitle,
}: TeacherEssayPapersProps) {
  // Paper List State
  const [papers, setPapers] = useState<EssayPaper[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(true);
  const [modeFilter, setModeFilter] = useState<'all' | 'assignment' | 'exam'>('all');
  const [listError, setListError] = useState('');
  const [listSuccess, setListSuccess] = useState('');

  // Create Form State
  const [showCreateForm, setShowCreateForm] = useState(true);
  const [mode, setMode] = useState<PaperMode>('assignment');
  const [title, setTitle] = useState('');
  const [paperCategory, setPaperCategory] = useState('Structured Essay');
  const [description, setDescription] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [dueAtInput, setDueAtInput] = useState('');
  const [startAtInput, setStartAtInput] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('120');
  const [uploadGraceMinutes, setUploadGraceMinutes] = useState('15');
  const [enableWatermark, setEnableWatermark] = useState(true);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [createProgress, setCreateProgress] = useState('');
  const [createError, setCreateError] = useState('');

  // Submissions / Grading View State
  const [selectedPaper, setSelectedPaper] = useState<EssayPaper | null>(null);
  const [submissions, setSubmissions] = useState<EssaySubmission[]>([]);
  const [notSubmittedStudents, setNotSubmittedStudents] = useState<StudentMini[]>([]);
  const [totalEnrolled, setTotalEnrolled] = useState(0);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [subError, setSubError] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [subFilter, setSubFilter] = useState<'all' | 'pending' | 'graded' | 'missing'>('all');
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { marks: string; remarks: string }>>({});
  const [savingSubId, setSavingSubId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  // Preview Modal
  const [preview, setPreview] = useState<PreviewModalState | null>(null);

  // Fetch all papers for this course
  const fetchPapers = useCallback(async () => {
    if (!courseId) return;
    setLoadingPapers(true);
    setListError('');
    try {
      const res = await fetch(
        `/api/essay-papers?courseId=${encodeURIComponent(courseId)}&viewer=teacher`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ප්‍රශ්න පත්‍ර ලබාගැනීමට නොහැකි විය.');
      setPapers(data.papers || []);
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : 'දෝෂයක් මතු විය.');
    } finally {
      setLoadingPapers(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchPapers();
    setSelectedPaper(null);
  }, [fetchPapers]);

  // Fetch submissions for selected paper
  const fetchSubmissions = useCallback(async (paperId: string) => {
    setLoadingSubs(true);
    setSubError('');
    try {
      const res = await fetch(
        `/api/essay-papers/submissions?paperId=${encodeURIComponent(paperId)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'පිළිතුරු පත්‍ර ලබාගැනීමට නොහැකි විය.');

      const loadedSubs: EssaySubmission[] = data.submissions || [];
      setSubmissions(loadedSubs);
      setNotSubmittedStudents(data.notSubmittedStudents || []);
      setTotalEnrolled(data.totalEnrolled || 0);
      if (data.paper) {
        setSelectedPaper((prev) =>
          prev && prev.id === data.paper.id
            ? {
                ...prev,
                ...data.paper,
                submission_count: loadedSubs.length,
                graded_count: loadedSubs.filter((s) => s.status === 'Graded').length,
              }
            : data.paper
        );
      }

      const drafts: Record<string, { marks: string; remarks: string }> = {};
      loadedSubs.forEach((s) => {
        drafts[s.id] = {
          marks: s.marks !== null && s.marks !== undefined ? String(s.marks) : '',
          remarks: s.remarks || '',
        };
      });
      setGradeDrafts(drafts);
    } catch (err: unknown) {
      setSubError(err instanceof Error ? err.message : 'දෝෂයක් මතු විය.');
    } finally {
      setLoadingSubs(false);
    }
  }, []);

  const handleOpenSubmissions = (paper: EssayPaper) => {
    setSelectedPaper(paper);
    setSubFilter('all');
    setSubSearch('');
    setSavedNoticeId(null);
    fetchSubmissions(paper.id);
  };

  // Live preview of Exam end time & upload close time
  const examSchedulePreview = useMemo(() => {
    if (mode !== 'exam' || !startAtInput) return null;
    const startDate = new Date(startAtInput);
    if (Number.isNaN(startDate.getTime())) return null;
    const dur = Math.max(1, Number(durationMinutes) || 0);
    const grace = Math.max(0, Number(uploadGraceMinutes) || 0);
    const endMs = startDate.getTime() + dur * 60_000;
    const uploadEndMs = endMs + grace * 60_000;
    return {
      startText: formatDateTime(startDate.toISOString()),
      endText: formatDateTime(new Date(endMs).toISOString()),
      uploadEndText: formatDateTime(new Date(uploadEndMs).toISOString()),
    };
  }, [mode, startAtInput, durationMinutes, uploadGraceMinutes]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCreateError('');
    const file = e.target.files?.[0] || null;
    if (!file) {
      setPdfFile(null);
      return;
    }
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setCreateError('කරුණාකර PDF ගොනුවක් පමණක් තෝරන්න.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_PAPER_FILE_BYTES) {
      setCreateError('PDF ගොනුව 30 MB ට වඩා කුඩා විය යුතුයි.');
      e.target.value = '';
      return;
    }
    setPdfFile(file);
  };

  // Create Paper / Assignment handler
  const handleCreatePaper = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setListSuccess('');

    if (!title.trim()) {
      setCreateError('කරුණාකර ප්‍රශ්න පත්‍රයේ මාතෘකාව ඇතුළත් කරන්න.');
      return;
    }
    if (!pdfFile) {
      setCreateError('කරුණාකර ප්‍රශ්න පත්‍ර PDF ගොනුව තෝරන්න.');
      return;
    }

    let dueAtIso: string | null = null;
    let startAtIso: string | null = null;
    let durVal: number | null = null;

    if (mode === 'assignment') {
      if (!dueAtInput) {
        setCreateError('කරුණාකර Assignment Deadline වේලාව තෝරන්න.');
        return;
      }
      const d = new Date(dueAtInput);
      if (Number.isNaN(d.getTime())) {
        setCreateError('වලංගු Deadline වේලාවක් තෝරන්න.');
        return;
      }
      dueAtIso = d.toISOString();
    } else {
      if (!startAtInput) {
        setCreateError('කරුණාකර විභාගය ආරම්භ වන දිනය සහ වේලාව තෝරන්න.');
        return;
      }
      const s = new Date(startAtInput);
      if (Number.isNaN(s.getTime())) {
        setCreateError('වලංගු Start Time එකක් තෝරන්න.');
        return;
      }
      durVal = Math.round(Number(durationMinutes));
      if (!Number.isFinite(durVal) || durVal < 1 || durVal > 720) {
        setCreateError('විභාග කාලය විනාඩි 1ත් 720ත් අතර විය යුතුයි.');
        return;
      }
      startAtIso = s.toISOString();
    }

    const totalMarksVal = Number(totalMarks);
    if (!Number.isFinite(totalMarksVal) || totalMarksVal <= 0) {
      setCreateError('වලංගු මුළු ලකුණු ප්‍රමාණයක් ඇතුළත් කරන්න.');
      return;
    }

    const graceVal = Math.min(120, Math.max(1, Number(uploadGraceMinutes) || 15));

    setIsCreating(true);
    try {
      // 1. Get Signed Upload URL
      setCreateProgress('Upload URL සකසමින්...');
      const urlRes = await fetch('/api/essay-papers/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'paper',
          courseId,
          fileName: pdfFile.name,
          contentType: pdfFile.type || 'application/pdf',
          fileSize: pdfFile.size,
        }),
      });
      const urlData = await urlRes.json();
      if (!urlRes.ok) {
        throw new Error(urlData.error || 'Upload URL සෑදීමට නොහැකි විය.');
      }

      // 2. Upload PDF directly to private Supabase Storage bucket
      setCreateProgress('PDF ගොනුව Upload වෙමින්...');
      const { error: uploadErr } = await supabase.storage
        .from(PAPER_BUCKET)
        .uploadToSignedUrl(urlData.path, urlData.token, pdfFile, {
          contentType: pdfFile.type || 'application/pdf',
        });

      if (uploadErr) {
        throw new Error(`PDF Upload දෝෂය: ${uploadErr.message}`);
      }

      // 3. Save metadata in Database
      setCreateProgress('ප්‍රශ්න පත්‍රය සුරකිමින්...');
      const saveRes = await fetch('/api/essay-papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          title: title.trim(),
          description: description.trim() || null,
          paperCategory,
          mode,
          filePath: urlData.path,
          fileName: pdfFile.name,
          totalMarks: totalMarksVal,
          dueAt: dueAtIso,
          startAt: startAtIso,
          durationMinutes: durVal,
          uploadGraceMinutes: graceVal,
          enableWatermark,
        }),
      });
      const saveData = await saveRes.json();
      if (!saveRes.ok) {
        throw new Error(saveData.error || 'ප්‍රශ්න පත්‍රය සුරැකීමට නොහැකි විය.');
      }

      // Reset form & refresh list
      setTitle('');
      setDescription('');
      setPdfFile(null);
      setDueAtInput('');
      setStartAtInput('');
      setTotalMarks('100');
      const fileInput = document.getElementById('teacher-essay-pdf-input') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';

      setListSuccess(
        mode === 'assignment'
          ? 'Assignment එක සාර්ථකව ප්‍රකාශයට පත් කෙරිණි!'
          : 'Timed Exam එක සාර්ථකව Schedule කරන ලදී!'
      );
      await fetchPapers();
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'ප්‍රශ්න පත්‍රය Upload කිරීමට නොහැකි විය.');
    } finally {
      setIsCreating(false);
      setCreateProgress('');
    }
  };

  // Delete Paper
  const handleDeletePaper = async (paper: EssayPaper) => {
    const ok = confirm(
      `"${paper.title}" සහ ඊට අදාළ සිසුන්ගේ සියලු පිළිතුරු පත්‍ර මකා දැමීමට අවශ්‍යද?`
    );
    if (!ok) return;

    try {
      const res = await fetch(
        `/api/essay-papers?paperId=${encodeURIComponent(paper.id)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'මකා දැමීමට නොහැකි විය.');

      setListSuccess(`"${paper.title}" සාර්ථකව ඉවත් කරන ලදී.`);
      if (selectedPaper?.id === paper.id) {
        setSelectedPaper(null);
      }
      await fetchPapers();
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : 'මකා දැමීමේ දෝෂයක්.');
    }
  };

  // Grade Submission
  const handleSaveGrade = async (sub: EssaySubmission) => {
    if (!selectedPaper) return;
    const draft = gradeDrafts[sub.id];
    if (!draft || draft.marks.trim() === '') {
      setSubError('කරුණාකර ලකුණු ප්‍රමාණය ඇතුළත් කරන්න.');
      return;
    }

    const numericMarks = Number(draft.marks);
    if (!Number.isFinite(numericMarks) || numericMarks < 0 || numericMarks > selectedPaper.total_marks) {
      setSubError(`ලකුණු 0ත් ${selectedPaper.total_marks}ත් අතර අගයක් විය යුතුයි.`);
      return;
    }

    setSavingSubId(sub.id);
    setSubError('');
    try {
      const res = await fetch('/api/essay-papers/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: sub.id,
          marks: numericMarks,
          remarks: draft.remarks,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ලකුණු සුරැකීමට නොහැකි විය.');

      setSubmissions((prev) =>
        prev.map((item) =>
          item.id === sub.id
            ? {
                ...item,
                marks: data.submission.marks,
                remarks: data.submission.remarks,
                status: 'Graded',
                graded_at: data.submission.graded_at,
              }
            : item
        )
      );
      setSavedNoticeId(sub.id);
      setTimeout(() => {
        setSavedNoticeId((curr) => (curr === sub.id ? null : curr));
      }, 2500);
      await fetchPapers();
    } catch (err: unknown) {
      setSubError(err instanceof Error ? err.message : 'ලකුණු සුරැකීමේ දෝෂයක්.');
    } finally {
      setSavingSubId(null);
    }
  };

  // Copy WhatsApp Result Message
  const handleCopyResultMessage = (sub: EssaySubmission) => {
    if (!selectedPaper) return;
    const stuName = sub.student?.full_name || 'Student';
    const stuIdx = sub.student?.index_number || '';
    const msg =
      `📊 *${courseTitle} — ප්‍රතිඵල දැනුම්දීම*\n\n` +
      `👤 ශිෂ්‍යයා: ${stuName}${stuIdx ? ` (${stuIdx})` : ''}\n` +
      `📝 ප්‍රශ්න පත්‍රය: ${selectedPaper.title}\n` +
      `🏆 ලකුණු: *${sub.marks ?? '—'} / ${selectedPaper.total_marks}*\n` +
      (sub.remarks ? `💬 ගුරුතුමාගේ ප්‍රතිචාරය: ${sub.remarks}\n` : '') +
      `\nදිගටම උත්සාහ කරන්න!`;

    navigator.clipboard.writeText(msg);
    setSavedNoticeId(`copy-${sub.id}`);
    setTimeout(() => {
      setSavedNoticeId((curr) => (curr === `copy-${sub.id}` ? null : curr));
    }, 2000);
  };

  const openPaperPreview = (paper: EssayPaper) => {
    const base = `/api/essay-papers/file?viewer=teacher&paperId=${encodeURIComponent(paper.id)}`;
    setPreview({
      title: paper.title,
      subtitle: paper.file_name || 'paper.pdf',
      url: base,
      downloadUrl: `${base}&download=1`,
      isImage: false,
    });
  };

  const openAnswerPreview = (sub: EssaySubmission) => {
    const base = `/api/essay-papers/file?viewer=teacher&submissionId=${encodeURIComponent(sub.id)}`;
    setPreview({
      title: `${sub.student?.full_name || 'Student'} (${sub.student?.index_number || '—'})`,
      subtitle: sub.answer_file_name || 'answer-sheet.pdf',
      url: base,
      downloadUrl: `${base}&download=1`,
      isImage: isImageFile(sub.answer_file_name),
    });
  };

  const filteredPapers = useMemo(() => {
    if (modeFilter === 'all') return papers;
    return papers.filter((p) => p.mode === modeFilter);
  }, [papers, modeFilter]);

  const filteredSubmissions = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return submissions.filter((sub) => {
      if (subFilter === 'pending' && sub.status !== 'Submitted') return false;
      if (subFilter === 'graded' && sub.status !== 'Graded') return false;
      if (!q) return true;
      const name = (sub.student?.full_name || '').toLowerCase();
      const idx = (sub.student?.index_number || '').toLowerCase();
      const phone = (sub.student?.whatsapp_number || '').toLowerCase();
      return name.includes(q) || idx.includes(q) || phone.includes(q);
    });
  }, [submissions, subSearch, subFilter]);

  const filteredMissing = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    if (!q) return notSubmittedStudents;
    return notSubmittedStudents.filter(
      (s) =>
        s.full_name.toLowerCase().includes(q) ||
        s.index_number.toLowerCase().includes(q) ||
        s.whatsapp_number.toLowerCase().includes(q)
    );
  }, [notSubmittedStudents, subSearch]);

  const gradedCount = submissions.filter((s) => s.status === 'Graded').length;
  const pendingCount = submissions.filter((s) => s.status === 'Submitted').length;

  // ===================== VIEW B: SUBMISSIONS & GRADING =====================
  if (selectedPaper) {
    const badge = getStatusBadge(selectedPaper.mode, selectedPaper.timing.status);

    return (
      <div className="space-y-6">
        {/* Top Bar */}
        <div className="bg-[#0c1322] border border-slate-800/80 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <button
                onClick={() => setSelectedPaper(null)}
                className="text-xs text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Essay Papers & Assignments
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-black text-white">{selectedPaper.title}</h3>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${badge.className}`}
                >
                  {badge.label}
                </span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                  {selectedPaper.paper_category} • {selectedPaper.total_marks} Marks
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {selectedPaper.mode === 'assignment'
                  ? `Deadline: ${formatDateTime(selectedPaper.due_at)}`
                  : `Start: ${formatDateTime(selectedPaper.start_at)} • Duration: ${selectedPaper.duration_minutes} mins • Upload Grace: +${selectedPaper.upload_grace_minutes ?? 15} mins`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => openPaperPreview(selectedPaper)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
              >
                <Eye className="w-3.5 h-3.5" /> Question Paper
              </button>
              <button
                onClick={() => fetchSubmissions(selectedPaper.id)}
                disabled={loadingSubs}
                className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600 border border-purple-500/30 text-purple-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingSubs ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Enrolled</span>
              <div className="text-xl font-black text-white mt-0.5">{totalEnrolled}</div>
            </div>
            <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-blue-400 uppercase">Submitted</span>
              <div className="text-xl font-black text-blue-300 mt-0.5">{submissions.length}</div>
            </div>
            <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-amber-400 uppercase">Pending Marking</span>
              <div className="text-xl font-black text-amber-300 mt-0.5">{pendingCount}</div>
            </div>
            <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl">
              <span className="text-[10px] font-bold text-emerald-400 uppercase">Graded</span>
              <div className="text-xl font-black text-emerald-300 mt-0.5">{gradedCount}</div>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All Submitted (${submissions.length})` },
                { id: 'pending', label: `Pending (${pendingCount})` },
                { id: 'graded', label: `Graded (${gradedCount})` },
                { id: 'missing', label: `Not Submitted (${notSubmittedStudents.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSubFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  subFilter === tab.id
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                    : 'bg-[#0c1322] border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="නම, Index No, Phone..."
              value={subSearch}
              onChange={(e) => setSubSearch(e.target.value)}
              className="w-full bg-[#0c1322] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {subError && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{subError}</span>
          </div>
        )}

        {loadingSubs ? (
          <div className="p-12 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2 bg-[#0c1322] border border-slate-800 rounded-3xl">
            <Loader2 className="w-4 h-4 animate-spin" /> පිළිතුරු පත්‍ර ලෝඩ් වෙමින් පවතී...
          </div>
        ) : subFilter === 'missing' ? (
          <div className="bg-[#0c1322] border border-slate-800/80 rounded-3xl p-6 space-y-3 shadow-xl">
            <h4 className="font-bold text-sm text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" /> තවම පිළිතුරු Upload නොකළ සිසුන් ({filteredMissing.length})
            </h4>
            {filteredMissing.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                සියලු සිසුන් පිළිතුරු Upload කර ඇත!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredMissing.map((st) => (
                  <div
                    key={st.id}
                    className="p-4 rounded-2xl bg-[#131c31] border border-slate-700/60 space-y-1"
                  >
                    <div className="font-bold text-xs text-white">{st.full_name}</div>
                    <div className="text-[11px] font-mono text-purple-400">
                      Index: {st.index_number}
                    </div>
                    <div className="text-[11px] text-slate-400">📱 {st.whatsapp_number}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs bg-[#0c1322] border border-dashed border-slate-800 rounded-3xl">
            මෙම filter එකට අදාළ පිළිතුරු පත්‍ර කිසිවක් තවම ලැබී නැත.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((sub) => {
              const draft = gradeDrafts[sub.id] || { marks: '', remarks: '' };
              const isSaving = savingSubId === sub.id;
              const isSaved = savedNoticeId === sub.id;
              const isCopied = savedNoticeId === `copy-${sub.id}`;

              return (
                <div
                  key={sub.id}
                  className="bg-[#0c1322] border border-slate-800/90 rounded-3xl p-5 shadow-xl space-y-4"
                >
                  {/* Student Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-sm text-white">
                          {sub.student?.full_name || 'Unknown Student'}
                        </h4>
                        <span className="text-[10px] font-mono font-bold bg-[#070b14] text-purple-400 px-2 py-0.5 rounded-lg border border-slate-700">
                          {sub.student?.index_number || 'NO-ID'}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${
                            sub.status === 'Graded'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}
                        >
                          {sub.status === 'Graded'
                            ? `Graded • ${sub.marks}/${selectedPaper.total_marks}`
                            : 'Pending Marking'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span>📱 {sub.student?.whatsapp_number || '—'}</span>
                        <span>🕒 Submitted: {formatDateTime(sub.submitted_at)}</span>
                        <span className="font-mono text-slate-500 truncate max-w-[220px]">
                          📎 {sub.answer_file_name || 'answer-sheet'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => openAnswerPreview(sub)}
                        className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition shadow-md shadow-blue-600/20"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Answer Sheet
                      </button>
                      <a
                        href={`/api/essay-papers/file?viewer=teacher&submissionId=${encodeURIComponent(sub.id)}&download=1`}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5 transition"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  </div>

                  {/* Grading Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-2">
                      <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Marks (/{selectedPaper.total_marks})
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        max={selectedPaper.total_marks}
                        placeholder="0"
                        value={draft.marks}
                        onChange={(e) =>
                          setGradeDrafts((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, marks: e.target.value },
                          }))
                        }
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="md:col-span-7">
                      <label className="text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-purple-400" /> Remarks / ප්‍රතිචාරය
                      </label>
                      <input
                        type="text"
                        placeholder="උදා: හොඳින් පිළිතුරු ලියා ඇත. 2වන ප්‍රශ්නයේ රූප සටහන නැවත පරීක්ෂා කරන්න."
                        value={draft.remarks}
                        onChange={(e) =>
                          setGradeDrafts((prev) => ({
                            ...prev,
                            [sub.id]: { ...draft, remarks: e.target.value },
                          }))
                        }
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>

                    <div className="md:col-span-3 flex items-center gap-2">
                      <button
                        onClick={() => handleSaveGrade(sub)}
                        disabled={isSaving}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                      >
                        {isSaving ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isSaved ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Award className="w-3.5 h-3.5" />
                        )}
                        <span>{isSaved ? 'Saved!' : sub.status === 'Graded' ? 'Update' : 'Save Marks'}</span>
                      </button>

                      {sub.status === 'Graded' && (
                        <button
                          onClick={() => handleCopyResultMessage(sub)}
                          title="WhatsApp Result පණිවිඩය Copy කරගන්න"
                          className="p-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 border border-purple-500/30 text-purple-300 hover:text-white transition cursor-pointer"
                        >
                          {isCopied ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Preview Modal */}
        {preview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <div className="bg-[#0c1322] border border-slate-800 rounded-3xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h4 className="font-bold text-sm text-white truncate">{preview.title}</h4>
                  {preview.subtitle && (
                    <span className="text-[11px] font-mono text-slate-400 truncate block">
                      {preview.subtitle}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={preview.downloadUrl}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-400 hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </a>
                  <a
                    href={preview.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> New Tab
                  </a>
                  <button
                    onClick={() => setPreview(null)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 bg-[#070b14] overflow-auto flex items-center justify-center p-2">
                {preview.isImage ? (
                  <img
                    src={preview.url}
                    alt={preview.title}
                    className="max-w-full max-h-full object-contain rounded-xl"
                  />
                ) : (
                  <iframe
                    src={preview.url}
                    title={preview.title}
                    className="w-full h-full rounded-xl border-none bg-white"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===================== VIEW A: CREATE & LIST PAPERS =====================
  return (
    <div className="space-y-6">
      {/* Feedback Banners */}
      {listError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{listError}</span>
          </div>
          <button onClick={() => setListError('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {listSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{listSuccess}</span>
          </div>
          <button onClick={() => setListSuccess('')} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: CREATE FORM */}
        <div className="lg:col-span-5">
          <div className="bg-[#0c1322] border border-slate-800/80 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">New Essay / Structured Paper</h3>
                  <p className="text-[11px] text-slate-400">Assignment හෝ Timed Exam සකසන්න</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="lg:hidden text-xs text-purple-400 font-bold cursor-pointer"
              >
                {showCreateForm ? 'Hide' : 'Show'}
              </button>
            </div>

            {showCreateForm && (
              <form onSubmit={handleCreatePaper} className="space-y-4">
                {/* Mode Toggle */}
                <div className="grid grid-cols-2 gap-2 bg-[#070b14] p-1.5 rounded-2xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setMode('assignment')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      mode === 'assignment'
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" /> Assignment
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('exam')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      mode === 'exam'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> Timed Exam
                  </button>
                </div>

                {/* Mode Hint */}
                <div className="text-[11px] text-slate-400 bg-[#070b14] border border-slate-800/80 rounded-xl p-3 leading-relaxed">
                  {mode === 'assignment' ? (
                    <span>
                      📝 <strong className="text-emerald-400">Assignment Mode:</strong> PDF එක සිසුන්ට දැන් සිටම පෙන්වයි. Deadline වේලාවෙන් පසු පිළිතුරු Upload කිරීම ස්වයංක්‍රීයව නවතී.
                    </span>
                  ) : (
                    <span>
                      ⏱️ <strong className="text-purple-400">Timed Exam Mode:</strong> Start Time එක වන තෙක් PDF එක සඟවා countdown එකක් පෙන්වයි. විභාග කාලය තුළ preview පමණක් දී, අවසන් වූ පසු විනාඩි {uploadGraceMinutes || 15}ක Upload කාලයක් ලබා දේ.
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Paper Title *
                  </label>
                  <input
                    type="text"
                    placeholder="උදා: Unit 04 - Structured Essay Paper"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      Category
                    </label>
                    <select
                      value={paperCategory}
                      onChange={(e) => setPaperCategory(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="Structured Essay">Structured Essay</option>
                      <option value="Essay">Essay</option>
                      <option value="Structured + Essay">Structured + Essay</option>
                      <option value="Past / Model Paper">Past / Model Paper</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      Total Marks *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={totalMarks}
                      onChange={(e) => setTotalMarks(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="සිසුන්ට අදාළ උපදෙස් මෙහි සඳහන් කරන්න..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500 resize-none"
                  />
                </div>

                {/* Schedule Fields */}
                {mode === 'assignment' ? (
                  <div>
                    <label className="text-[11px] font-semibold text-emerald-400 block mb-1">
                      Submission Deadline (Date & Time) *
                    </label>
                    <input
                      type="datetime-local"
                      value={dueAtInput}
                      onChange={(e) => setDueAtInput(e.target.value)}
                      className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                      required
                    />
                  </div>
                ) : (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-[#070b14] border border-purple-500/20">
                    <div>
                      <label className="text-[11px] font-semibold text-purple-300 block mb-1">
                        Exam Start Date & Time *
                      </label>
                      <input
                        type="datetime-local"
                        value={startAtInput}
                        onChange={(e) => setStartAtInput(e.target.value)}
                        className="w-full bg-[#0c1322] border border-purple-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                          Exam Duration (Mins) *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={720}
                          value={durationMinutes}
                          onChange={(e) => setDurationMinutes(e.target.value)}
                          className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-purple-400"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                          Upload Grace (Mins)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={uploadGraceMinutes}
                          onChange={(e) => setUploadGraceMinutes(e.target.value)}
                          className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-purple-400"
                        />
                      </div>
                    </div>

                    {/* Quick Duration Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {[60, 90, 120, 180].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setDurationMinutes(String(mins))}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                            durationMinutes === String(mins)
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {mins >= 60 ? `${mins / 60}h` : `${mins}m`}
                        </button>
                      ))}
                    </div>

                    {examSchedulePreview && (
                      <div className="text-[11px] bg-purple-950/30 border border-purple-500/20 rounded-xl p-2.5 space-y-1 text-slate-300">
                        <div>🟢 Start: <strong className="text-white">{examSchedulePreview.startText}</strong></div>
                        <div>🔴 PDF Hidden: <strong className="text-amber-300">{examSchedulePreview.endText}</strong></div>
                        <div>⛔ Upload Closed: <strong className="text-red-300">{examSchedulePreview.uploadEndText}</strong></div>
                      </div>
                    )}

                    <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={enableWatermark}
                        onChange={(e) => setEnableWatermark(e.target.checked)}
                        className="rounded accent-purple-600"
                      />
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                      <span>Student Watermark (නම / Index / Phone) සක්‍රිය කරන්න</span>
                    </label>
                  </div>
                )}

                {/* PDF File Upload */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Question Paper PDF (Max 30 MB) *
                  </label>
                  <label
                    htmlFor="teacher-essay-pdf-input"
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed transition cursor-pointer text-center ${
                      pdfFile
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : 'border-slate-700 bg-[#070b14] hover:border-purple-500/50'
                    }`}
                  >
                    <Upload className={`w-5 h-5 mb-1.5 ${pdfFile ? 'text-emerald-400' : 'text-slate-400'}`} />
                    {pdfFile ? (
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-emerald-400 block break-all">
                          {pdfFile.name}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB • Click to change
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Click කරලා PDF ගොනුව තෝරන්න
                      </span>
                    )}
                    <input
                      id="teacher-essay-pdf-input"
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {createError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{createError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isCreating}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs text-white transition flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60 ${
                    mode === 'assignment'
                      ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                      : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/20'
                  }`}
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{createProgress || 'Uploading...'}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>
                        {mode === 'assignment'
                          ? 'Upload & Publish Assignment'
                          : 'Upload & Schedule Timed Exam'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* RIGHT: PUBLISHED PAPERS LIST */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              <h3 className="font-bold text-sm text-white">
                Published Papers & Assignments ({filteredPapers.length})
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#0c1322] border border-slate-800 rounded-xl p-0.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'assignment', label: 'Assignments' },
                    { id: 'exam', label: 'Exams' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setModeFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      modeFilter === f.id
                        ? 'bg-purple-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                onClick={fetchPapers}
                disabled={loadingPapers}
                title="Refresh"
                className="p-2 rounded-xl bg-[#0c1322] border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loadingPapers ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loadingPapers ? (
            <div className="p-12 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2 bg-[#0c1322] border border-slate-800 rounded-3xl">
              <Loader2 className="w-4 h-4 animate-spin" /> ප්‍රශ්න පත්‍ර ලෝඩ් වෙමින් පවතී...
            </div>
          ) : filteredPapers.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs bg-[#0c1322] border border-dashed border-slate-800 rounded-3xl">
              තවම Structured Essay / Essay ප්‍රශ්න පත්‍රයක් Upload කර නැත.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPapers.map((paper) => {
                const badge = getStatusBadge(paper.mode, paper.timing.status);
                const pending = Math.max(0, paper.submission_count - paper.graded_count);

                return (
                  <div
                    key={paper.id}
                    className="bg-[#0c1322] border border-slate-800/80 rounded-3xl p-5 shadow-xl space-y-4 hover:border-slate-700 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                              paper.mode === 'exam'
                                ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}
                          >
                            {paper.mode === 'exam' ? 'Timed Exam' : 'Assignment'}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${badge.className}`}>
                            {badge.label}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 bg-[#070b14] px-2 py-0.5 rounded-lg border border-slate-800">
                            {paper.paper_category} • {paper.total_marks} Marks
                          </span>
                        </div>

                        <h4 className="font-bold text-sm text-white break-words">{paper.title}</h4>
                        {paper.description && (
                          <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                            {paper.description}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => handleDeletePaper(paper)}
                        title="Delete paper"
                        className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Schedule Details */}
                    <div className="bg-[#070b14] border border-slate-800/80 rounded-2xl p-3.5 text-[11px] text-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {paper.mode === 'assignment' ? (
                        <>
                          <div>
                            <span className="text-slate-500">Deadline: </span>
                            <strong className="text-emerald-400">
                              {formatDateTime(paper.due_at)}
                            </strong>
                          </div>
                          <div className="truncate">
                            <span className="text-slate-500">PDF: </span>
                            <span className="font-mono text-slate-300">
                              {paper.file_name || 'paper.pdf'}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <span className="text-slate-500">Start: </span>
                            <strong className="text-purple-300">
                              {formatDateTime(paper.start_at)}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Duration: </span>
                            <strong className="text-white">
                              {paper.duration_minutes} mins (+{paper.upload_grace_minutes ?? 15}m upload)
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Exam End: </span>
                            <strong className="text-amber-300">
                              {formatDateTime(paper.timing.examEndAt)}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Upload Close: </span>
                            <strong className="text-red-300">
                              {formatDateTime(paper.timing.uploadEndAt)}
                            </strong>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Footer Stats & Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {paper.submission_count} Submitted
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {paper.graded_count} Graded
                        </span>
                        {pending > 0 && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            {pending} Pending
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openPaperPreview(paper)}
                          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> PDF
                        </button>
                        <button
                          onClick={() => handleOpenSubmissions(paper)}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-purple-600/20"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" /> Submissions & Mark
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="bg-[#0c1322] border border-slate-800 rounded-3xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h4 className="font-bold text-sm text-white truncate">{preview.title}</h4>
                {preview.subtitle && (
                  <span className="text-[11px] font-mono text-slate-400 truncate block">
                    {preview.subtitle}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={preview.downloadUrl}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-400 hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> New Tab
                </a>
                <button
                  onClick={() => setPreview(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[#070b14] overflow-auto flex items-center justify-center p-2">
              {preview.isImage ? (
                <img
                  src={preview.url}
                  alt={preview.title}
                  className="max-w-full max-h-full object-contain rounded-xl"
                />
              ) : (
                <iframe
                  src={preview.url}
                  title={preview.title}
                  className="w-full h-full rounded-xl border-none bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
