'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Users, Plus, Trash2, Calendar, Award, Printer,
  Search, CheckCircle2, XCircle, Loader2, ClipboardList,
  FileSpreadsheet, Send, ExternalLink, QrCode, Zap, Camera, UserX, MessageSquare
} from 'lucide-react';

type Lang = 'en' | 'ta';

interface PhysicalClassTabProps {
  lang: Lang;
  course?: any;
  students?: any[];
  onRefreshCourse?: () => Promise<void> | void;
}

const TAMIL_SHORT_MONTHS = [
  'ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'
];

const TEXT = {
  en: {
    headerTitle: 'Physical Class Students & Manual Reports',
    headerDesc: 'Add physical class students, mark fast QR/ID attendance & paper marks, and share visual Parent Reports via WhatsApp.',
    addStudentTitle: 'Add Physical Class Student',
    fullName: 'Student Full Name',
    fullNamePh: 'e.g. Kavishka Perera',
    indexNo: 'Student ID / Index No',
    indexNoPh: 'e.g. PHY-101 (Auto if blank)',
    className: 'Selected Physical Class / Batch',
    classNamePh: 'Select a class from top dropdown',
    whatsapp: 'Parent / Student Phone (SMS & WA)',
    whatsappPh: '0771234567',
    addStudentBtn: 'Register Physical Student',
    addingBtn: 'Adding...',
    directoryTitle: 'Physical Students List',
    searchPh: 'Search by name or ID...',
    noStudents: 'No physical students registered in this class yet.',
    selectPromptTitle: 'Select a Physical Student',
    selectPromptDesc: 'Click on a student from the left list to enter exam/paper marks, view attendance logs, and send their Visual Progress Report.',
    previewReportBtn: 'Preview Report',
    downloadPdfBtn: 'Print / Save PDF',
    sendWhatsappBtn: 'Send via WhatsApp',
    noWhatsappAlert: 'No valid WhatsApp number saved for this student.',
    totalClassesCard: 'Classes Attended',
    totalExamsCard: 'Papers / Exams',
    overallAvgCard: 'Overall Average',
    daysUnit: 'Days',

    // Fast Attendance & QR Check-in
    fastAttTitle: 'Fast Class Attendance (QR Scan & Quick ID Check-in)',
    fastAttDesc: 'Set today’s date & lesson topic once, then scan Student QR cards or type Student ID + Enter to mark Present instantly.',
    autoSmsLabel: 'Auto Parent SMS',
    sessionDateLabel: 'Session Date',
    sessionTopicLabel: 'Today’s Lesson / Topic',
    sessionTopicPh: 'e.g. Mechanics - Past Paper 04',
    quickIdLabel: 'Quick Student ID / Barcode Scanner Input',
    quickIdPh: 'Type ID (e.g. PHY-101 or 101) & press Enter...',
    markPresentBtn: 'Mark Present',
    scanQrCamBtn: 'Scan QR (Camera)',
    stopCamBtn: 'Stop Camera',
    markRestAbsentBtn: 'Mark Remaining Absent',
    printQrCardBtn: 'QR Card',
    topicRequiredAlert: 'Please enter Today’s Lesson / Topic first before marking attendance.',
    studentNotFoundMsg: (q: string) => `No student found matching "${q}" in this class.`,
    alreadyMarkedMsg: (name: string, id: string) => `${name} (${id}) is already marked Present for this date!`,
    markedPresentMsg: (name: string, id: string, smsNote: string) =>
      `✅ ${name} (${id}) marked PRESENT!${smsNote}`,
    confirmMarkRestAbsent: (count: number) =>
      `Mark remaining ${count} unmarked student(s) as ABSENT for this session?`,
    markedRestAbsentDone: (count: number, smsNote: string) =>
      `Marked ${count} remaining student(s) as Absent.${smsNote}`,
    noUnmarkedLeft: 'All students in this class already have an attendance record for this date!',
    camNotSupported:
      'Live camera QR scanning is supported on Chrome/Android/Edge browsers. On iPhone/Mac Safari, you can use the Quick ID box or a USB QR scanner.',

    // Attendance History
    attHistoryTitle: 'Recorded Attendance Logs',
    noAttLogs: 'No attendance recorded yet.',
    present: 'Present',
    absent: 'Absent',

    // Marks Form & List
    marksSectionTitle: 'Exam & Past Paper Marks Entry',
    marksSectionDesc: 'Enter exam or past paper scores along with personalized teacher remarks for the Parent Report.',
    examTitle: 'Exam / Past Paper Title',
    examTitlePh: 'e.g. Term 01 Paper / Past Paper 2024 / Unit Test 03',
    examDate: 'Exam Date',
    marksObtained: 'Marks Obtained',
    totalMarks: 'Total Marks',
    teacherRemark: 'Teacher Remark (Shown in Parent Report)',
    teacherRemarkPh: 'e.g. Very good improvement in structured questions. Focus more on MCQ timing.',
    saveMarksBtn: 'Save Exam / Paper Marks',
    savingMarksBtn: 'Saving Marks...',
    marksHistoryTitle: 'Recorded Exam & Past Paper Marks',
    noMarksLogs: 'No exam or past paper marks recorded yet.',

    confirmDeleteStudent: (name: string) => `Delete physical student "${name}" and all their attendance & marks?`,
    allowPopups: 'Please allow pop-ups in your browser to download/print the PDF report.',

    // PDF Labels
    pdfSubtitle: 'Official Physical Class Progress Report • Education changes the world',
    pdfIssuedDate: 'Issued Date:',
    pdfClass: 'Class:',
    pdfStudentName: 'STUDENT NAME',
    pdfIndexNumber: 'STUDENT ID',
    pdfContactWhatsapp: 'CONTACT / WHATSAPP',
    pdfVerifiedSessionsTitle: 'Classes Attended',
    pdfSessionsUnit: 'Sessions',
    pdfExamsCompletedTitle: 'Exams & Papers Completed',
    pdfAssessmentsUnit: 'Papers',
    pdfOverallAvgTitle: 'Overall Exam Average',
    pdfMonthlyComparisonTitle: 'Month-over-Month Development Comparison',
    pdfAttendanceDev: 'Attendance Development',
    pdfExamScoreDev: 'Exam Score Development',
    pdfDaysUnit: 'days',
    pdfImprovedUp: 'Improved ↑',
    pdfConsistentRight: 'Consistent →',
    pdfLowerDown: 'Lower ↓',
    pdfSteadyRight: 'Steady →',
    pdfDropDown: 'Drop ↓',
    pdfChartTitle: 'Exam & Paper Performance Chart',
    pdfNoChartScores: 'No exam scores available to chart yet.',
    pdfMarksTableTitle: 'Exam Marks & Teacher Remarks',
    pdfColExamTitle: 'Exam / Paper Title',
    pdfColDate: 'Date',
    pdfColMarks: 'Marks',
    pdfColPct: 'Percentage',
    pdfColRemark: 'Teacher Remark',
    pdfNoExamsRow: 'No exam marks recorded yet.',
    pdfAttTableTitle: 'Physical Class Attendance Log',
    pdfColTopic: 'Lesson / Topic',
    pdfColStatus: 'Status',
    pdfNoAttRow: 'No attendance logs recorded yet.',
    pdfFooterPortal: 'Science Hub - Jaffna • Official Physical Class Record',
    pdfTeacherSig: 'Class Teacher Signature'
  },
  ta: {
    headerTitle: 'நேரடி வகுப்பு (Physical Class) மாணவர்கள் & அறிக்கைகள்',
    headerDesc: 'நேரடி வகுப்பு மாணவர்களைச் சேர்த்து, QR/ID மூலம் வருகை மற்றும் பரீட்சைப் புள்ளிகளை உள்ளிட்டு WhatsApp மூலம் அறிக்கையை அனுப்பவும்.',
    addStudentTitle: 'நேரடி வகுப்பு மாணவரைச் சேர்',
    fullName: 'மாணவர் முழுப் பெயர்',
    fullNamePh: 'உதா: கவிஷ்க பெரேரா',
    indexNo: 'மாணவர் ஐடி / சுட்டெண்',
    indexNoPh: 'உதா: PHY-101 (தானாக உருவாக்க காலியாக விடவும்)',
    className: 'தேர்ந்தெடுக்கப்பட்ட நேரடி வகுப்பு',
    classNamePh: 'மேலே உள்ள பட்டியலில் வகுப்பைத் தேர்ந்தெடுக்கவும்',
    whatsapp: 'பெற்றோர் / மாணவர் இலக்கம் (SMS & WA)',
    whatsappPh: '0771234567',
    addStudentBtn: 'மாணவரைப் பதிவு செய்',
    addingBtn: 'சேர்க்கப்படுகிறது...',
    directoryTitle: 'நேரடி வகுப்பு மாணவர்கள்',
    searchPh: 'பெயர் அல்லது ஐடி மூலம் தேடு...',
    noStudents: 'இந்த வகுப்பில் இதுவரை மாணவர்கள் எவரும் பதிவு செய்யப்படவில்லை.',
    selectPromptTitle: 'ஒரு மாணவரைத் தேர்ந்தெடுக்கவும்',
    selectPromptDesc: 'பரீட்சைப் புள்ளிகள், வருகை விபரங்கள் மற்றும் பெற்றோர் அறிக்கையை அனுப்ப இடதுபுறப் பட்டியலில் உள்ள மாணவரைக் கிளிக் செய்யவும்.',
    previewReportBtn: 'அறிக்கையைப் பார்',
    downloadPdfBtn: 'PDF அச்சிடு / சேமி',
    sendWhatsappBtn: 'WhatsApp இல் அனுப்பு',
    noWhatsappAlert: 'இந்த மாணவருக்கு சரியான WhatsApp இலக்கம் பதிவு செய்யப்படவில்லை.',
    totalClassesCard: 'வகுப்பு வருகை',
    totalExamsCard: 'பரீட்சைகள் / வினாத்தாள்கள்',
    overallAvgCard: 'மொத்த சராசரி',
    daysUnit: 'நாட்கள்',

    // Fast Attendance & QR Check-in
    fastAttTitle: 'விரைவு வருகைப் பதிவு (QR Scan & Quick ID Check-in)',
    fastAttDesc: 'இன்றைய திகதி மற்றும் பாடத் தலைப்பை ஒருமுறை உள்ளிட்டு, மாணவர் QR அட்டையை ஸ்கேன் செய்யவும் அல்லது ID ஐ உள்ளிட்டு Enter அழுத்தவும்.',
    autoSmsLabel: 'Auto Parent SMS',
    sessionDateLabel: 'வகுப்புத் திகதி',
    sessionTopicLabel: 'இன்றைய பாடம் / தலைப்பு',
    sessionTopicPh: 'உதா: பொறியியல் - வினாத்தாள் 04',
    quickIdLabel: 'மாணவர் ID / Barcode Scanner உள்ளீடு',
    quickIdPh: 'ID ஐ உள்ளிட்டு Enter அழுத்தவும் (உதா: PHY-101)...',
    markPresentBtn: 'சமூகம் (Present)',
    scanQrCamBtn: 'QR ஸ்கேன் (Camera)',
    stopCamBtn: 'கெமராவை நிறுத்து',
    markRestAbsentBtn: 'மற்றவர்களை Absent ஆக்கு',
    printQrCardBtn: 'QR அட்டை',
    topicRequiredAlert: 'வருகை பதிவு செய்வதற்கு முன் இன்றைய பாடம் / தலைப்பை உள்ளிடவும்.',
    studentNotFoundMsg: (q: string) => `"${q}" என்ற ஐடி கொண்ட மாணவர் இந்த வகுப்பில் இல்லை.`,
    alreadyMarkedMsg: (name: string, id: string) => `${name} (${id}) ஏற்கனவே இன்றைய வருகையில் பதிவு செய்யப்பட்டுள்ளார்!`,
    markedPresentMsg: (name: string, id: string, smsNote: string) =>
      `✅ ${name} (${id}) - சமூகம் (PRESENT) பதிவு செய்யப்பட்டது!${smsNote}`,
    confirmMarkRestAbsent: (count: number) =>
      `வருகை பதிவு செய்யப்படாத மீதமுள்ள ${count} மாணவர்களையும் சமூகமில்லை (ABSENT) எனப் பதிவு செய்யவா?`,
    markedRestAbsentDone: (count: number, smsNote: string) =>
      `மீதமுள்ள ${count} மாணவர்கள் Absent எனப் பதிவு செய்யப்பட்டனர்.${smsNote}`,
    noUnmarkedLeft: 'இந்த வகுப்பில் உள்ள அனைத்து மாணவர்களுக்கும் இன்றைய வருகை ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது!',
    camNotSupported:
      'கெமரா QR ஸ்கேனர் Chrome/Android உலாவிகளில் நேரடியாக இயங்கும். மற்ற சாதனங்களில் Quick ID உள்ளீட்டைப் பயன்படுத்தலாம்.',

    // Attendance History
    attHistoryTitle: 'பதிவு செய்யப்பட்ட வருகை விபரம்',
    noAttLogs: 'இதுவரை வருகைப் பதிவுகள் எதுவும் இல்லை.',
    present: 'சமூகம் (Present)',
    absent: 'சமூகமில்லை (Absent)',

    // Marks Form & List
    marksSectionTitle: 'பரீட்சை & கடந்தகால வினாத்தாள் புள்ளிகள் உள்ளீடு',
    marksSectionDesc: 'பெற்றோர் அறிக்கையில் இடம்பெற வேண்டிய பரீட்சைப் புள்ளிகள் மற்றும் ஆசிரியர் கருத்துக்களை உள்ளிடவும்.',
    examTitle: 'பரீட்சை / வினாத்தாள் தலைப்பு',
    examTitlePh: 'உதா: தவணை 01 பரீட்சை / கடந்தகால வினாத்தாள் 2024',
    examDate: 'பரீட்சைத் திகதி',
    marksObtained: 'பெற்ற புள்ளிகள்',
    totalMarks: 'மொத்தப் புள்ளிகள்',
    teacherRemark: 'ஆசிரியர் கருத்து (பெற்றோர் அறிக்கையில் இடம்பெறும்)',
    teacherRemarkPh: 'உதா: கட்டமைப்பு வினாக்களில் நல்ல முன்னேற்றம்.',
    saveMarksBtn: 'பரீட்சைப் புள்ளிகளைச் சேமி',
    savingMarksBtn: 'சேமிக்கப்படுகிறது...',
    marksHistoryTitle: 'பதிவு செய்யப்பட்ட பரீட்சை & வினாத்தாள் புள்ளிகள்',
    noMarksLogs: 'இதுவரை பரீட்சைப் புள்ளிகள் எதுவும் இல்லை.',

    confirmDeleteStudent: (name: string) => `"${name}" என்ற மாணவரையும் அவரது அனைத்து வருகை மற்றும் புள்ளிகளையும் நீக்க விரும்புகிறீர்களா?`,
    allowPopups: 'PDF அறிக்கையைப் பதிவிறக்க / அச்சிட உங்கள் உலாவியில் Pop-ups அனுமதிக்கவும்.',

    // PDF Labels
    pdfSubtitle: 'உத்தியோகபூர்வ நேரடி வகுப்பு முன்னேற்ற அறிக்கை • கல்வி உலகை மாற்றும்',
    pdfIssuedDate: 'வெளியிடப்பட்ட திகதி:',
    pdfClass: 'வகுப்பு:',
    pdfStudentName: 'மாணவர் பெயர்',
    pdfIndexNumber: 'மாணவர் ஐடி',
    pdfContactWhatsapp: 'தொடர்பு / WHATSAPP',
    pdfVerifiedSessionsTitle: 'கலந்துகொண்ட வகுப்புகள்',
    pdfSessionsUnit: 'வகுப்புகள்',
    pdfExamsCompletedTitle: 'முடிக்கப்பட்ட பரீட்சைகள்',
    pdfAssessmentsUnit: 'பரீட்சைகள்',
    pdfOverallAvgTitle: 'மொத்தப் பரீட்சை சராசரி',
    pdfMonthlyComparisonTitle: 'மாதாந்த முன்னேற்ற ஒப்பீடு',
    pdfAttendanceDev: 'வருகை முன்னேற்றம்',
    pdfExamScoreDev: 'பரீட்சைப் புள்ளி முன்னேற்றம்',
    pdfDaysUnit: 'நாட்கள்',
    pdfImprovedUp: 'முன்னேற்றம் ↑',
    pdfConsistentRight: 'சீரானது →',
    pdfLowerDown: 'குறைவு ↓',
    pdfSteadyRight: 'நிலையானது →',
    pdfDropDown: 'குறைவு ↓',
    pdfChartTitle: 'பரீட்சை & வினாத்தாள் செயற்றிறன் வரைபடம்',
    pdfNoChartScores: 'வரைபடம் வரைய இன்னும் பரீட்சைப் புள்ளிகள் இல்லை.',
    pdfMarksTableTitle: 'பரீட்சைப் புள்ளிகள் & ஆசிரியர் கருத்துக்கள்',
    pdfColExamTitle: 'பரீட்சை / வினாத்தாள்',
    pdfColDate: 'திகதி',
    pdfColMarks: 'புள்ளிகள்',
    pdfColPct: 'சதவீதம்',
    pdfColRemark: 'ஆசிரியர் கருத்து',
    pdfNoExamsRow: 'இதுவரை பரீட்சைப் புள்ளிகள் எதுவும் பதிவு செய்யப்படவில்லை.',
    pdfAttTableTitle: 'நேரடி வகுப்பு வருகைப் பதிவு',
    pdfColTopic: 'பாடம் / தலைப்பு',
    pdfColStatus: 'நிலை',
    pdfNoAttRow: 'இதுவரை வருகைப் பதிவுகள் எதுவும் இல்லை.',
    pdfFooterPortal: 'Science Hub - Jaffna • உத்தியோகபூர்வ நேரடி வகுப்புப் பதிவு',
    pdfTeacherSig: 'வகுப்பு ஆசிரியர் கையொப்பம்'
  }
} as const;

