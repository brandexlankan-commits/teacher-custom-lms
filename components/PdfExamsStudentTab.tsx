'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  FileText, Clock, Upload, CheckCircle2, Lock, Loader2, ShieldAlert, X
} from 'lucide-react';

interface PdfExamsStudentTabProps {
  courseId: string;
  studentId: string;
}

function formatCountdown(ms: number) {
  if (ms <= 0) return '00:00:00';
  const totalSecs = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function PdfExamsStudentTab({ courseId, studentId }: PdfExamsStudentTabProps) {
  const [exams, setExams] = useState<any[]>([]);
  const [subsMap, setSubsMap] = useState<Record<string, any>>({});
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [loading, setLoading] = useState(true);

  const [previewExam, setPreviewExam] = useState<any | null>(null);
  const [uploadingExamId, setUploadingExamId] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (courseId && studentId) fetchData();
  }, [courseId, studentId]);

  const fetchData = async () => {
    setLoading(true);
    const [{ data: exData }, { data: subData }] = await Promise.all([
      supabase
        .from('pdf_exams')
        .select('*')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false }),
      supabase
        .from('pdf_exam_submissions')
        .select('*')
        .eq('student_id', studentId)
    ]);

    setExams(exData || []);
    const map: Record<string, any> = {};
    (subData || []).forEach((s: any) => {
      map[s.exam_id] = s;
    });
    setSubsMap(map);
    setLoading(false);
  };

  const handleUploadAnswer = async (examId: string, file: File | null) => {
    if (!file) return;
    if (subsMap[examId]) {
      alert('ඔබ දැනටමත් පිළිතුරු Upload කර ඇත.');
      return;
    }

    setUploadingExamId(examId);
    try {
      const fileExt = file.name.split('.').pop() || 'pdf';
      const filePath = `pdf-exams/answers/${examId}_${studentId}_${Date.now()}.${fileExt}`;

      const { error: uploadErr } = await supabase.storage
        .from('lms-files')
        .upload(filePath, file, { upsert: false });

      if (uploadErr) throw new Error(uploadErr.message);

      const { data: urlData } = supabase.storage
        .from('lms-files')
        .getPublicUrl(filePath);

      const { data: inserted, error: dbErr } = await supabase
        .from('pdf_exam_submissions')
        .insert([
          {
            exam_id: examId,
            student_id: studentId,
            answer_url: urlData.publicUrl
          }
        ])
        .select()
        .single();

      if (dbErr) throw new Error(dbErr.message);

      setSubsMap((prev) => ({ ...prev, [examId]: inserted }));
      if (previewExam?.id === examId) setPreviewExam(null);
      alert('පිළිතුරු PDF එක සාර්ථකව Upload කරන ලදී! (Completed)');
    } catch (err: any) {
      alert('Upload Error: ' + err.message);
    } finally {
      setUploadingExamId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-slate-400 text-xs flex justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading PDF Exams...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {exams.length === 0 ? (
        <div className="p-10 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-3xl">
          මෙම පන්තියට තවම Structured / Essay PDF Papers දමා නැත.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((ex) => {
            const sub = subsMap[ex.id];
            const startMs = ex.start_time ? new Date(ex.start_time).getTime() : 0;
            const endMs = ex.end_time ? new Date(ex.end_time).getTime() : 0;
            const graceEndMs = ex.grace_end_time ? new Date(ex.grace_end_time).getTime() : endMs;

            const isTimed = ex.mode === 'timed';
            const isUpcoming = isTimed && nowMs < startMs;
            const isLive = isTimed ? nowMs >= startMs && nowMs < endMs : nowMs < endMs;
            const isGrace = isTimed && nowMs >= endMs && nowMs < graceEndMs;
            const isEnded = nowMs >= graceEndMs;

            return (
              <div
                key={ex.id}
                className="p-5 bg-[#0c1322] border border-slate-800 rounded-3xl space-y-4 shadow-xl"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded border ${
                        isTimed
                          ? 'bg-red-500/10 text-red-400 border-red-500/20'
                          : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      }`}
                    >
                      {isTimed ? 'Timed Live Exam' : 'Assignment'}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-2">{ex.title}</h4>
                    {ex.description && (
                      <p className="text-[11px] text-slate-400 mt-1">{ex.description}</p>
                    )}
                  </div>

                  {sub && (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 flex-shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                  )}
                </div>

                {/* Status & Countdown */}
                {!sub && isUpcoming && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
                    <span className="flex items-center gap-2 font-semibold">
                      <Lock className="w-4 h-4" /> Exam Starts In:
                    </span>
                    <span className="font-mono font-black text-sm">
                      {formatCountdown(startMs - nowMs)}
                    </span>
                  </div>
                )}

                {!sub && isLive && (
                  <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center justify-between">
                    <span className="flex items-center gap-2 font-semibold">
                      <Clock className="w-4 h-4 animate-pulse" /> Time Remaining:
                    </span>
                    <span className="font-mono font-black text-sm">
                      {formatCountdown(endMs - nowMs)}
                    </span>
                  </div>
                )}

                {!sub && isGrace && (
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-between">
                    <span className="font-semibold">
                      PDF Closed! Upload Grace Time:
                    </span>
                    <span className="font-mono font-black text-sm">
                      {formatCountdown(graceEndMs - nowMs)}
                    </span>
                  </div>
                )}

                {!sub && isEnded && (
                  <div className="p-3 rounded-2xl bg-slate-800/70 text-slate-400 text-xs font-bold text-center">
                    Ended / Closed
                  </div>
                )}

                {/* Actions */}
                {sub ? (
                  <div className="p-3.5 rounded-2xl bg-[#070b14] border border-emerald-500/20 text-xs space-y-1">
                    <p className="text-emerald-400 font-bold">
                      පිළිතුරු Upload කර ඇත (Locked)
                    </p>
                    {sub.marks !== null && sub.marks !== undefined && (
                      <p className="text-white font-mono">
                        Marks: <strong>{sub.marks} / {ex.total_marks}</strong>
                      </p>
                    )}
                    {sub.teacher_feedback && (
                      <p className="text-slate-300">Remark: {sub.teacher_feedback}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {isLive && (
                      <button
                        type="button"
                        onClick={() => setPreviewExam(ex)}
                        className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <FileText className="w-4 h-4" /> Open Protected PDF Paper
                      </button>
                    )}

                    {(isLive || isGrace) && (
                      <label className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer">
                        {uploadingExamId === ex.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                        <span>
                          {uploadingExamId === ex.id ? 'Uploading...' : 'Upload Answer PDF'}
                        </span>
                        <input
                          type="file"
                          accept=".pdf"
                          className="hidden"
                          disabled={uploadingExamId === ex.id}
                          onChange={(e) =>
                            handleUploadAnswer(ex.id, e.target.files?.[0] || null)
                          }
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Protected PDF Preview Modal (No Download, Right-Click Blocked) */}
      {previewExam && (() => {
        const endMs = new Date(previewExam.end_time).getTime();
        if (nowMs >= endMs) {
          setPreviewExam(null);
          return null;
        }
        return (
          <div
            className="fixed inset-0 z-50 flex flex-col bg-black/95 p-4"
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0c1322] border border-slate-700 rounded-2xl px-5 py-3 mb-3">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-red-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">{previewExam.title}</h3>
                  <p className="text-[10px] text-slate-400">
                    Protected Preview • Download Disabled
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-sm font-black text-red-400 bg-red-500/10 px-3 py-1 rounded-xl border border-red-500/30">
                  {formatCountdown(endMs - nowMs)}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewExam(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <iframe
              src={`${previewExam.paper_url}#toolbar=0&navpanes=0&scrollbar=1`}
              className="flex-1 w-full rounded-2xl border border-slate-800 bg-white"
              title="Protected Exam Paper"
            />
          </div>
        );
      })()}
    </div>
  );
}
