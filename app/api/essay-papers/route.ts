import { NextResponse } from 'next/server';
import {
  PAPER_BUCKET,
  getSupabaseAdmin,
  getPaperTiming,
  verifyStudentEnrollment,
} from '@/lib/essayPapers';

const NO_STORE_HEADERS = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate',
};

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const viewer = searchParams.get('viewer') || 'student';
    const studentId = req.headers.get('x-student-id') || searchParams.get('studentId');
    const deviceId = req.headers.get('x-device-id') || searchParams.get('deviceId');

    if (!courseId) {
      return NextResponse.json({ error: 'courseId අවශ්‍යයි.' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const nowMs = Date.now();
    const serverNow = new Date(nowMs).toISOString();

    // TEACHER VIEW
    if (viewer === 'teacher') {
      const { data: papers, error } = await supabaseAdmin
        .from('essay_papers')
        .select('*')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const paperIds = (papers || []).map((p) => p.id);
      const countMap: Record<string, { submitted: number; graded: number }> = {};

      if (paperIds.length > 0) {
        const { data: subs } = await supabaseAdmin
          .from('essay_submissions')
          .select('paper_id, status')
          .in('paper_id', paperIds);

        (subs || []).forEach((s) => {
          if (!countMap[s.paper_id]) {
            countMap[s.paper_id] = { submitted: 0, graded: 0 };
          }
          countMap[s.paper_id].submitted += 1;
          if (s.status === 'Graded') {
            countMap[s.paper_id].graded += 1;
          }
        });
      }

      const enriched = (papers || []).map((p) => ({
        ...p,
        timing: getPaperTiming(p, nowMs),
        submission_count: countMap[p.id]?.submitted || 0,
        graded_count: countMap[p.id]?.graded || 0,
      }));

      return NextResponse.json({ papers: enriched, serverNow }, { headers: NO_STORE_HEADERS });
    }

    // STUDENT VIEW (file_path is strictly excluded from response)
    if (!studentId) {
      return NextResponse.json({ error: 'studentId අවශ්‍යයි.' }, { status: 401 });
    }

    const access = await verifyStudentEnrollment(studentId, deviceId, courseId);
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    const { data: papers, error } = await supabaseAdmin
      .from('essay_papers')
      .select(
        'id, course_id, title, description, paper_category, mode, file_name, total_marks, due_at, start_at, duration_minutes, upload_grace_minutes, enable_watermark, created_at'
      )
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const paperIds = (papers || []).map((p) => p.id);
    const subMap: Record<string, {
      id: string;
      paper_id: string;
      answer_file_name: string | null;
      submitted_at: string;
      marks: number | null;
      remarks: string | null;
      status: string;
      graded_at: string | null;
    }> = {};

    if (paperIds.length > 0) {
      const { data: mySubs } = await supabaseAdmin
        .from('essay_submissions')
        .select('id, paper_id, answer_file_name, submitted_at, marks, remarks, status, graded_at')
        .eq('student_id', studentId)
        .in('paper_id', paperIds);

      (mySubs || []).forEach((s) => {
        subMap[s.paper_id] = s;
      });
    }

    const enriched = (papers || []).map((p) => ({
      ...p,
      timing: getPaperTiming(p, nowMs),
      submission: subMap[p.id] || null,
    }));

    return NextResponse.json({ papers: enriched, serverNow }, { headers: NO_STORE_HEADERS });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      courseId,
      title,
      description,
      paperCategory,
      mode,
      filePath,
      fileName,
      totalMarks,
      dueAt,
      startAt,
      durationMinutes,
      uploadGraceMinutes,
      enableWatermark,
    } = body;

    if (!courseId || !title?.trim() || !filePath) {
      return NextResponse.json(
        { error: 'පන්තිය, මාතෘකාව සහ PDF ගොනුව අනිවාර්යයි.' },
        { status: 400 }
      );
    }

    if (mode !== 'assignment' && mode !== 'exam') {
      return NextResponse.json({ error: 'වලංගු නොවන mode එකක් (assignment හෝ exam විය යුතුයි).' }, { status: 400 });
    }

    if (typeof filePath !== 'string' || !filePath.startsWith(`papers/${courseId}/`)) {
      return NextResponse.json({ error: 'වලංගු නොවන file path එකක්.' }, { status: 400 });
    }

    let dueIso: string | null = null;
    let startIso: string | null = null;
    let durationVal: number | null = null;
    const graceVal = Math.min(120, Math.max(1, Number(uploadGraceMinutes) || 15));

    if (mode === 'assignment') {
      const parsedDue = dueAt ? new Date(dueAt) : null;
      if (!parsedDue || Number.isNaN(parsedDue.getTime())) {
        return NextResponse.json({ error: 'Assignment සඳහා වලංගු Deadline වේලාවක් තෝරන්න.' }, { status: 400 });
      }
      dueIso = parsedDue.toISOString();
    } else {
      const parsedStart = startAt ? new Date(startAt) : null;
      if (!parsedStart || Number.isNaN(parsedStart.getTime())) {
        return NextResponse.json({ error: 'Exam සඳහා වලංගු ආරම්භක වේලාවක් (Start Time) තෝරන්න.' }, { status: 400 });
      }
      const dur = Number(durationMinutes);
      if (!Number.isFinite(dur) || dur < 1 || dur > 720) {
        return NextResponse.json({ error: 'Exam කාලය විනාඩි 1ත් 720ත් අතර විය යුතුයි.' }, { status: 400 });
      }
      startIso = parsedStart.toISOString();
      durationVal = Math.round(dur);
    }

    const totalMarksVal = Math.max(1, Number(totalMarks) || 100);
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
      .from('essay_papers')
      .insert([
        {
          course_id: courseId,
          title: title.trim(),
          description: description?.trim() || null,
          paper_category: paperCategory?.trim() || 'Structured Essay',
          mode,
          file_path: filePath,
          file_name: fileName || 'paper.pdf',
          total_marks: totalMarksVal,
          due_at: dueIso,
          start_at: startIso,
          duration_minutes: durationVal,
          upload_grace_minutes: graceVal,
          enable_watermark: enableWatermark !== false,
        },
      ])
      .select()
      .single();

    if (error) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove([filePath]);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, paper: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const paperId = searchParams.get('paperId');

    if (!paperId) {
      return NextResponse.json({ error: 'paperId අවශ්‍යයි.' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: paper, error: fetchErr } = await supabaseAdmin
      .from('essay_papers')
      .select('id, file_path')
      .eq('id', paperId)
      .maybeSingle();

    if (fetchErr || !paper) {
      return NextResponse.json({ error: 'ප්‍රශ්න පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
    }

    const { data: subs } = await supabaseAdmin
      .from('essay_submissions')
      .select('answer_file_path')
      .eq('paper_id', paperId);

    const filesToDelete = [
      paper.file_path,
      ...(subs || []).map((s) => s.answer_file_path).filter(Boolean),
    ];

    const { error: delErr } = await supabaseAdmin
      .from('essay_papers')
      .delete()
      .eq('id', paperId);

    if (delErr) {
      return NextResponse.json({ error: delErr.message }, { status: 500 });
    }

    if (filesToDelete.length > 0) {
      await supabaseAdmin.storage.from(PAPER_BUCKET).remove(filesToDelete);
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