function formatShortMonthLabel(date: Date, lang: Lang): string {
  if (lang === 'ta') {
    return `${TAMIL_SHORT_MONTHS[date.getMonth()] || ''} ${date.getFullYear()}`;
  }
  return date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatSriLankaWhatsAppNumber(raw: string): string | null {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits || digits.length < 9) return null;
  if (digits.startsWith('94')) return digits;
  if (digits.startsWith('0')) return `94${digits.slice(1)}`;
  return `94${digits}`;
}

export default function PhysicalClassTab({
  lang,
  course,
  students: _initialStudents,
  onRefreshCourse
}: PhysicalClassTabProps) {
  const t = TEXT[lang];
  const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });

  const [students, setStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);

  // Auto SMS Toggle
  const [autoSmsEnabled, setAutoSmsEnabled] = useState(true);

  // Fast Check-in & QR Scanner State
  const [sessionDate, setSessionDate] = useState(todayIso);
  const [sessionTopic, setSessionTopic] = useState('');
  const [quickIdInput, setQuickIdInput] = useState('');
  const [isQuickMarking, setIsQuickMarking] = useState(false);
  const [quickStatusBanner, setQuickStatusBanner] = useState<{
    type: 'success' | 'warn' | 'error';
    text: string;
  } | null>(null);
  const [todayMarkedIds, setTodayMarkedIds] = useState<Set<string>>(new Set());

  // Camera Scanner State
  const [isScanningCam, setIsScanningCam] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scanIntervalRef = useRef<any>(null);
  const lastScannedCodeRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const quickInputRef = useRef<HTMLInputElement | null>(null);

  // Add Student Form
  const [fullName, setFullName] = useState('');
  const [indexNumber, setIndexNumber] = useState('');
  const [className, setClassName] = useState(course?.title || '');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [isAddingStudent, setIsAddingStudent] = useState(false);

  // Selected Student Records
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [marksLogs, setMarksLogs] = useState<any[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  // Add Marks Form
  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState(todayIso);
  const [marksObtained, setMarksObtained] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [teacherRemark, setTeacherRemark] = useState('');
  const [isSavingMarks, setIsSavingMarks] = useState(false);

  useEffect(() => {
    stopCameraScanner();
    setClassName(course?.title || '');
    setSelectedStudent(null);
    setAttendanceLogs([]);
    setMarksLogs([]);
    setSearchQuery('');
    setQuickStatusBanner(null);
    fetchPhysicalStudents();
  }, [course?.id, course?.title]);

  useEffect(() => {
    if (students.length > 0 && sessionDate) {
      fetchSessionMarkedStudents(students, sessionDate);
    } else {
      setTodayMarkedIds(new Set());
    }
  }, [students, sessionDate]);

  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, []);

  const fetchPhysicalStudents = async () => {
    setLoadingStudents(true);
    let query = supabase
      .from('physical_students')
      .select('*')
      .order('created_at', { ascending: false });

    if (course?.title) {
      query = query.eq('class_name', course.title.trim());
    }

    const { data } = await query;
    if (data) setStudents(data);
    setLoadingStudents(false);
  };

  const fetchSessionMarkedStudents = async (classStudents: any[], dateStr: string) => {
    const ids = classStudents.map((s) => s.id);
    if (ids.length === 0) return;

    const { data } = await supabase
      .from('physical_attendance')
      .select('student_id')
      .in('student_id', ids)
      .eq('attendance_date', dateStr);

    if (data) {
      setTodayMarkedIds(new Set(data.map((row) => row.student_id)));
    }
  };

  const playBeep = (success = true) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = success ? 880 : 320;
      gain.gain.value = 0.12;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (success ? 0.12 : 0.25));
    } catch {
      // Ignore audio restriction if not interacted
    }
  };

  // Send SMS via Next.js Serverless API Route (/api/send-sms)
  const triggerParentSms = async (
    recipients: Array<{ phone: string; message: string; studentName?: string }>
  ): Promise<string> => {
    if (!autoSmsEnabled || recipients.length === 0) return '';

    try {
      const res = await fetch('/api/send-sms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipients })
      });
      const json = await res.json();
      if (json?.ok && json.sentCount > 0) {
        return ` | 📩 Parent SMS Sent (${json.sentCount})`;
      }
      if (json?.errors?.length > 0) {
        return ` | ⚠️ SMS Error: ${json.errors[0]}`;
      }
      return ' | ⚠️ No valid phone for SMS';
    } catch {
      return ' | ⚠️ SMS Network Error';
    }
  };

  const processQuickCheckIn = async (rawCode: string) => {
    const clean = rawCode.trim();
    if (!clean) return;

    if (!sessionTopic.trim()) {
      setQuickStatusBanner({ type: 'warn', text: t.topicRequiredAlert });
      playBeep(false);
      return;
    }

    const lower = clean.toLowerCase();
    const matchedStudent =
      students.find((s) => s.index_number?.toLowerCase() === lower) ||
      students.find((s) => s.index_number?.toLowerCase().endsWith(`-${lower}`)) ||
      students.find((s) => s.full_name?.toLowerCase() === lower);

    if (!matchedStudent) {
      setQuickStatusBanner({ type: 'error', text: t.studentNotFoundMsg(clean) });
      playBeep(false);
      return;
    }

    if (todayMarkedIds.has(matchedStudent.id)) {
      setQuickStatusBanner({
        type: 'warn',
        text: t.alreadyMarkedMsg(matchedStudent.full_name, matchedStudent.index_number)
      });
      playBeep(false);
      return;
    }

    setIsQuickMarking(true);
    const { data, error } = await supabase
      .from('physical_attendance')
      .insert([{
        student_id: matchedStudent.id,
        class_topic: sessionTopic.trim(),
        attendance_date: sessionDate,
        status: 'Present'
      }])
      .select()
      .single();

    if (!error && data) {
      setTodayMarkedIds((prev) => new Set(prev).add(matchedStudent.id));
      playBeep(true);

      if (selectedStudent?.id === matchedStudent.id) {
        setAttendanceLogs((prev) => [data, ...prev]);
      }

      const timeStr = new Date().toLocaleTimeString('en-US', {
        timeZone: 'Asia/Colombo',
        hour: '2-digit',
        minute: '2-digit'
      });

      const smsText = `SCIENCE HUB - JAFFNA 🎓\n\nDear Parent,\n${matchedStudent.full_name} (${matchedStudent.index_number}) has attended Physical Class.\n📚 Class: ${matchedStudent.class_name}\n📝 Topic: ${sessionTopic.trim()}\n📅 Date: ${sessionDate} | ⏰ ${timeStr}\n\nவணக்கம்! ${matchedStudent.full_name} (${matchedStudent.index_number}) இன்றைய நேரடி வகுப்பிற்கு சமூகமளித்துள்ளார்.`;

      const smsNote = await triggerParentSms([
        {
          phone: matchedStudent.whatsapp_number,
          message: smsText,
          studentName: matchedStudent.full_name
        }
      ]);

      setQuickStatusBanner({
        type: 'success',
        text: t.markedPresentMsg(matchedStudent.full_name, matchedStudent.index_number, smsNote)
      });
    } else {
      setQuickStatusBanner({
        type: 'error',
        text: 'Error: ' + (error?.message || 'Failed to save')
      });
      playBeep(false);
    }

    setIsQuickMarking(false);
    setQuickIdInput('');
    quickInputRef.current?.focus();
  };

  const handleQuickFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await processQuickCheckIn(quickIdInput);
  };

  const handleMarkRemainingAbsent = async () => {
    if (!sessionTopic.trim()) {
      setQuickStatusBanner({ type: 'warn', text: t.topicRequiredAlert });
      return;
    }

    const unmarkedStudents = students.filter((s) => !todayMarkedIds.has(s.id));
    if (unmarkedStudents.length === 0) {
      setQuickStatusBanner({ type: 'warn', text: t.noUnmarkedLeft });
      return;
    }

    if (!confirm(t.confirmMarkRestAbsent(unmarkedStudents.length))) return;

    setIsQuickMarking(true);
    const payload = unmarkedStudents.map((s) => ({
      student_id: s.id,
      class_topic: sessionTopic.trim(),
      attendance_date: sessionDate,
      status: 'Absent'
    }));

    const { data, error } = await supabase
      .from('physical_attendance')
      .insert(payload)
      .select();

    if (!error && data) {
      setTodayMarkedIds((prev) => {
        const next = new Set(prev);
        unmarkedStudents.forEach((s) => next.add(s.id));
        return next;
      });

      if (selectedStudent) {
        const matchedLog = data.find((d) => d.student_id === selectedStudent.id);
        if (matchedLog) setAttendanceLogs((prev) => [matchedLog, ...prev]);
      }

      const smsRecipients = unmarkedStudents.map((stu) => ({
        phone: stu.whatsapp_number,
        studentName: stu.full_name,
        message: `SCIENCE HUB - JAFFNA ⚠️\n\nDear Parent,\n${stu.full_name} (${stu.index_number}) is ABSENT for today's Physical Class.\n📚 Class: ${stu.class_name}\n📝 Topic: ${sessionTopic.trim()}\n📅 Date: ${sessionDate}\n\nவணக்கம்! ${stu.full_name} (${stu.index_number}) இன்றைய நேரடி வகுப்பிற்கு சமூகமளிக்கவில்லை.`
      }));

      const smsNote = await triggerParentSms(smsRecipients);

      setQuickStatusBanner({
        type: 'success',
        text: t.markedRestAbsentDone(unmarkedStudents.length, smsNote)
      });
    }
    setIsQuickMarking(false);
  };

  const startCameraScanner = async () => {
    if (!sessionTopic.trim()) {
      setQuickStatusBanner({ type: 'warn', text: t.topicRequiredAlert });
      return;
    }

    if (!('BarcodeDetector' in window)) {
      alert(t.camNotSupported);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      setIsScanningCam(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);

      const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });

      scanIntervalRef.current = setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState < 2) return;
        try {
          const barcodes = await detector.detect(videoRef.current);
          if (barcodes.length > 0) {
            const rawVal = barcodes[0].rawValue?.trim();
            const now = Date.now();
            if (
              rawVal &&
              (rawVal !== lastScannedCodeRef.current.code || now - lastScannedCodeRef.current.time > 3000)
            ) {
              lastScannedCodeRef.current = { code: rawVal, time: now };
              await processQuickCheckIn(rawVal);
            }
          }
        } catch {
          // Ignore single-frame detection errors
        }
      }, 450);
    } catch (err: any) {
      alert('Camera access error: ' + (err?.message || 'Permission denied'));
      setIsScanningCam(false);
    }
  };

  const stopCameraScanner = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanningCam(false);
  };

  const handlePrintQrIdCard = (stu: any) => {
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
      stu.index_number
    )}`;
    const logoUrl = `${window.location.origin}/logo.jpg`;

    const cardWindow = window.open('', '_blank', 'width=520,height=680');
    if (!cardWindow) {
      alert(t.allowPopups);
      return;
    }

    cardWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Student QR ID Card | ${escapeHtml(stu.full_name)}</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
            body { margin: 0; padding: 30px; display: flex; justify-content: center; align-items: center; background: #f1f5f9; }
            .id-card {
              width: 340px;
              background: #ffffff;
              border: 2px solid #059669;
              border-radius: 20px;
              overflow: hidden;
              box-shadow: 0 10px 25px rgba(0,0,0,0.1);
              text-align: center;
            }
            .card-top {
              background: linear-gradient(135deg, #064e3b, #059669);
              color: #ffffff;
              padding: 18px 16px;
            }
            .card-top img {
              width: 48px; height: 48px; border-radius: 50%; border: 2px solid #ffffff; background: #fff; object-fit: cover;
            }
            .card-top h2 { margin: 8px 0 2px; font-size: 16px; letter-spacing: 0.5px; }
            .card-top p { margin: 0; font-size: 10px; opacity: 0.9; }
            .card-body { padding: 20px 18px; }
            .qr-box {
              display: inline-block; padding: 10px; border: 2px dashed #cbd5e1; border-radius: 16px; background: #f8fafc; margin-bottom: 14px;
            }
            .qr-box img { width: 170px; height: 170px; display: block; }
            .stu-name { font-size: 18px; font-weight: 800; color: #0f172a; margin: 0 0 4px; }
            .stu-id {
              display: inline-block; background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0;
              font-family: monospace; font-size: 14px; font-weight: 800; padding: 4px 14px; border-radius: 999px; margin-bottom: 8px;
            }
            .stu-class { font-size: 12px; color: #475569; font-weight: 600; margin: 4px 0 0; }
            .card-footer {
              background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 10px; font-size: 10px; color: #64748b;
            }
            @media print {
              body { background: #ffffff; padding: 0; }
              .id-card { box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="id-card">
            <div class="card-top">
              <img src="${logoUrl}" alt="Logo" onerror="this.style.display='none'" />
              <h2>SCIENCE HUB - JAFFNA</h2>
              <p>OFFICIAL PHYSICAL CLASS STUDENT PASS</p>
            </div>
            <div class="card-body">
              <div class="qr-box">
                <img src="${qrImageUrl}" alt="QR Code" />
              </div>
              <h3 class="stu-name">${escapeHtml(stu.full_name)}</h3>
              <div class="stu-id">${escapeHtml(stu.index_number)}</div>
              <p class="stu-class">${escapeHtml(stu.class_name)}</p>
            </div>
            <div class="card-footer">
              Scan this QR pass at the entrance for instant attendance
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    cardWindow.document.close();
  };

  const loadStudentRecords = async (student: any) => {
    setSelectedStudent(student);
    setLoadingRecords(true);

    const [{ data: att }, { data: mrk }] = await Promise.all([
      supabase
        .from('physical_attendance')
        .select('*')
        .eq('student_id', student.id)
        .order('attendance_date', { ascending: false }),
      supabase
        .from('physical_marks')
        .select('*')
        .eq('student_id', student.id)
        .order('exam_date', { ascending: false })
    ]);

    setAttendanceLogs(att || []);
    setMarksLogs(mrk || []);
    setLoadingRecords(false);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetClassName = (course?.title || className || '').trim();
    if (!fullName.trim() || !targetClassName) return;
    setIsAddingStudent(true);

    const autoId = indexNumber.trim() || `PHY-${Math.floor(1000 + Math.random() * 9000)}`;
    const { data, error } = await supabase
      .from('physical_students')
      .insert([{
        full_name: fullName.trim(),
        index_number: autoId,
        class_name: targetClassName,
        whatsapp_number: whatsappNumber.trim() || '-'
      }])
      .select()
      .single();

    if (!error && data) {
      setStudents((prev) => [data, ...prev]);
      setFullName('');
      setIndexNumber('');
      setWhatsappNumber('');
      loadStudentRecords(data);
      if (onRefreshCourse) await onRefreshCourse();
    } else {
      alert('Error adding student: ' + (error?.message || 'Unknown error'));
    }
    setIsAddingStudent(false);
  };

  const handleDeleteStudent = async (stu: any) => {
    if (!confirm(t.confirmDeleteStudent(stu.full_name))) return;
    const { error } = await supabase.from('physical_students').delete().eq('id', stu.id);
    if (!error) {
      setStudents((prev) => prev.filter((s) => s.id !== stu.id));
      if (selectedStudent?.id === stu.id) {
        setSelectedStudent(null);
        setAttendanceLogs([]);
        setMarksLogs([]);
      }
      if (onRefreshCourse) await onRefreshCourse();
    }
  };

  const handleDeleteAttendance = async (id: string) => {
    await supabase.from('physical_attendance').delete().eq('id', id);
    setAttendanceLogs((prev) => prev.filter((item) => item.id !== id));
    if (students.length > 0 && sessionDate) {
      fetchSessionMarkedStudents(students, sessionDate);
    }
  };

  const handleSaveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !examTitle.trim() || marksObtained === '') return;
    setIsSavingMarks(true);

    const { data, error } = await supabase
      .from('physical_marks')
      .insert([{
        student_id: selectedStudent.id,
        exam_title: examTitle.trim(),
        exam_date: examDate,
        marks_obtained: Number(marksObtained),
        total_marks: Number(totalMarks) || 100,
        teacher_remark: teacherRemark.trim()
      }])
      .select()
      .single();

    if (!error && data) {
      setMarksLogs((prev) => [data, ...prev]);
      setExamTitle('');
      setMarksObtained('');
      setTeacherRemark('');
    } else {
      alert('Error saving marks: ' + (error?.message || 'Unknown error'));
    }
    setIsSavingMarks(false);
  };

  const handleDeleteMarks = async (id: string) => {
    await supabase.from('physical_marks').delete().eq('id', id);
    setMarksLogs((prev) => prev.filter((item) => item.id !== id));
  };

  const getAnalytics = () => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const lastMonthDate = new Date(thisYear, thisMonth - 1, 1);
    const lastMonth = lastMonthDate.getMonth();
    const lastMonthYear = lastMonthDate.getFullYear();

    const isSameMonthYear = (dateStr: string, m: number, y: number) => {
      if (!dateStr) return false;
      const [year, month] = dateStr.split('-').map(Number);
      return year === y && month - 1 === m;
    };

    const presentLogs = attendanceLogs.filter((a) => a.status === 'Present');
    const thisMonthAtt = presentLogs.filter((a) => isSameMonthYear(a.attendance_date, thisMonth, thisYear)).length;
    const lastMonthAtt = presentLogs.filter((a) => isSameMonthYear(a.attendance_date, lastMonth, lastMonthYear)).length;
    const attDiff = thisMonthAtt - lastMonthAtt;

    const calcPct = (m: any) => {
      const tot = Number(m.total_marks || 100);
      return tot > 0 ? Math.round((Number(m.marks_obtained || 0) / tot) * 100) : 0;
    };

    const thisMonthExams = marksLogs.filter((m) => isSameMonthYear(m.exam_date, thisMonth, thisYear));
    const lastMonthExams = marksLogs.filter((m) => isSameMonthYear(m.exam_date, lastMonth, lastMonthYear));

    const thisMonthAvg =
      thisMonthExams.length > 0
        ? Math.round(thisMonthExams.reduce((acc, m) => acc + calcPct(m), 0) / thisMonthExams.length)
        : 0;
    const lastMonthAvg =
      lastMonthExams.length > 0
        ? Math.round(lastMonthExams.reduce((acc, m) => acc + calcPct(m), 0) / lastMonthExams.length)
        : 0;

    const scoreDiff = thisMonthAvg - lastMonthAvg;
    const overallAvg =
      marksLogs.length > 0
        ? Math.round(marksLogs.reduce((acc, m) => acc + calcPct(m), 0) / marksLogs.length)
        : 0;

    return {
      thisMonthLabel: formatShortMonthLabel(now, lang),
      lastMonthLabel: formatShortMonthLabel(lastMonthDate, lang),
      thisMonthAtt,
      lastMonthAtt,
      attDiff,
      thisMonthAvg,
      lastMonthAvg,
      scoreDiff,
      overallAvg,
      presentCount: presentLogs.length,
      chronologicalMarks: [...marksLogs].reverse().slice(-8)
    };
  };

  const handlePrintPhysicalReport = () => {
    if (!selectedStudent) return;
    const analytics = getAnalytics();
    const logoUrl = `${window.location.origin}/logo.jpg`;
    const reportDate = new Date().toLocaleDateString(lang === 'ta' ? 'ta-LK' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const examRowsHtml =
      marksLogs.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:14px;">${t.pdfNoExamsRow}</td></tr>`
        : marksLogs
            .map((m) => {
              const tot = Number(m.total_marks || 100);
              const pct = tot > 0 ? Math.round((Number(m.marks_obtained || 0) / tot) * 100) : 0;
              return `
                <tr>
                  <td><strong>${escapeHtml(m.exam_title)}</strong></td>
                  <td>${escapeHtml(m.exam_date)}</td>
                  <td><strong>${escapeHtml(m.marks_obtained)} / ${tot}</strong></td>
                  <td><span class="badge ${pct >= 75 ? 'badge-green' : pct >= 50 ? 'badge-blue' : 'badge-amber'}">${pct}%</span></td>
                  <td>${escapeHtml(m.teacher_remark || '-')}</td>
                </tr>
              `;
            })
            .join('');

    const attRowsHtml =
      attendanceLogs.length === 0
        ? `<tr><td colspan="3" style="text-align:center;color:#64748b;padding:14px;">${t.pdfNoAttRow}</td></tr>`
        : attendanceLogs
            .map(
              (a) => `
              <tr>
                <td><strong>${escapeHtml(a.class_topic)}</strong></td>
                <td>${escapeHtml(a.attendance_date)}</td>
                <td><span class="badge ${a.status === 'Present' ? 'badge-green' : 'badge-amber'}">${a.status === 'Present' ? t.present : t.absent}</span></td>
              </tr>
            `
            )
            .join('');

    const chartBarsHtml =
      analytics.chronologicalMarks.length === 0
        ? `<p style="font-size:11px;color:#64748b;text-align:center;padding:16px;">${t.pdfNoChartScores}</p>`
        : analytics.chronologicalMarks
            .map((m) => {
              const tot = Number(m.total_marks || 100);
              const pct = tot > 0 ? Math.min(100, Math.round((Number(m.marks_obtained || 0) / tot) * 100)) : 0;
              const barColor = pct >= 75 ? '#10b981' : pct >= 50 ? '#6366f1' : '#f59e0b';
              const shortTitle = escapeHtml((m.exam_title || 'Exam').slice(0, 14));
              return `
                <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
                  <span style="font-size:10px;font-weight:700;color:#1e293b;">${pct}%</span>
                  <div style="width:100%;max-width:38px;height:90px;background:#e2e8f0;border-radius:6px;display:flex;align-items:flex-end;overflow:hidden;">
                    <div style="width:100%;height:${pct}%;background:${barColor};border-radius:6px 6px 0 0;"></div>
                  </div>
                  <span style="font-size:9px;color:#475569;text-align:center;line-height:1.1;">${shortTitle}</span>
                </div>
              `;
            })
            .join('');

    const printWindow = window.open('', '_blank', 'width=900,height=1100');
    if (!printWindow) {
      alert(t.allowPopups);
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Science Hub - Jaffna | ${escapeHtml(selectedStudent.full_name)} (${escapeHtml(selectedStudent.index_number)})</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', 'Noto Sans Tamil', Arial, sans-serif; }
            body { margin: 0; padding: 28px; color: #0f172a; background: #ffffff; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #059669; padding-bottom: 16px; margin-bottom: 20px; }
            .brand { display: flex; align-items: center; gap: 14px; }
            .brand img { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; border: 2px solid #10b981; padding: 2px; background: #ffffff; }
            .title { font-size: 21px; font-weight: 800; color: #064e3b; margin: 0; }
            .subtitle { font-size: 12px; color: #475569; margin: 3px 0 0; }
            .student-box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px 18px; display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 12px; }
            .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
            .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 20px; }
            .card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; background: #ffffff; }
            .card-label { font-size: 10px; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 0.5px; }
            .card-val { font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 4px; }
            .section-title { font-size: 12px; font-weight: 800; color: #1e1b4b; margin: 18px 0 8px; text-transform: uppercase; letter-spacing: 0.4px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 18px; }
            th { background: #f1f5f9; text-align: left; padding: 9px 10px; border: 1px solid #cbd5e1; font-weight: 700; color: #334155; }
            td { padding: 8px 10px; border: 1px solid #e2e8f0; vertical-align: top; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; }
            .badge-green { background: #dcfce7; color: #166534; }
            .badge-blue { background: #dbeafe; color: #1e40af; }
            .badge-amber { background: #fef3c7; color: #92400e; }
            .footer { margin-top: 32px; display: flex; justify-content: space-between; font-size: 11px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 16px; }
            @media print {
              body { padding: 12px; }
              @page { size: A4; margin: 12mm; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <img src="${logoUrl}" alt="Science Hub - Jaffna" onerror="this.style.display='none'" />
              <div>
                <h1 class="title">SCIENCE HUB - JAFFNA</h1>
                <p class="subtitle">${t.pdfSubtitle}</p>
              </div>
            </div>
            <div style="text-align:right;font-size:11px;color:#475569;">
              <strong>${t.pdfIssuedDate}</strong> ${escapeHtml(reportDate)}<br/>
              <strong>${t.pdfClass}</strong> ${escapeHtml(selectedStudent.class_name)}
            </div>
          </div>

          <div class="student-box">
            <div>
              <div style="color:#64748b;font-size:10px;font-weight:700;">${t.pdfStudentName}</div>
              <div style="font-size:15px;font-weight:800;color:#0f172a;">${escapeHtml(selectedStudent.full_name)}</div>
            </div>
            <div>
              <div style="color:#64748b;font-size:10px;font-weight:700;">${t.pdfIndexNumber}</div>
              <div style="font-size:14px;font-weight:700;color:#059669;">${escapeHtml(selectedStudent.index_number)}</div>
            </div>
            <div>
              <div style="color:#64748b;font-size:10px;font-weight:700;">${t.pdfContactWhatsapp}</div>
              <div style="font-size:13px;font-weight:600;">${escapeHtml(selectedStudent.whatsapp_number || '-')}</div>
            </div>
          </div>

          <div class="grid-3">
            <div class="card">
              <div class="card-label">${t.pdfVerifiedSessionsTitle}</div>
              <div class="card-val">${analytics.presentCount} ${t.pdfSessionsUnit}</div>
            </div>
            <div class="card">
              <div class="card-label">${t.pdfExamsCompletedTitle}</div>
              <div class="card-val">${marksLogs.length} ${t.pdfAssessmentsUnit}</div>
            </div>
            <div class="card">
              <div class="card-label">${t.pdfOverallAvgTitle}</div>
              <div class="card-val" style="color:#059669;">${analytics.overallAvg}%</div>
            </div>
          </div>

          <div class="section-title">${t.pdfMonthlyComparisonTitle} (${analytics.lastMonthLabel} vs ${analytics.thisMonthLabel})</div>
          <div class="grid-2">
            <div class="card">
              <div class="card-label">${t.pdfAttendanceDev}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11px;gap:6px;">
                <span>${analytics.lastMonthLabel}: <strong>${analytics.lastMonthAtt} ${t.pdfDaysUnit}</strong></span>
                <span>${analytics.thisMonthLabel}: <strong>${analytics.thisMonthAtt} ${t.pdfDaysUnit}</strong></span>
                <span class="badge ${analytics.attDiff >= 0 ? 'badge-green' : 'badge-amber'}">
                  ${analytics.attDiff > 0 ? `+${analytics.attDiff} ${t.pdfImprovedUp}` : analytics.attDiff === 0 ? t.pdfConsistentRight : `${analytics.attDiff} ${t.pdfLowerDown}`}
                </span>
              </div>
            </div>
            <div class="card">
              <div class="card-label">${t.pdfExamScoreDev}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:11px;gap:6px;">
                <span>${analytics.lastMonthLabel}: <strong>${analytics.lastMonthAvg}%</strong></span>
                <span>${analytics.thisMonthLabel}: <strong>${analytics.thisMonthAvg}%</strong></span>
                <span class="badge ${analytics.scoreDiff >= 0 ? 'badge-green' : 'badge-amber'}">
                  ${analytics.scoreDiff > 0 ? `+${analytics.scoreDiff}% ${t.pdfImprovedUp}` : analytics.scoreDiff === 0 ? t.pdfSteadyRight : `${analytics.scoreDiff}% ${t.pdfDropDown}`}
                </span>
              </div>
            </div>
          </div>

          <div class="section-title">${t.pdfChartTitle}</div>
          <div class="card" style="display:flex;align-items:flex-end;gap:12px;min-height:135px;margin-bottom:20px;">
            ${chartBarsHtml}
          </div>

          <div class="section-title">${t.pdfMarksTableTitle}</div>
          <table>
            <thead>
              <tr>
                <th>${t.pdfColExamTitle}</th>
                <th>${t.pdfColDate}</th>
                <th>${t.pdfColMarks}</th>
                <th>${t.pdfColPct}</th>
                <th>${t.pdfColRemark}</th>
              </tr>
            </thead>
            <tbody>${examRowsHtml}</tbody>
          </table>

          <div class="section-title">${t.pdfAttTableTitle}</div>
          <table>
            <thead>
              <tr>
                <th>${t.pdfColTopic}</th>
                <th>${t.pdfColDate}</th>
                <th>${t.pdfColStatus}</th>
              </tr>
            </thead>
            <tbody>${attRowsHtml}</tbody>
          </table>

          <div class="footer">
            <div>${t.pdfFooterPortal}</div>
            <div>___________________________<br/>${t.pdfTeacherSig}</div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 300);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handlePreviewPublicReport = () => {
    if (!selectedStudent) return;
    const reportUrl = `${window.location.origin}/report/${selectedStudent.id}?lang=${lang}`;
    window.open(reportUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSendViaWhatsApp = () => {
    if (!selectedStudent) return;

    const waPhone = formatSriLankaWhatsAppNumber(selectedStudent.whatsapp_number);
    if (!waPhone) {
      alert(t.noWhatsappAlert);
      return;
    }

    const analytics = getAnalytics();
    const reportUrl = `${window.location.origin}/report/${selectedStudent.id}?lang=${lang}`;

    const latestExam = marksLogs[0];
    const latestExamEn = latestExam
      ? `\n📝 *Latest Exam:* ${latestExam.exam_title} (${latestExam.marks_obtained}/${latestExam.total_marks})${
          latestExam.teacher_remark ? `\n💬 *Teacher Remark:* "${latestExam.teacher_remark}"` : ''
        }`
      : '';

    const latestExamTa = latestExam
      ? `\n📝 *சமீபத்திய பரீட்சை:* ${latestExam.exam_title} (${latestExam.marks_obtained}/${latestExam.total_marks})${
          latestExam.teacher_remark ? `\n💬 *ஆசிரியர் கருத்து:* "${latestExam.teacher_remark}"` : ''
        }`
      : '';

    const message =
      lang === 'ta'
        ? `*SCIENCE HUB - JAFFNA* 🎓\n\nவணக்கம்! உங்கள் பிள்ளை *${selectedStudent.full_name}* (ID: ${selectedStudent.index_number}) அவர்களின் நேரடி வகுப்பு முன்னேற்ற அறிக்கை (Progress Report) தயாராக உள்ளது.\n\n📚 *வகுப்பு:* ${selectedStudent.class_name}\n✅ *வகுப்பு வருகை:* ${analytics.presentCount} நாட்கள்\n📊 *மொத்த சராசரி:* ${analytics.overallAvg}%${latestExamTa}\n\n🔗 *முழுமையான வரைபட அறிக்கையைப் (Visual Report) பார்க்க கீழுள்ள இணைப்பை அழுத்தவும்:*\n${reportUrl}`
        : `*SCIENCE HUB - JAFFNA* 🎓\n\nDear Parent,\nHere is the latest Physical Class Progress Summary for *${selectedStudent.full_name}* (ID: ${selectedStudent.index_number}).\n\n📚 *Class:* ${selectedStudent.class_name}\n✅ *Classes Attended:* ${analytics.presentCount} Days\n📊 *Overall Exam Average:* ${analytics.overallAvg}%${latestExamEn}\n\n🔗 *View Full Visual Progress Charts & Detailed Report:*\n${reportUrl}`;

    const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      s.full_name?.toLowerCase().includes(q) ||
      s.index_number?.toLowerCase().includes(q)
    );
  });

  const analytics = selectedStudent ? getAnalytics() : null;

  const livePct =
    marksObtained !== '' && Number(totalMarks) > 0
      ? Math.round((Number(marksObtained) / Number(totalMarks)) * 100)
      : null;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-400" />
              <span>{t.headerTitle}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">{t.headerDesc}</p>
          </div>
          {course?.title && (
            <span className="self-start sm:self-center text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl">
              {course.title}
            </span>
          )}
        </div>
      </div>

      {/* FAST ATTENDANCE: QR SCANNER + QUICK STUDENT ID CHECK-IN BAR */}
      <div className="bg-gradient-to-br from-[#0c1322] to-[#111c33] border border-emerald-500/30 p-5 rounded-3xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>{t.fastAttTitle}</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">{t.fastAttDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            {/* Auto Parent SMS Switch */}
            <button
              type="button"
              onClick={() => setAutoSmsEnabled((prev) => !prev)}
              className={`px-3 py-1 rounded-xl border flex items-center gap-1.5 transition cursor-pointer ${
                autoSmsEnabled
                  ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>
                {t.autoSmsLabel}: {autoSmsEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <span className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Marked ({sessionDate}): {todayMarkedIds.size} / {students.length}
            </span>

            {students.length > 0 && todayMarkedIds.size < students.length && (
              <button
                type="button"
                onClick={handleMarkRemainingAbsent}
                disabled={isQuickMarking}
                className="px-3 py-1 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1.5 transition cursor-pointer"
              >
                <UserX className="w-3.5 h-3.5" />
                <span>{t.markRestAbsentBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Session Date, Lesson Topic & Quick ID / QR Scan Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 block mb-1">{t.sessionDateLabel}</label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="md:col-span-4">
            <label className="text-[10px] font-bold text-slate-400 block mb-1">{t.sessionTopicLabel}</label>
            <input
              type="text"
              placeholder={t.sessionTopicPh}
              value={sessionTopic}
              onChange={(e) => setSessionTopic(e.target.value)}
              className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <form onSubmit={handleQuickFormSubmit} className="md:col-span-6 flex gap-2 items-end">
            <div className="flex-1">
              <label className="text-[10px] font-bold text-emerald-400 block mb-1">{t.quickIdLabel}</label>
              <input
                ref={quickInputRef}
                type="text"
                placeholder={t.quickIdPh}
                value={quickIdInput}
                onChange={(e) => setQuickIdInput(e.target.value)}
                className="w-full bg-[#070b14] border border-emerald-500/40 focus:border-emerald-400 outline-none rounded-xl px-3.5 py-2 text-xs text-white font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isQuickMarking || !quickIdInput.trim()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {t.markPresentBtn}
            </button>

            {!isScanningCam ? (
              <button
                type="button"
                onClick={startCameraScanner}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{t.scanQrCamBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCameraScanner}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{t.stopCamBtn}</span>
              </button>
            )}
          </form>
        </div>

        {/* Live Camera Feed when scanning */}
        {isScanningCam && (
          <div className="flex flex-col items-center justify-center bg-[#070b14] border border-blue-500/40 rounded-2xl p-4">
            <video
              ref={videoRef}
              className="w-full max-w-xs h-52 object-cover rounded-xl border border-slate-700"
              muted
              playsInline
            />
            <p className="text-[11px] text-blue-300 mt-2 font-semibold">
              Point Student QR Pass at the camera to mark Present automatically...
            </p>
          </div>
        )}

        {/* Instant Check-in Status Banner */}
        {quickStatusBanner && (
          <div
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border ${
              quickStatusBanner.type === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : quickStatusBanner.type === 'warn'
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-red-500/15 border-red-500/40 text-red-300'
            }`}
          >
            {quickStatusBanner.text}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Add Student & Student Directory */}
        <div className="space-y-6">
          <form onSubmit={handleAddStudent} className="bg-[#0c1322] border border-slate-800/80 p-5 rounded-3xl space-y-3.5 shadow-xl">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-400" /> {t.addStudentTitle}
            </h3>

            <div>
              <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.fullName}</label>
              <input
                type="text"
                placeholder={t.fullNamePh}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                required
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.className}</label>
              <input
                type="text"
                placeholder={t.classNamePh}
                value={className}
                readOnly
                className="w-full bg-[#070b14]/70 border border-emerald-500/30 rounded-xl px-3.5 py-2 text-xs text-emerald-300 font-semibold cursor-not-allowed"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">{t.indexNo}</label>
                <input
                  type="text"
                  placeholder={t.indexNoPh}
                  value={indexNumber}
                  onChange={(e) => setIndexNumber(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 font-semibold block mb-1">{t.whatsapp}</label>
                <input
                  type="text"
                  placeholder={t.whatsappPh}
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAddingStudent || !className}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50"
            >
              {isAddingStudent ? t.addingBtn : t.addStudentBtn}
            </button>
          </form>

          {/* Directory */}
          <div className="bg-[#0c1322] border border-slate-800/80 p-5 rounded-3xl space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-400" /> {t.directoryTitle} ({filteredStudents.length})
              </h3>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder={t.searchPh}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white"
              />
            </div>

            {loadingStudents ? (
              <div className="py-6 text-center text-slate-500 text-xs flex justify-center">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">{t.noStudents}</p>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredStudents.map((stu) => {
                  const isSelected = selectedStudent?.id === stu.id;
                  const isMarkedToday = todayMarkedIds.has(stu.id);
                  return (
                    <div
                      key={stu.id}
                      onClick={() => loadStudentRecords(stu)}
                      className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-purple-600/20 border-purple-500 text-white'
                          : 'bg-[#131c31] border-slate-800 hover:border-slate-600 text-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-xs truncate">{stu.full_name}</h4>
                          {isMarkedToday && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-0.5">
                          <span className="text-emerald-400">{stu.index_number}</span>
                          <span>•</span>
                          <span className="truncate">{stu.whatsapp_number || '-'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          title={t.printQrCardBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrintQrIdCard(stu);
                          }}
                          className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-emerald-600/20 text-slate-300 hover:text-emerald-400 transition cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteStudent(stu);
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Full-Width Exam / Past Paper Marks Entry & Reports */}
        <div className="lg:col-span-2">
          {!selectedStudent ? (
            <div className="bg-[#0c1322] border border-dashed border-slate-800 rounded-3xl p-12 text-center space-y-3 h-full flex flex-col items-center justify-center">
              <FileSpreadsheet className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="font-bold text-sm text-slate-300">{t.selectPromptTitle}</h3>
              <p className="text-xs text-slate-500 max-w-md">{t.selectPromptDesc}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Selected Student Header + Action Buttons */}
              <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-white">{selectedStudent.full_name}</h3>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {selectedStudent.index_number}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedStudent.class_name} • 📱 {selectedStudent.whatsapp_number}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePrintQrIdCard(selectedStudent)}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{t.printQrCardBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePreviewPublicReport}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                      <span>{t.previewReportBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintPhysicalReport}
                      className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-300" />
                      <span>{t.downloadPdfBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendViaWhatsApp}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/30"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.sendWhatsappBtn}</span>
                    </button>
                  </div>
                </div>

                {analytics && (
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl text-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{t.totalClassesCard}</span>
                      <h4 className="text-lg font-black text-blue-400 mt-0.5">{analytics.presentCount} {t.daysUnit}</h4>
                    </div>
                    <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl text-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{t.totalExamsCard}</span>
                      <h4 className="text-lg font-black text-white mt-0.5">{marksLogs.length}</h4>
                    </div>
                    <div className="bg-[#131c31] border border-slate-700/50 p-3.5 rounded-2xl text-center">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{t.overallAvgCard}</span>
                      <h4 className="text-lg font-black text-emerald-400 mt-0.5">{analytics.overallAvg}%</h4>
                    </div>
                  </div>
                )}
              </div>

              {loadingRecords ? (
                <div className="py-12 text-center text-slate-500 text-xs flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* FULL-WIDTH EXAM & PAST PAPER MARKS ENTRY CARD */}
                  <div className="bg-[#0c1322] border border-amber-500/25 p-6 rounded-3xl space-y-5 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
                      <div>
                        <h4 className="font-black text-sm text-white flex items-center gap-2">
                          <Award className="w-4 h-4 text-amber-400" />
                          <span>{t.marksSectionTitle}</span>
                        </h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">{t.marksSectionDesc}</p>
                      </div>

                      {livePct !== null && (
                        <span
                          className={`self-start sm:self-center text-xs font-black px-3 py-1 rounded-xl border ${
                            livePct >= 75
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                              : livePct >= 50
                              ? 'bg-blue-500/15 border-blue-500/30 text-blue-400'
                              : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                          }`}
                        >
                          Score: {livePct}%
                        </span>
                      )}
                    </div>

                    <form onSubmit={handleSaveMarks} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                        <div className="md:col-span-5">
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">{t.examTitle}</label>
                          <input
                            type="text"
                            placeholder={t.examTitlePh}
                            value={examTitle}
                            onChange={(e) => setExamTitle(e.target.value)}
                            className="w-full bg-[#070b14] border border-slate-700 focus:border-amber-500/60 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white"
                            required
                          />
                        </div>

                        <div className="md:col-span-3">
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">{t.examDate}</label>
                          <input
                            type="date"
                            value={examDate}
                            onChange={(e) => setExamDate(e.target.value)}
                            className="w-full bg-[#070b14] border border-slate-700 focus:border-amber-500/60 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white"
                            required
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="text-[11px] font-bold text-emerald-400 block mb-1.5">{t.marksObtained}</label>
                          <input
                            type="number"
                            step="any"
                            placeholder="82"
                            value={marksObtained}
                            onChange={(e) => setMarksObtained(e.target.value)}
                            className="w-full bg-[#070b14] border border-emerald-500/50 focus:border-emerald-400 outline-none rounded-xl px-3 py-2.5 text-xs text-white font-bold"
                            required
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">{t.totalMarks}</label>
                          <input
                            type="number"
                            step="any"
                            placeholder="100"
                            value={totalMarks}
                            onChange={(e) => setTotalMarks(e.target.value)}
                            className="w-full bg-[#070b14] border border-slate-700 focus:border-amber-500/60 outline-none rounded-xl px-3 py-2.5 text-xs text-white"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                        <div className="md:col-span-8">
                          <label className="text-[11px] font-semibold text-slate-300 block mb-1.5">{t.teacherRemark}</label>
                          <input
                            type="text"
                            placeholder={t.teacherRemarkPh}
                            value={teacherRemark}
                            onChange={(e) => setTeacherRemark(e.target.value)}
                            className="w-full bg-[#070b14] border border-slate-700 focus:border-amber-500/60 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white"
                          />
                        </div>

                        <div className="md:col-span-4">
                          <button
                            type="submit"
                            disabled={isSavingMarks}
                            className="w-full py-2.5 px-5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50 shadow-lg shadow-amber-600/20"
                          >
                            {isSavingMarks ? t.savingMarksBtn : t.saveMarksBtn}
                          </button>
                        </div>
                      </div>
                    </form>

                    {/* Recorded Exam & Past Paper Marks List */}
                    <div className="pt-4 border-t border-slate-800 space-y-2.5">
                      <span className="text-[11px] font-bold text-slate-300 block">
                        {t.marksHistoryTitle} ({marksLogs.length})
                      </span>

                      {marksLogs.length === 0 ? (
                        <p className="text-xs text-slate-500 py-3">{t.noMarksLogs}</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                          {marksLogs.map((m) => {
                            const tot = Number(m.total_marks || 100);
                            const pct = tot > 0 ? Math.round((Number(m.marks_obtained || 0) / tot) * 100) : 0;
                            return (
                              <div
                                key={m.id}
                                className="p-3.5 rounded-2xl bg-[#070b14] border border-slate-800 hover:border-slate-700 flex items-start justify-between gap-3 text-xs"
                              >
                                <div className="min-w-0 space-y-1">
                                  <p className="font-bold text-white truncate">{m.exam_title}</p>
                                  <span className="text-[10px] font-mono text-slate-500 block">{m.exam_date}</span>
                                  {m.teacher_remark && (
                                    <p className="text-[11px] text-blue-300 line-clamp-2">{m.teacher_remark}</p>
                                  )}
                                </div>
                                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                                  <span
                                    className={`text-[11px] font-mono font-black px-2.5 py-0.5 rounded-lg ${
                                      pct >= 75
                                        ? 'text-emerald-400 bg-emerald-500/10'
                                        : pct >= 50
                                        ? 'text-blue-400 bg-blue-500/10'
                                        : 'text-amber-400 bg-amber-500/10'
                                    }`}
                                  >
                                    {m.marks_obtained}/{m.total_marks} ({pct}%)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMarks(m.id)}
                                    className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* COMPACT RECORDED ATTENDANCE LOGS (View / Delete only) */}
                  <div className="bg-[#0c1322] border border-slate-800/80 p-5 rounded-3xl space-y-3 shadow-xl">
                    <h4 className="font-bold text-xs text-slate-300 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span>
                        {t.attHistoryTitle} ({attendanceLogs.length})
                      </span>
                    </h4>

                    {attendanceLogs.length === 0 ? (
                      <p className="text-xs text-slate-500">{t.noAttLogs}</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                        {attendanceLogs.map((a) => (
                          <div
                            key={a.id}
                            className="p-2.5 rounded-xl bg-[#070b14] border border-slate-800 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">{a.class_topic}</p>
                              <span className="text-[10px] font-mono text-slate-500">{a.attendance_date}</span>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                                  a.status === 'Present'
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : 'bg-red-500/10 text-red-400'
                                }`}
                              >
                                {a.status === 'Present' ? (
                                  <CheckCircle2 className="w-3 h-3" />
                                ) : (
                                  <XCircle className="w-3 h-3" />
                                )}
                                {a.status === 'Present' ? t.present : t.absent}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleDeleteAttendance(a.id)}
                                className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          )}
        </div>
      </div>
    </div>
  );
}
