'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  FileText, Upload, Clock, Calendar, Trash2, CheckCircle2,
  Loader2, ExternalLink, Users, Award, ShieldAlert, X
} from 'lucide-react';

interface PdfExamsTeacherTabProps {
  course: any;
  students: any[];
}

export default function PdfExamsTeacherTab({ course, students }: PdfExamsTeacherTabProps) {
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'assignment' | 'timed'>('timed');
  const [totalMarks, setTotalMarks] = useState('100');
  const [paperFile, setPaperFile] = useState<File | null>(null);

  // Time States (Sri Lanka Local Input)
  const [startDateTime, setStartDateTime] = useState('');
  const [endDateTime, setEndDateTime] = useState('');
  const [graceMinutes, setGraceMinutes] = useState('45');
  const [isUploading, setIsUploading] = useState(false);

  // Submissions Modal States
  const [selectedExam, setSelectedExam] = useState<any | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [marksMap, setMarksMap] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [savingSubId, setSavingSubId] = useState<string | null>(null);

  useEffect(() => {
    if (course?.id) fetchExams();
  }, [course?.id]);

  const fetchExams = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('pdf_exams')
      .select('*, pdf_exam_submissions(count)')
      .eq('course_id', course.id)
      .order('created_at', { ascending: false });
    setExams(data || []);
    setLoading(false);
  };

  const toColomboIso = (localDateTimeStr: string) => {
    if (!localDateTimeStr) return null;
    // Appends Sri Lanka +05:30 offset
    return new Date(`${localDateTimeStr}:00+05:30`).toISOString();
  };

  const handleCreatePdfExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !paperFile || !endDateTime) return;
    if (mode === 'timed' && !startDateTime) {
      alert('Timed Exam Mode සඳහා Start Time එක අනිවාර්යයි.');
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = paperFile.name.split('.').pop() || 'pdf';
      const filePath = `pdf-exams/papers/${course.id}_${Date.now()}.${fileExt}`;

      const { error: uploadErr } = await supabase.storage
        .from('lms-files')
        .upload(filePath, paperFile, { upsert: true });

      if (uploadErr) throw new Error(uploadErr.message);

      const { data: urlData } = supabase.storage
        .from('lms-files')
        .getPublicUrl(filePath);

      const startIso = mode === 'timed' ? toColomboIso(startDateTime) : new Date().toISOString();
      const endIso = toColomboIso(endDateTime)!;
      const endMs = new Date(endIso).getTime();
      const graceMinsNum = mode === 'timed' ? Math.max(0, Number(graceMinutes) || 0) : 0;
      const graceEndIso = new Date(endMs + graceMinsNum * 60 * 1000).toISOString();

      const { error: dbErr } = await supabase.from('pdf_exams').insert([
        {
          course_id: course.id,
          title: title.trim(),
          description: description.trim(),
          mode,
          paper_url: urlData.publicUrl,
          start_time: startIso,
          end_time: endIso,
          grace_end_time: graceEndIso,
          total_marks: Number(totalMarks) || 100
        }
      ]);

      if (dbErr) throw new Error(dbErr.message);

      setTitle('');
      setDescription('');
      setPaperFile(null);
      setStartDateTime('');
      setEndDateTime('');
      setTotalMarks('100');
      await fetchExams();
      alert('PDF Paper එක සාර්ථකව publish කරන ලදී!');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteExam = async (examId: string) => {
    if (!confirm('මෙම PDF Exam එක සහ ඊට අදාළ submissions සියල්ල මකන්නද?')) return;
    await supabase.from('pdf_exams').delete().eq('id', examId);
    fetchExams();
  };

  const openSubmissionsModal = async (exam: any) => {
    setSelectedExam(exam);
    setLoadingSubs(true);
    const { data } = await supabase
      .from('pdf_exam_submissions')
      .select('*, students(full_name, index_number, whatsapp_number)')
      .eq('exam_id', exam.id)
      .order('submitted_at', { ascending: false });

    const list = data || [];
    setSubmissions(list);

    const mMap: Record<string, string> = {};
    const fMap: Record<string, string> = {};
    list.forEach((s: any) => {
      mMap[s.id] = s.marks !== null && s.marks !== undefined ? String(s.marks) : '';
      fMap[s.id] = s.teacher_feedback || '';
    });
    setMarksMap(mMap);
    setFeedbackMap(fMap);
    setLoadingSubs(false);
  };

  const handleSaveSubmissionMark = async (subId: string) => {
    setSavingSubId(subId);
    const mVal = marksMap[subId] !== '' ? Number(marksMap[subId]) : null;
    const fVal = feedbackMap[subId] || '';

    const { error } = await supabase
      .from('pdf_exam_submissions')
      .update({ marks: mVal, teacher_feedback: fVal })
      .eq('id', subId);

    if (!error) {
      setSubmissions((prev) =>
        prev.map((item) =>
          item.id === subId ? { ...item, marks: mVal, teacher_feedback: fVal } : item
        )
      );
      alert('Marks සහ Feedback සාර්ථකව save කරන ලදී!');
    } else {
      alert('Error: ' + error.message);
    }
    setSavingSubId(null);
  };

  const formatSlTime = (iso: string) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('en-GB', {
      timeZone: 'Asia/Colombo',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Create PDF Paper Form */}
      <form
        onSubmit={handleCreatePdfExam}
        className="lg:col-span-2 bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl"
      >
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <h3 className="font-bold text-sm text-white">
            Structured Essay / Essay PDF Paper Upload
          </h3>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-[#070b14] p-1.5 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => setMode('timed')}
            className={`py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
              mode === 'timed'
                ? 'bg-red-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" /> Timed Exam Mode (Live)
          </button>
          <button
            type="button"
            onClick={() => setMode('assignment')}
            className={`py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
              mode === 'assignment'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" /> Assignment Mode (Deadline)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="text-[11px] text-slate-300 font-semibold mb-1 block">
              Paper / Exam Title
            </label>
            <input
              type="text"
              placeholder="e.g. 2026 A/L Structured Essay Paper 01"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
              required
            />
          </div>
          <div>
            <label className="text-[11px] text-emerald-400 font-semibold mb-1 block">
              Total Marks
            </label>
            <input
              type="number"
              min="1"
              value={totalMarks}
              onChange={(e) => setTotalMarks(e.target.value)}
              className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
              required
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] text-slate-300 font-semibold mb-1 block">
            Instructions / Note (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Write answers clearly on A4 sheets and upload as a single PDF."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
          />
        </div>

        {/* Time Settings */}
        {mode === 'timed' ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#070b14] border border-red-500/20">
            <div>
              <label className="text-[11px] text-amber-400 font-semibold mb-1 block">
                Start Time (SL Time)
              </label>
              <input
                type="datetime-local"
                value={startDateTime}
                onChange={(e) => setStartDateTime(e.target.value)}
                className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
            </div>
            <div>
              <label className="text-[11px] text-red-400 font-semibold mb-1 block">
                End Time / Hide PDF (SL Time)
              </label>
              <input
                type="datetime-local"
                value={endDateTime}
                onChange={(e) => setEndDateTime(e.target.value)}
                className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
            </div>
            <div>
              <label className="text-[11px] text-emerald-400 font-semibold mb-1 block">
                Grace Upload Window (Mins)
              </label>
              <input
                type="number"
                min="0"
                value={graceMinutes}
                onChange={(e) => setGraceMinutes(e.target.value)}
                className="w-full bg-[#0c1322] border border-emerald-500/40 rounded-xl px-3 py-2 text-xs text-white font-mono"
                required
              />
            </div>
            <div className="sm:col-span-3 text-[11px] text-slate-400 flex items-center gap-2 pt-1">
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>
                Start Time එකට කලින් Countdown එක පෙන්වයි. End Time එකේදී PDF එක hide වෙයි. Grace Period එක ඉවර වෙනකම් පිළිතුරු PDF upload කළ හැක.
              </span>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-[#070b14] border border-blue-500/20">
            <label className="text-[11px] text-blue-400 font-semibold mb-1 block">
              Submission Deadline (SL Time)
            </label>
            <input
              type="datetime-local"
              value={endDateTime}
              onChange={(e) => setEndDateTime(e.target.value)}
              className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
              required
            />
          </div>
        )}

        <div>
          <label className="text-[11px] text-slate-300 font-semibold mb-1 block">
            Select Question Paper (PDF)
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setPaperFile(e.target.files?.[0] || null)}
            className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-cyan-600/20 file:text-cyan-400 cursor-pointer"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isUploading || !paperFile}
          className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{isUploading ? 'Uploading Paper...' : 'Publish PDF Exam / Assignment'}</span>
        </button>
      </form>

      {/* Published PDF Exams List */}
      <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl h-fit">
        <h3 className="font-bold text-sm text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" /> Published PDF Papers ({exams.length})
        </h3>

        {loading ? (
          <div className="py-8 text-center text-slate-500 text-xs">Loading...</div>
        ) : exams.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No PDF papers uploaded yet.</p>
        ) : (
          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {exams.map((ex) => {
              const subCount = ex.pdf_exam_submissions?.[0]?.count ?? 0;
              return (
                <div
                  key={ex.id}
                  className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span
                        className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                          ex.mode === 'timed'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}
                      >
                        {ex.mode === 'timed' ? 'Timed Live Exam' : 'Assignment'}
                      </span>
                      <h4 className="font-bold text-xs text-white">{ex.title}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExam(ex.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-[10px] text-slate-400 space-y-0.5 font-mono">
                    {ex.mode === 'timed' && (
                      <p>Start: <span className="text-amber-300">{formatSlTime(ex.start_time)}</span></p>
                    )}
                    <p>End/Hide: <span className="text-red-300">{formatSlTime(ex.end_time)}</span></p>
                    {ex.mode === 'timed' && (
                      <p>Upload Close: <span className="text-emerald-300">{formatSlTime(ex.grace_end_time)}</span></p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openSubmissionsModal(ex)}
                      className="flex-1 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Submissions ({subCount})</span>
                    </button>
                    <a
                      href={ex.paper_url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-cyan-600/30 text-slate-300 hover:text-cyan-300 transition"
                      title="View Question Paper"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submissions & Grading Modal */}
      {selectedExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-[#0c1322] border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-[#131c31]">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>{selectedExam.title} — Student Submissions</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Total Marks: {selectedExam.total_marks} • Submitted: {submissions.length} / {students.length}
                </p>
              </div>
              <button
                onClick={() => setSelectedExam(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3">
              {loadingSubs ? (
                <div className="py-10 text-center text-slate-400 text-xs">Loading submissions...</div>
              ) : submissions.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-10">
                  No students have uploaded their answers yet.
                </p>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 rounded-2xl bg-[#131c31] border border-slate-700/60 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-xs text-white">
                          {sub.students?.full_name} ({sub.students?.index_number})
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">
                          Submitted: {formatSlTime(sub.submitted_at)}
                        </p>
                      </div>
                      <a
                        href={sub.answer_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <FileText className="w-3.5 h-3.5" /> Open Answer PDF
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center pt-1">
                      <div className="sm:col-span-3">
                        <input
                          type="number"
                          placeholder={`Marks / ${selectedExam.total_marks}`}
                          value={marksMap[sub.id] ?? ''}
                          onChange={(e) =>
                            setMarksMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <input
                          type="text"
                          placeholder="Teacher Remark / Feedback"
                          value={feedbackMap[sub.id] ?? ''}
                          onChange={(e) =>
                            setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          disabled={savingSubId === sub.id}
                          onClick={() => handleSaveSubmissionMark(sub.id)}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {savingSubId === sub.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>Save Grade</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
