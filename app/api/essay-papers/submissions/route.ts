import { NextResponse } from 'next/server';
import {
  PAPER_BUCKET,
  getPaperTiming,
  getSupabaseAdmin,
  verifyStudentEnrollment,
} from '@/lib/essayPapers';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
};

// TEACHER: Fetch all submissions + enrolled students for a specific paper
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const paperId = searchParams.get('paperId');

    if (!paperId) {
      return NextResponse.json({ error: 'paperId අවශ්‍යයි.' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: paper, error: paperErr } = await supabaseAdmin
      .from('essay_papers')
      .select('*')
      .eq('id', paperId)
      .maybeSingle();

    if (paperErr || !paper) {
      return NextResponse.json({ error: 'ප්‍රශ්න පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
    }

    const { data: enrollments } = await supabaseAdmin
      .from('enrollments')
      .select('student_id, is_active')
      .eq('course_id', paper.course_id);

    const enrolledIds = (enrollments || [])
      .filter((e) => e.is_active !== false)
      .map((e) => e.student_id);

    const { data: students } = enrolledIds.length
      ? await supabaseAdmin
          .from('students')
          .select('id, full_name, index_number, whatsapp_number, grade')
          .in('id', enrolledIds)
      : { data: [] };

    const studentMap = new Map((students || []).map((s) => [s.id, s]));

    const { data: rawSubs, error: subErr } = await supabaseAdmin
      .from('essay_submissions')
      .select('*')
      .eq('paper_id', paperId)
      .order('submitted_at', { ascending: false });

    if (subErr) {
      return NextResponse.json({ error: subErr.message }, { status: 500 });
    }

    const submittedIds = new Set((rawSubs || []).map((s) => s.student_id));

    const submissions = (rawSubs || []).map((sub) => {
      const st = studentMap.get(sub.student_id) || null;
      return {
        ...sub,
        student: st,
      };
    });

    const notSubmittedStudents = (students || []).filter((s) => !submittedIds.has(s.id));

    return NextResponse.json(
      {
        paper: {
          ...paper,
          timing: getPaperTiming(paper),
        },
        submissions,
        notSubmittedStudents,
        totalEnrolled: (students || []).length,
        serverNow: new Date().toISOString(),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// STUDENT: Save / confirm uploaded answer sheet after uploading to Signed URL
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { paperId, studentId, deviceId, filePath, fileName } = body;

    if (!paperId || !studentId || !filePath) {
      return NextResponse.json(
        { error: 'paperId, studentId සහ filePath අවශ්‍යයි.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();

    if (typeof filePath !== 'string' || !filePath.startsWith(`answers/${paperId}/${studentId}/`)) {
      return NextResponse.json({ error: 'වලංගු නොවන answer file path එකක්.' }, { status: 400 });
    }

    const { data: paper, error: paperErr } = await supabaseAdmin
      .from('essay_papers')
      .select('*')
      .eq('id', paperId)
      .maybeSingle();

    if (paperErr || !paper) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([filePath]);
      return NextResponse.json({ error: 'අදාළ ප්‍රශ්න පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
    }

    const access = await verifyStudentEnrollment(studentId, deviceId || null, paper.course_id);
    if (!access.ok) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([filePath]);
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    // Strict server-time deadline check
    const timing = getPaperTiming(paper);
    if (!timing.canUpload) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([filePath]);
      const msg =
        paper.mode === 'exam' && timing.status === 'upcoming'
          ? 'විභාගය තවම ආරම්භ වී නැත.'
          : 'සබ්මිට් කාල සීමාව අවසන් වී ඇත. ඔබගේ පිළිතුරු පත්‍රය භාරගනු නොලැබේ.';
      return NextResponse.json({ error: msg }, { status: 403 });
    }

    const { data: existing } = await supabaseAdmin
      .from('essay_submissions')
      .select('id, status, answer_file_path')
      .eq('paper_id', paperId)
      .eq('student_id', studentId)
      .maybeSingle();

    if (existing?.status === 'Graded') {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([filePath]);
      return NextResponse.json(
        { error: 'ගුරුතුමා දැනටමත් ලකුණු දී ඇති නිසා නැවත Upload කළ නොහැක.' },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();

    const { data: saved, error: upsertErr } = await supabaseAdmin
      .from('essay_submissions')
      .upsert(
        {
          paper_id: paperId,
          student_id: studentId,
          answer_file_path: filePath,
          answer_file_name: fileName || 'answer-sheet.pdf',
          submitted_at: nowIso,
          status: 'Submitted',
        },
        { onConflict: 'paper_id,student_id' }
      )
      .select('id, paper_id, answer_file_name, submitted_at, marks, remarks, status, graded_at')
      .single();

    if (upsertErr) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([filePath]);
      return NextResponse.json({ error: upsertErr.message }, { status: 500 });
    }

    // Delete replaced file from storage if re-uploading before deadline
    if (existing?.answer_file_path && existing.answer_file_path !== filePath) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([existing.answer_file_path]);
    }

    return NextResponse.json({ success: true, submission: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// TEACHER: Grade a submission (marks + remarks)
export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { submissionId, marks, remarks } = body;

    if (!submissionId) {
      return NextResponse.json({ error: 'submissionId අවශ්‍යයි.' }, { status: 400 });
    }

    const numericMarks = Number(marks);
    if (!Number.isFinite(numericMarks) || numericMarks < 0) {
      return NextResponse.json({ error: 'වලංගු ලකුණක් (0 හෝ ඊට වැඩි අගයක්) ඇතුළත් කරන්න.' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: sub, error: subErr } = await supabaseAdmin
      .from('essay_submissions')
      .select('id, paper_id')
      .eq('id', submissionId)
      .maybeSingle();

    if (subErr || !sub) {
      return NextResponse.json({ error: 'පිළිතුරු පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
    }

    const { data: paper } = await supabaseAdmin
      .from('essay_papers')
      .select('total_marks')
      .eq('id', sub.paper_id)
      .maybeSingle();

    const maxMarks = Number(paper?.total_marks || 100);
    if (numericMarks > maxMarks) {
      return NextResponse.json(
        { error: `ලකුණු ප්‍රමාණය මුළු ලකුණු (${maxMarks}) ට වඩා වැඩි විය නොහැක.` },
        { status: 400 }
      );
    }

    const { data: updated, error: updErr } = await supabaseAdmin
      .from('essay_submissions')
      .update({
        marks: numericMarks,
        remarks: typeof remarks === 'string' ? remarks.trim() : null,
        status: 'Graded',
        graded_at: new Date().toISOString(),
      })
      .eq('id', submissionId)
      .select()
      .single();

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, submission: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
