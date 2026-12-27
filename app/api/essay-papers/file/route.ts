import { NextResponse } from 'next/server';
import {
  PAPER_BUCKET,
  getMimeTypeFromName,
  getPaperTiming,
  getSupabaseAdmin,
  verifyStudentEnrollment,
} from '@/lib/essayPapers';

async function streamPrivateFile(
  filePath: string,
  fileName: string,
  forceInline: boolean
) {
  const supabaseAdmin = getSupabaseAdmin();
  const { data: blob, error } = await supabaseAdmin.storage
    .from(PAPER_BUCKET)
    .download(filePath);

  if (error || !blob) {
    return NextResponse.json(
      { error: `ගොනුව ලබාගත නොහැකි විය: ${error?.message || 'File not found'}` },
      { status: 404 }
    );
  }

  const buffer = await blob.arrayBuffer();
  const contentType = getMimeTypeFromName(fileName, blob.type || 'application/pdf');
  const dispositionType = forceInline ? 'inline' : 'attachment';
  const encodedName = encodeURIComponent(fileName || 'document.pdf');

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `${dispositionType}; filename*=UTF-8''${encodedName}`,
      'Cache-Control': 'private, no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const viewer = req.headers.get('x-viewer') || searchParams.get('viewer') || 'student';
    const paperId = searchParams.get('paperId');
    const submissionId = searchParams.get('submissionId');
    const purpose = searchParams.get('purpose') || 'paper'; // 'paper' | 'my_answer'
    const wantDownload = searchParams.get('download') === '1';

    const supabaseAdmin = getSupabaseAdmin();

    // 1. TEACHER ACCESS
    if (viewer === 'teacher') {
      if (submissionId) {
        const { data: sub, error } = await supabaseAdmin
          .from('essay_submissions')
          .select('answer_file_path, answer_file_name')
          .eq('id', submissionId)
          .maybeSingle();

        if (error || !sub) {
          return NextResponse.json({ error: 'පිළිතුරු පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
        }

        return streamPrivateFile(
          sub.answer_file_path,
          sub.answer_file_name || 'answer-sheet.pdf',
          !wantDownload
        );
      }

      if (paperId) {
        const { data: paper, error } = await supabaseAdmin
          .from('essay_papers')
          .select('file_path, file_name')
          .eq('id', paperId)
          .maybeSingle();

        if (error || !paper) {
          return NextResponse.json({ error: 'ප්‍රශ්න පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
        }

        return streamPrivateFile(
          paper.file_path,
          paper.file_name || 'paper.pdf',
          !wantDownload
        );
      }

      return NextResponse.json({ error: 'paperId හෝ submissionId අවශ්‍යයි.' }, { status: 400 });
    }

    // 2. STUDENT ACCESS (strict time + enrollment + device lock)
    const studentId = req.headers.get('x-student-id') || searchParams.get('studentId');
    const deviceId = req.headers.get('x-device-id') || searchParams.get('deviceId');

    if (!paperId || !studentId) {
      return NextResponse.json({ error: 'paperId සහ studentId අවශ්‍යයි.' }, { status: 400 });
    }

    const { data: paper, error: paperErr } = await supabaseAdmin
      .from('essay_papers')
      .select('*')
      .eq('id', paperId)
      .maybeSingle();

    if (paperErr || !paper) {
      return NextResponse.json({ error: 'ප්‍රශ්න පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
    }

    const access = await verifyStudentEnrollment(studentId, deviceId, paper.course_id);
    if (!access.ok) {
      return NextResponse.json({ error: access.error }, { status: access.status });
    }

    // Student viewing their own submitted answer sheet
    if (purpose === 'my_answer') {
      const { data: sub } = await supabaseAdmin
        .from('essay_submissions')
        .select('answer_file_path, answer_file_name')
        .eq('paper_id', paperId)
        .eq('student_id', studentId)
        .maybeSingle();

      if (!sub) {
        return NextResponse.json({ error: 'ඔබ තවම පිළිතුරු පත්‍රයක් Upload කර නැත.' }, { status: 404 });
      }

      return streamPrivateFile(
        sub.answer_file_path,
        sub.answer_file_name || 'my-answer.pdf',
        !wantDownload
      );
    }

    // Student viewing the Question Paper PDF
    const timing = getPaperTiming(paper);
    if (!timing.canViewPaper) {
      const msg =
        timing.status === 'upcoming'
          ? 'විභාගය ආරම්භ වන තෙක් ප්‍රශ්න පත්‍රය බැලිය නොහැක.'
          : 'විභාග කාලය අවසන් වී ඇති බැවින් ප්‍රශ්න පත්‍රය තවදුරටත් ප්‍රදර්ශනය නොකෙරේ.';
      return NextResponse.json({ error: msg }, { status: 403 });
    }

    // Exam mode: strictly inline preview only (no download disposition)
    const forceInline = paper.mode === 'exam' ? true : !wantDownload;
    return streamPrivateFile(
      paper.file_path,
      paper.file_name || 'paper.pdf',
      forceInline
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
