import { NextResponse } from 'next/server';
import {
  PAPER_BUCKET,
  MAX_ANSWER_FILE_BYTES,
  MAX_PAPER_FILE_BYTES,
  getSupabaseAdmin,
  getPaperTiming,
  isAllowedAnswerFile,
  isPdfFile,
  sanitizeFileName,
  verifyStudentEnrollment,
} from '@/lib/essayPapers';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { kind, courseId, paperId, studentId, deviceId, fileName, contentType, fileSize } = body;

    if (!fileName || typeof fileName !== 'string') {
      return NextResponse.json({ error: 'ගොනුවේ නම (fileName) අවශ්‍යයි.' }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    // 1. Teacher uploading Question Paper PDF
    if (kind === 'paper') {
      if (!courseId) {
        return NextResponse.json({ error: 'courseId අවශ්‍යයි.' }, { status: 400 });
      }
      if (!isPdfFile(fileName, contentType)) {
        return NextResponse.json({ error: 'ප්‍රශ්න පත්‍රය සඳහා PDF ගොනුවක් පමණක් Upload කරන්න.' }, { status: 400 });
      }
      if (fileSize && Number(fileSize) > MAX_PAPER_FILE_BYTES) {
        return NextResponse.json({ error: 'PDF ගොනුව 30 MB ට වඩා කුඩා විය යුතුයි.' }, { status: 400 });
      }

      const safeName = sanitizeFileName(fileName);
      const storagePath = `papers/${courseId}/${Date.now()}_${safeName}`;

      const { data, error } = await supabaseAdmin.storage
        .from(PAPER_BUCKET)
        .createSignedUploadUrl(storagePath);

      if (error || !data) {
        return NextResponse.json(
          { error: `Upload URL සෑදීමට නොහැකි විය: ${error?.message || 'Storage error'}` },
          { status: 500 }
        );
      }

      return NextResponse.json({
        path: data.path,
        token: data.token,
        signedUrl: data.signedUrl,
      });
    }

    // 2. Student uploading Answer Sheet (PDF / Image)
    if (kind === 'answer') {
      if (!paperId || !studentId) {
        return NextResponse.json({ error: 'paperId සහ studentId අවශ්‍යයි.' }, { status: 400 });
      }
      if (!isAllowedAnswerFile(fileName, contentType)) {
        return NextResponse.json(
          { error: 'පිළිතුරු පත්‍රය සඳහා PDF, JPG, PNG හෝ WEBP ගොනුවක් පමණක් Upload කරන්න.' },
          { status: 400 }
        );
      }
      if (fileSize && Number(fileSize) > MAX_ANSWER_FILE_BYTES) {
        return NextResponse.json({ error: 'පිළිතුරු ගොනුව 25 MB ට වඩා කුඩා විය යුතුයි.' }, { status: 400 });
      }

      const { data: paper, error: paperErr } = await supabaseAdmin
        .from('essay_papers')
        .select('*')
        .eq('id', paperId)
        .maybeSingle();

      if (paperErr || !paper) {
        return NextResponse.json({ error: 'අදාළ ප්‍රශ්න පත්‍රය හමුවූයේ නැත.' }, { status: 404 });
      }

      const access = await verifyStudentEnrollment(studentId, deviceId || null, paper.course_id);
      if (!access.ok) {
        return NextResponse.json({ error: access.error }, { status: access.status });
      }

      const { data: existingSub } = await supabaseAdmin
        .from('essay_submissions')
        .select('id, status')
        .eq('paper_id', paperId)
        .eq('student_id', studentId)
        .maybeSingle();

      if (existingSub?.status === 'Graded') {
        return NextResponse.json(
          { error: 'ගුරුතුමා දැනටමත් මෙම පිළිතුරු පත්‍රය ලකුණු කර ඇති නිසා නැවත Upload කළ නොහැක.' },
          { status: 400 }
        );
      }

      const timing = getPaperTiming(paper);
      if (!timing.canUpload) {
        const msg =
          paper.mode === 'exam' && timing.status === 'upcoming'
            ? 'විභාගය තවම ආරම්භ වී නැත.'
            : 'Upload කිරීමේ කාල සීමාව අවසන් වී ඇත. තවදුරටත් පිළිතුරු භාරගනු නොලැබේ.';
        return NextResponse.json({ error: msg }, { status: 403 });
      }

      const safeName = sanitizeFileName(fileName);
      const storagePath = `answers/${paperId}/${studentId}/${Date.now()}_${safeName}`;

      const { data, error } = await supabaseAdmin.storage
        .from(PAPER_BUCKET)
        .createSignedUploadUrl(storagePath);

      if (error || !data) {
        return NextResponse.json(
          { error: `Upload URL සෑදීමට නොහැකි විය: ${error?.message || 'Storage error'}` },
          { status: 500 }
        );
      }

      return NextResponse.json({
        path: data.path,
        token: data.token,
        signedUrl: data.signedUrl,
      });
    }

    return NextResponse.json({ error: 'වලංගු නොවන upload kind එකක්.' }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
