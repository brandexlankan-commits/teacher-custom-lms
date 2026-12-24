'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  FileText,
  Upload,
  Clock,
  Calendar,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  Loader2,
  Download,
  Award,
  Users,
  ExternalLink,
  AlertCircle,
  Plus,
  X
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
  const [paperType, setPaperType] = useState<'Essay' | 'Structured Essay' | 'Full Paper'>('Structured Essay');
  const [totalMarks, setTotalMarks] = useState('100');
  const [appearAt, setAppearAt] = useState('');
  const [disappearAt, setDisappearAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('120');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Submissions Modal States
  const [selectedExamForSubs, setSelectedExamForSubs] = useState<any | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [marksMap, setMarksMap] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [savingSubId, setSavingSubId] = useState<string | null>(null);

  useEffect(() => {
    if (course?.id) {
      fetchPdfExams();
    }
  }, [course?.id]);

  const fetchPdfExams = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('pdf_exams')
      .select('*')
      .eq('course_id', course.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setExams(data);
    }
    setLoading(false);
  };

  const handleUploadPdfExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !pdfFile || !appearAt || !disappearAt) {
      alert('කරුණාකර මාතෘකාව, PDF file එක, Appear වන වේලාව සහ Disappear වන වේලාව සම්පූර්ණ කරන්න.');
      return;
    }

    if (new Date(disappearAt) <= new Date(appearAt)) {
      alert('Disappear වන වේලාව Appear වන වේලාවට පසු වේලාවක් විය යුතුයි.');
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = pdfFile.name.split('.').pop() || 'pdf';
      const filePath = `pdf_exams/${course.id}_${Date.now()}.${fileExt}`;

      const { error: uploadErr } = await supabase.storage
        .from('lms-files')
        .upload(filePath, pdfFile, { upsert: true });

      if (uploadErr) throw new Error(uploadErr.message);

      const { data: urlData } = supabase.storage
        .from('lms-files')
        .getPublicUrl(filePath);

      const { error: dbErr } = await supabase.from('pdf_exams').insert([
        {
          course_id: course.id,
          title: title.trim(),
          description: description.trim(),
          paper_type: paperType,
          total_marks: Number(totalMarks) || 100,
          file_url: urlData.publicUrl,
          appear_at: new Date(appearAt).toISOString(),
          disappear_at: new Date(disappearAt).toISOString(),
          duration_minutes: Number(durationMinutes) || 120,
          is_manually_hidden: false
        }
      ]);

      if (dbErr) throw new Error(dbErr.message);

      setTitle('');
      setDescription('');
      setAppearAt('');
      setDisappearAt('');
      setDurationMinutes('120');
      setPdfFile(null);
      await fetchPdfExams();
      alert('Live Timed PDF Exam එක සාර්ථකව publish කළා!');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleManualVisibility = async (exam: any) => {
    const { error } = await supabase
      .from('pdf_exams')
      .update({ is_manually_hidden: !exam.is_manually_hidden })
      .eq('id', exam.id);

    if (!error) {
      fetchPdfExams();
    } else {
      alert('Error: ' + error.message);
    }
  };

  const handleDeleteExam = async (examId: string) => {
    if (!confirm('මෙම PDF Exam එක සහ ඊට අදාළ සියලුම student submissions මකන්නද?')) return;
    await supabase.from('pdf_exam_submissions').delete().eq('exam_id', examId);
    await supabase.from('pdf_exams').delete().eq('id', examId);
    fetchPdfExams();
  };

  const handleOpenSubmissions = async (exam: any) => {
    setSelectedExamForSubs(exam);
    setLoadingSubs(true);

    const { data } = await supabase
      .from('pdf_exam_submissions')
      .select('*, students(full_name, index_number, whatsapp_number)')
      .eq('exam_id', exam.id)
      .order('submitted_at', { ascending: false });

    if (data) {
      setSubmissions(data);
      const initialMarks: Record<string, string> = {};
      const initialFeedback: Record<string, string> = {};
      data.forEach((s: any) => {
        initialMarks[s.id] = s.marks !== null && s.marks !== undefined ? String(s.marks) : '';
        initialFeedback[s.id] = s.teacher_feedback || '';
      });
      setMarksMap(initialMarks);
      setFeedbackMap(initialFeedback);
    } else {
      setSubmissions([]);
    }
    setLoadingSubs(false);
  };

  const handleSaveGrade = async (subId: string) => {
    setSavingSubId(subId);
    try {
      const mVal = marksMap[subId] === '' ? null : Number(marksMap[subId]);
      const fVal = feedbackMap[subId] || '';

      const { error } = await supabase
        .from('pdf_exam_submissions')
        .update({
          marks: mVal,
          teacher_feedback: fVal,
          graded_at: new Date().toISOString()
        })
        .eq('id', subId);

      if (error) throw new Error(error.message);

      setSubmissions((prev) =>
        prev.map((item) =>
          item.id === subId ? { ...item, marks: mVal, teacher_feedback: fVal } : item
        )
      );
      alert('Marks සහ Feedback සාර්ථකව save කළා!');
    } catch (err: any) {
      alert('Error saving grade: ' + err.message);
    } finally {
      setSavingSubId(null);
    }
  };

  const getExamStatusBadge = (exam: any) => {
    const now = Date.now();
    const start = new Date(exam.appear_at).getTime();
    const end = new Date(exam.disappear_at).getTime();

    if (exam.is_manually_hidden) {
      return (
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1">
          <EyeOff className="w-3 h-3" /> Hidden Manually
        </span>
      );
    }
    if (now < start) {
      return (
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Scheduled (Will Appear)
        </span>
      );
    }
    if (now >= start && now <= end) {
      return (
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 animate-pulse">
          <Eye className="w-3 h-3" /> LIVE NOW (Visible)
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-700/50 text-slate-400 border border-slate-600/40 flex items-center gap-1">
        <EyeOff className="w-3 h-3" /> Expired (Disappeared)
      </span>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* LEFT: UPLOAD NEW LIVE TIMED PDF EXAM */}
      <form
        onSubmit={handleUploadPdfExam}
        className="bg-[#0c1322] border border-cyan-500/30 p-6 rounded-3xl space-y-4 shadow-xl h-fit"
      >
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <h3 className="font-bold text-sm text-white">Upload Live PDF Exam (Essay / Structured)</h3>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Structured Essay හෝ Essay ප්‍රශ්න පත්‍ර PDF එකක් upload කරන්න. එය ළමයින්ට පෙනෙන (Appear) සහ නොපෙනී යන (Disappear) වේලාවන් නිවැරදිව set කළ හැක.
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] text-slate-300 font-semibold mb-1 block">Paper Title</label>
            <input
              type="text"
              placeholder="e.g. 2026 A/L Essay Paper 01"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-slate-300 font-semibold mb-1 block">Paper Type</label>
              <select
                value={paperType}
                onChange={(e) => setPaperType(e.target.value as any)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer"
              >
                <option value="Structured Essay">Structured Essay</option>
                <option value="Essay">Essay</option>
                <option value="Full Paper">Full Paper</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-slate-300 font-semibold mb-1 block">Total Marks</label>
              <input
                type="number"
                min="1"
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-emerald-400 font-semibold mb-1 block">
              Appear Date & Time (පෙනීමට පටන් ගන්නා වේලාව)
            </label>
            <input
              type="datetime-local"
              value={appearAt}
              onChange={(e) => setAppearAt(e.target.value)}
              className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-3 py-2.5 text-xs text-white"
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-red-400 font-semibold mb-1 block">
              Disappear Date & Time (නොපෙනී යන / අවසන් වේලාව)
            </label>
            <input
              type="datetime-local"
              value={disappearAt}
              onChange={(e) => setDisappearAt(e.target.value)}
              className="w-full bg-[#070b14] border border-red-500/40 rounded-xl px-3 py-2.5 text-xs text-white"
              required
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-300 font-semibold mb-1 block">Duration (Minutes)</label>
            <input
              type="number"
              min="5"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
            />
          </div>

          <div>
            <label className="text-[11px] text-slate-300 font-semibold mb-1 block">Instructions (Optional)</label>
            <textarea
              rows={2}
              placeholder="e.g. Write answers clearly, scan to PDF, and upload before time ends."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white resize-none"
            />
          </div>

          <div>
            <label className="text-[11px] text-cyan-300 font-bold mb-1 block">Select Question Paper PDF</label>
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              className="w-full bg-[#070b14] border border-cyan-500/40 rounded-xl px-3 py-2 text-xs text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-cyan-600/20 file:text-cyan-300 hover:file:bg-cyan-600/30 cursor-pointer"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isUploading || !pdfFile}
          className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 cursor-pointer disabled:opacity-50"
        >
          {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{isUploading ? 'Uploading PDF Exam...' : 'Publish Live PDF Exam'}</span>
        </button>
      </form>

      {/* RIGHT: LIST OF PUBLISHED PDF EXAMS */}
      <div className="lg:col-span-2 bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-cyan-400" /> Published PDF Exams ({exams.length})
          </h3>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading PDF exams...
          </div>
        ) : exams.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-2xl">
            තවම Live PDF Exams කිසිවක් upload කරලා නැහැ.
          </div>
        ) : (
          <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                        {exam.paper_type || 'Essay'}
                      </span>
                      {getExamStatusBadge(exam)}
                    </div>
                    <h4 className="font-bold text-sm text-white">{exam.title}</h4>
                    {exam.description && (
                      <p className="text-[11px] text-slate-400">{exam.description}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteExam(exam.id)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white transition cursor-pointer"
                    title="Delete Exam"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono bg-[#070b14] p-3 rounded-xl border border-slate-800">
                  <div className="text-emerald-400 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Appear: {new Date(exam.appear_at).toLocaleString()}</span>
                  </div>
                  <div className="text-red-400 flex items-center gap-1.5">
                    <EyeOff className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Disappear: {new Date(exam.disappear_at).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={exam.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> View Paper PDF
                  </a>

                  <button
                    type="button"
                    onClick={() => handleToggleManualVisibility(exam)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border ${
                      exam.is_manually_hidden
                        ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-600 hover:text-white'
                        : 'bg-amber-600/20 text-amber-300 border-amber-500/40 hover:bg-amber-600 hover:text-white'
                    }`}
                  >
                    {exam.is_manually_hidden ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Force Show
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide Now
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenSubmissions(exam)}
                    className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ml-auto"
                  >
                    <Users className="w-3.5 h-3.5" /> View Student Answers & Grade
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SUBMISSIONS & GRADING MODAL */}
      {selectedExamForSubs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0c1322] border border-slate-700 rounded-3xl w-full max-w-3xl max-h-[88vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-cyan-400" />
                  <span>Submissions: {selectedExamForSubs.title}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Total Marks: {selectedExamForSubs.total_marks} • Submitted: {submissions.length} / {students.length}
                </p>
              </div>
              <button
                onClick={() => setSelectedExamForSubs(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingSubs ? (
              <div className="py-10 text-center text-slate-400 text-xs flex justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading submissions...
              </div>
            ) : submissions.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                තවම කිසිම ළමයෙක් උත්තර පත්‍ර (answer PDF) upload කරලා නැහැ.
              </p>
            ) : (
              <div className="space-y-3">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-xs text-white">
                          {sub.students?.full_name || 'Student'} ({sub.students?.index_number})
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400">
                          Submitted: {new Date(sub.submitted_at).toLocaleString()}
                        </span>
                      </div>
                      <a
                        href={sub.answer_file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open Answer PDF
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="number"
                        min="0"
                        max={selectedExamForSubs.total_marks}
                        placeholder={`Marks / ${selectedExamForSubs.total_marks}`}
                        value={marksMap[sub.id] ?? ''}
                        onChange={(e) => setMarksMap((p) => ({ ...p, [sub.id]: e.target.value }))}
                        className="bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Teacher feedback / remark..."
                        value={feedbackMap[sub.id] ?? ''}
                        onChange={(e) => setFeedbackMap((p) => ({ ...p, [sub.id]: e.target.value }))}
                        className="sm:col-span-2 bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={savingSubId === sub.id}
                        onClick={() => handleSaveGrade(sub.id)}
                        className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        {savingSubId === sub.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
