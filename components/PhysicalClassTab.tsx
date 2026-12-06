'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Users, Plus, Trash2, Award, Printer,
  Search, Loader2, ClipboardList,
  Send, QrCode, Zap, Camera,
  UserX, MessageSquare, Edit3, Save, X, BookOpen, Check,
  CalendarDays, ChevronDown, ChevronUp
} from 'lucide-react';

type Lang = 'en' | 'ta';
type InnerTab = 'sessions' | 'students';
type ReportFilter = 'all' | 'Present' | 'Absent' | 'Unmarked';

interface PhysicalClassTabProps {
  lang: Lang;
  course?: any;
  students?: any[];
  onRefreshCourse?: () => Promise<void> | void;
}

const TEXT = {
  en: {
    headerTitle: 'Physical Class Students & Manual Reports',
    headerDesc: 'Manage lesson sessions & QR/ID attendance, or register physical students and send visual Parent Reports.',
    tabSessions: 'Sessions & Attendance',
    tabStudents: 'Students & Reports',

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
    downloadPdfBtn: 'Print / Save PDF',
    sendWhatsappBtn: 'Send via WhatsApp',
    noWhatsappAlert: 'No valid WhatsApp number saved for this student.',
    totalClassesCard: 'Classes Attended',
    totalExamsCard: 'Papers / Exams',
    overallAvgCard: 'Overall Average',
    daysUnit: 'Days',

    createSessionTitle: 'Step 1: Create & Save Lesson Session',
    createSessionDesc: 'Create a dedicated session for today’s date & lesson topic in the database before marking attendance.',
    createSessionBtn: 'Create & Save Session',
    creatingSessionBtn: 'Saving Session...',
    activeSessionLabel: 'Step 2: Active Saved Session (Select to Mark Attendance or View Report)',
    editSessionBtn: 'Edit Session',
    editSessionModalTitle: 'Edit Saved Session Details',
    saveSessionChangesBtn: 'Save Changes',
    noSavedSessionsYet: 'No saved sessions yet for this class. Create a session above first.',

    fastAttTitle: 'Fast Class Attendance (QR Scan & Quick ID Check-in)',
    fastAttDesc: 'Scan Student QR cards or type Student ID + Enter to mark Present under the selected session.',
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
    sessionRequiredAlert: 'Please create or select a saved session first before marking attendance.',
    studentNotFoundMsg: (q: string) => `No student found matching "${q}" in this class.`,
    alreadyMarkedMsg: (name: string, id: string) => `${name} (${id}) is already marked for this session!`,
    markedPresentMsg: (name: string, id: string, smsNote: string) =>
      `✅ ${name} (${id}) marked PRESENT!${smsNote}`,
    confirmMarkRestAbsent: (count: number) =>
      `Mark remaining ${count} unmarked student(s) as ABSENT for this session?`,
    markedRestAbsentDone: (count: number, smsNote: string) =>
      `Marked ${count} remaining student(s) as Absent.${smsNote}`,
    noUnmarkedLeft: 'All students in this class already have an attendance record for this session!',
    camNotSupported:
      'Live camera QR scanning is supported on Chrome/Android/Edge browsers. On iPhone/Mac Safari, you can use the Quick ID box or a USB QR scanner.',

    sessionReportTitle: 'Saved Session Attendance Report',
    sessionReportDesc: 'Click here or click Present / Absent badges to view and toggle student attendance.',
    noFilteredStudents: 'No students found under this filter.',

    attHistoryTitle: 'Recorded Attendance Logs',
    noAttLogs: 'No attendance recorded yet.',
    present: 'Present',
    absent: 'Absent',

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
    pdfNoAttRow: 'No attendance logs recorded yet.'
  },
  ta: {
    headerTitle: 'நேரடி வகுப்பு (Physical Class) மாணவர்கள் & அறிக்கைகள்',
    headerDesc: 'நேரடி வகுப்பு அமர்வுகளை உருவாக்கி வருகை பதிவு செய்யவும் அல்லது மாணவர்களைப் பதிவு செய்து பெற்றோர் அறிக்கைகளை அனுப்பவும்.',
    tabSessions: 'வகுப்பு அமர்வுகள் & வருகை',
    tabStudents: 'மாணவர்கள் & அறிக்கைகள்',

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
    downloadPdfBtn: 'PDF அச்சிடு / சேமி',
    sendWhatsappBtn: 'WhatsApp இல் அனுப்பு',
    noWhatsappAlert: 'இந்த மாணவருக்கு சரியான WhatsApp இலக்கம் பதிவு செய்யப்படவில்லை.',
    totalClassesCard: 'வகுப்பு வருகை',
    totalExamsCard: 'பரீட்சைகள் / வினாத்தாள்கள்',
    overallAvgCard: 'மொத்த சராசரி',
    daysUnit: 'நாட்கள்',

    createSessionTitle: 'படி 1: புதிய பாட அமர்வை (Session) உருவாக்கி சேமிக்கவும்',
    createSessionDesc: 'வருகை பதிவு செய்வதற்கு முன் இன்றைய திகதி மற்றும் பாடத் தலைப்பைத் தரவுத்தளத்தில் (Database) சேமிக்கவும்.',
    createSessionBtn: 'அமர்வை உருவாக்கி சேமி',
    creatingSessionBtn: 'சேமிக்கப்படுகிறது...',
    activeSessionLabel: 'படி 2: சேமிக்கப்பட்ட அமர்வைத் தேர்ந்தெடுக்கவும்',
    editSessionBtn: 'அமர்வைத் திருத்து',
    editSessionModalTitle: 'சேமிக்கப்பட்ட அமர்வு விவரங்களைத் திருத்து',
    saveSessionChangesBtn: 'மாற்றங்களைச் சேமி',
    noSavedSessionsYet: 'இந்த வகுப்பிற்கு இதுவரை அமர்வுகள் எதுவும் சேமிக்கப்படவில்லை. முதலில் மேலே அமர்வை உருவாக்கவும்.',

    fastAttTitle: 'விரைவு வருகைப் பதிவு (QR Scan & Quick ID Check-in)',
    fastAttDesc: 'தேர்ந்தெடுக்கப்பட்ட அமர்வின் கீழ் மாணவர் QR அட்டையை ஸ்கேன் செய்யவும் அல்லது ID ஐ உள்ளிட்டு Enter அழுத்தவும்.',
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
    sessionRequiredAlert: 'வருகை பதிவு செய்வதற்கு முன் முதலில் ஒரு அமர்வை (Session) உருவாக்கவும் அல்லது தேர்ந்தெடுக்கவும்.',
    studentNotFoundMsg: (q: string) => `"${q}" என்ற ஐடி கொண்ட மாணவர் இந்த வகுப்பில் இல்லை.`,
    alreadyMarkedMsg: (name: string, id: string) => `${name} (${id}) ஏற்கனவே இந்த அமர்வில் பதிவு செய்யப்பட்டுள்ளார்!`,
    markedPresentMsg: (name: string, id: string, smsNote: string) =>
      `✅ ${name} (${id}) - சமூகம் (PRESENT) பதிவு செய்யப்பட்டது!${smsNote}`,
    confirmMarkRestAbsent: (count: number) =>
      `வருகை பதிவு செய்யப்படாத மீதமுள்ள ${count} மாணவர்களையும் சமூகமில்லை (ABSENT) எனப் பதிவு செய்யவா?`,
    markedRestAbsentDone: (count: number, smsNote: string) =>
      `மீதமுள்ள ${count} மாணவர்கள் Absent எனப் பதிவு செய்யப்பட்டனர்.${smsNote}`,
    noUnmarkedLeft: 'இந்த வகுப்பில் உள்ள அனைத்து மாணவர்களுக்கும் இந்த அமர்வின் வருகை ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது!',
    camNotSupported:
      'கெமரா QR ஸ்கேனர் Chrome/Android உலாவிகளில் நேரடியாக இயங்கும். மற்ற சாதனங்களில் Quick ID உள்ளீட்டைப் பயன்படுத்தலாம்.',

    sessionReportTitle: 'அமர்வு வருகை அறிக்கை (Session Attendance Report)',
    sessionReportDesc: 'மாணவர்களின் வருகை விபரங்களைப் பார்க்க இதையோ அல்லது Present / Absent பொத்தான்களையோ கிளிக் செய்யவும்.',
    noFilteredStudents: 'இந்தப் பிரிவில் மாணவர்கள் எவரும் இல்லை.',

    attHistoryTitle: 'பதிவு செய்யப்பட்ட வருகை விபரம்',
    noAttLogs: 'இதுவரை வருகைப் பதிவுகள் எதுவும் இல்லை.',
    present: 'சமூகம் (Present)',
    absent: 'சமூகமில்லை (Absent)',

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
    pdfNoAttRow: 'இதுவரை வருகைப் பதிவுகள் எதுவும் இல்லை.'
  }
} as const;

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

  const [activeInnerTab, setActiveInnerTab] = useState('sessions' as InnerTab);
  const [isSessionReportOpen, setIsSessionReportOpen] = useState(false);
  const [reportFilter, setReportFilter] = useState('all' as ReportFilter);

  const [students, setStudents] = useState([] as any[]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null as any);

  const [autoSmsEnabled, setAutoSmsEnabled] = useState(true);

  const [sessions, setSessions] = useState([] as any[]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [loadingSessions, setLoadingSessions] = useState(true);

  const [newSessionDate, setNewSessionDate] = useState(todayIso);
  const [newSessionTopic, setNewSessionTopic] = useState('');
  const [isCreatingSession, setIsCreatingSession] = useState(false);

  const [isEditingSession, setIsEditingSession] = useState(false);
  const [editSessionDate, setEditSessionDate] = useState('');
  const [editSessionTopic, setEditSessionTopic] = useState('');
  const [isUpdatingSession, setIsUpdatingSession] = useState(false);

  const [quickIdInput, setQuickIdInput] = useState('');
  const [isQuickMarking, setIsQuickMarking] = useState(false);
  const [quickStatusBanner, setQuickStatusBanner] = useState(
    null as { type: 'success' | 'warn' | 'error'; text: string } | null
  );
  const [sessionAttendanceMap, setSessionAttendanceMap] = useState(() => new Map());

  const studentsRef = useRef([] as any[]);
  const activeSessionRef = useRef(null as any);
  const sessionAttendanceMapRef = useRef(new Map());
  const autoSmsEnabledRef = useRef(true);
  const processingCodesRef = useRef(new Set());

  const [isScanningCam, setIsScanningCam] = useState(false);
  const videoRef = useRef(null as any);
  const scanIntervalRef = useRef(null as any);
  const lastScannedCodeRef = useRef({ code: '', time: 0 });
  const quickInputRef = useRef(null as any);

  const [fullName, setFullName] = useState('');
  const [indexNumber, setIndexNumber] = useState('');
  const [className, setClassName] = useState(course?.title || '');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [isAddingStudent, setIsAddingStudent] = useState(false);

  const [attendanceLogs, setAttendanceLogs] = useState([] as any[]);
  const [marksLogs, setMarksLogs] = useState([] as any[]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const [examTitle, setExamTitle] = useState('');
  const [examDate, setExamDate] = useState(todayIso);
  const [marksObtained, setMarksObtained] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [teacherRemark, setTeacherRemark] = useState('');
  const [isSavingMarks, setIsSavingMarks] = useState(false);

  const activeSession = sessions.find((s: any) => s.id === selectedSessionId) || null;

  useEffect(() => {
    studentsRef.current = students;
  }, [students]);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    sessionAttendanceMapRef.current = sessionAttendanceMap;
  }, [sessionAttendanceMap]);

  useEffect(() => {
    autoSmsEnabledRef.current = autoSmsEnabled;
  }, [autoSmsEnabled]);

  useEffect(() => {
    stopCameraScanner();
    setClassName(course?.title || '');
    setSelectedStudent(null);
    setAttendanceLogs([]);
    setMarksLogs([]);
    setSearchQuery('');
    setQuickStatusBanner(null);
    setIsSessionReportOpen(false);
    setReportFilter('all');
    fetchPhysicalStudents();
    fetchSavedSessions();
  }, [course?.id, course?.title]);

  useEffect(() => {
    if (selectedSessionId) {
      fetchSessionAttendance(selectedSessionId);
    } else {
      setSessionAttendanceMap(new Map());
    }
  }, [selectedSessionId, students]);

  useEffect(() => {
    return () => {
      stopCameraScanner();
    };
  }, []);

  const fetchSavedSessions = async (preferredId?: string) => {
    const targetClass = (course?.title || '').trim();
    if (!targetClass) {
      setSessions([]);
      setSelectedSessionId('');
      setLoadingSessions(false);
      return;
    }

    setLoadingSessions(true);
    const { data, error } = await supabase
      .from('physical_sessions')
      .select('*')
      .eq('class_name', targetClass)
      .order('session_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setSessions(data);
      if (preferredId && data.some((s: any) => s.id === preferredId)) {
        setSelectedSessionId(preferredId);
      } else if (data.length > 0 && (!selectedSessionId || !data.some((s: any) => s.id === selectedSessionId))) {
        setSelectedSessionId(data[0].id);
      } else if (data.length === 0) {
        setSelectedSessionId('');
      }
    }
    setLoadingSessions(false);
  };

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

  const fetchSessionAttendance = async (sessionId: string) => {
    if (!sessionId) return;
    const { data } = await supabase
      .from('physical_attendance')
      .select('*')
      .eq('session_id', sessionId);

    const map = new Map();
    (data || []).forEach((row: any) => {
      map.set(row.student_id, row);
    });
    setSessionAttendanceMap(map);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetClass = (course?.title || className || '').trim();
    if (!targetClass || !newSessionDate || !newSessionTopic.trim()) return;

    setIsCreatingSession(true);
    const { data, error } = await supabase
      .from('physical_sessions')
      .insert([{
        class_name: targetClass,
        session_date: newSessionDate,
        class_topic: newSessionTopic.trim()
      }])
      .select()
      .single();

    if (!error && data) {
      setNewSessionTopic('');
      await fetchSavedSessions(data.id);
      setQuickStatusBanner({
        type: 'success',
        text: `✅ Session "${data.class_topic}" (${data.session_date}) saved! You can now mark attendance.`
      });
    } else {
      alert('Error creating session: ' + (error?.message || 'Unknown error'));
    }
    setIsCreatingSession(false);
  };

  const handleOpenEditSession = () => {
    if (!activeSession) return;
    setEditSessionDate(activeSession.session_date);
    setEditSessionTopic(activeSession.class_topic);
    setIsEditingSession(true);
  };

  const handleUpdateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !editSessionDate || !editSessionTopic.trim()) return;

    setIsUpdatingSession(true);
    const { error: sessErr } = await supabase
      .from('physical_sessions')
      .update({
        session_date: editSessionDate,
        class_topic: editSessionTopic.trim()
      })
      .eq('id', activeSession.id);

    if (!sessErr) {
      await supabase
        .from('physical_attendance')
        .update({
          attendance_date: editSessionDate,
          class_topic: editSessionTopic.trim()
        })
        .eq('session_id', activeSession.id);

      setIsEditingSession(false);
      await fetchSavedSessions(activeSession.id);
      await fetchSessionAttendance(activeSession.id);
      if (selectedStudent) {
        await loadStudentRecords(selectedStudent, false);
      }
      setQuickStatusBanner({
        type: 'success',
        text: `✅ Session updated to "${editSessionTopic.trim()}" (${editSessionDate}) and all attendance records updated!`
      });
    } else {
      alert('Error updating session: ' + sessErr.message);
    }
    setIsUpdatingSession(false);
  };

  const handleDeleteSession = async () => {
    if (!activeSession) return;
    if (!confirm(`Delete session "${activeSession.class_topic}" (${activeSession.session_date}) and all its attendance records?`)) {
      return;
    }

    const { error } = await supabase.from('physical_sessions').delete().eq('id', activeSession.id);
    if (!error) {
      await fetchSavedSessions();
      if (selectedStudent) await loadStudentRecords(selectedStudent, false);
      setQuickStatusBanner({ type: 'warn', text: 'Session deleted.' });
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

  const triggerParentSms = async (
    recipients: Array<{ phone: string; message: string; studentName?: string }>
  ): Promise<string> => {
    if (!autoSmsEnabledRef.current) return ' | 🔕 Auto SMS is OFF';
    if (recipients.length === 0) return '';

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

    const currentSession = activeSessionRef.current;
    const currentStudents = studentsRef.current;
    const currentAttMap = sessionAttendanceMapRef.current;

    if (!currentSession) {
      setQuickStatusBanner({ type: 'warn', text: t.sessionRequiredAlert });
      playBeep(false);
      return;
    }

    const lower = clean.toLowerCase();
    if (processingCodesRef.current.has(lower)) return;

    const matchedStudent =
      currentStudents.find((s: any) => s.index_number?.toLowerCase() === lower) ||
      currentStudents.find((s: any) => s.index_number?.toLowerCase().endsWith(`-${lower}`)) ||
      currentStudents.find((s: any) => s.full_name?.toLowerCase() === lower);

    if (!matchedStudent) {
      setQuickStatusBanner({ type: 'error', text: t.studentNotFoundMsg(clean) });
      playBeep(false);
      return;
    }

    const existingRecord = currentAttMap.get(matchedStudent.id);
    if (existingRecord && existingRecord.status === 'Present') {
      setQuickStatusBanner({
        type: 'warn',
        text: t.alreadyMarkedMsg(matchedStudent.full_name, matchedStudent.index_number)
      });
      playBeep(false);
      return;
    }

    processingCodesRef.current.add(lower);
    setIsQuickMarking(true);

    try {
      let savedRow: any = null;
      let saveError: any = null;

      if (existingRecord) {
        const { data, error } = await supabase
          .from('physical_attendance')
          .update({
            status: 'Present',
            class_topic: currentSession.class_topic,
            attendance_date: currentSession.session_date
          })
          .eq('id', existingRecord.id)
          .select()
          .single();
        savedRow = data;
        saveError = error;
      } else {
        const { data, error } = await supabase
          .from('physical_attendance')
          .insert([{
            session_id: currentSession.id,
            student_id: matchedStudent.id,
            class_topic: currentSession.class_topic,
            attendance_date: currentSession.session_date,
            status: 'Present'
          }])
          .select()
          .single();
        savedRow = data;
        saveError = error;
      }

      if (!saveError && savedRow) {
        setSessionAttendanceMap((prev) => {
          const next = new Map(prev);
          next.set(matchedStudent.id, savedRow);
          sessionAttendanceMapRef.current = next;
          return next;
        });
        playBeep(true);

        if (selectedStudent?.id === matchedStudent.id) {
          await loadStudentRecords(matchedStudent, false);
        }

        const timeStr = new Date().toLocaleTimeString('en-US', {
          timeZone: 'Asia/Colombo',
          hour: '2-digit',
          minute: '2-digit'
        });

        const smsText = `SCIENCE HUB - JAFFNA\n[PRESENT] Attendance Alert\n\nDear Parent,\nYour child ${matchedStudent.full_name} (${matchedStudent.index_number}) has attended today's physical class.\n\n- Class: ${matchedStudent.class_name}\n- Topic: ${currentSession.class_topic}\n- Date: ${currentSession.session_date}\n- Time: ${timeStr}\n\nThank you!`;

        setQuickStatusBanner({
          type: 'success',
          text: t.markedPresentMsg(matchedStudent.full_name, matchedStudent.index_number, ' | ⏳ Sending SMS...')
        });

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
          text: 'Error: ' + (saveError?.message || 'Failed to save')
        });
        playBeep(false);
      }
    } finally {
      processingCodesRef.current.delete(lower);
      setIsQuickMarking(false);
      setQuickIdInput('');
      quickInputRef.current?.focus();
    }
  };

  const handleQuickFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await processQuickCheckIn(quickIdInput);
  };

  const handleMarkRemainingAbsent = async () => {
    if (!activeSession) {
      setQuickStatusBanner({ type: 'warn', text: t.sessionRequiredAlert });
      return;
    }

    const unmarkedStudents = students.filter((s: any) => !sessionAttendanceMap.has(s.id));
    if (unmarkedStudents.length === 0) {
      setQuickStatusBanner({ type: 'warn', text: t.noUnmarkedLeft });
      return;
    }

    if (!confirm(t.confirmMarkRestAbsent(unmarkedStudents.length))) return;

    setIsQuickMarking(true);
    const payload = unmarkedStudents.map((s: any) => ({
      session_id: activeSession.id,
      student_id: s.id,
      class_topic: activeSession.class_topic,
      attendance_date: activeSession.session_date,
      status: 'Absent'
    }));

    const { data, error } = await supabase
      .from('physical_attendance')
      .insert(payload)
      .select();

    if (!error && data) {
      setSessionAttendanceMap((prev) => {
        const next = new Map(prev);
        data.forEach((row: any) => next.set(row.student_id, row));
        sessionAttendanceMapRef.current = next;
        return next;
      });

      if (selectedStudent) {
        await loadStudentRecords(selectedStudent, false);
      }

      const smsRecipients = unmarkedStudents.map((stu: any) => ({
        phone: stu.whatsapp_number,
        studentName: stu.full_name,
        message: `SCIENCE HUB - JAFFNA\n[ABSENT] Attendance Alert\n\nDear Parent,\nYour child ${stu.full_name} (${stu.index_number}) was ABSENT for today's physical class.\n\n- Class: ${stu.class_name}\n- Topic: ${activeSession.class_topic}\n- Date: ${activeSession.session_date}\n\nPlease contact the institute if needed.`
      }));

      const smsNote = await triggerParentSms(smsRecipients);

      setQuickStatusBanner({
        type: 'success',
        text: t.markedRestAbsentDone(unmarkedStudents.length, smsNote)
      });
    }
    setIsQuickMarking(false);
  };

  const handleToggleStudentStatusInReport = async (stu: any) => {
    if (!activeSession) return;
    const existing = sessionAttendanceMap.get(stu.id);
    const nextStatus = existing?.status === 'Present' ? 'Absent' : 'Present';

    if (existing) {
      const { data } = await supabase
        .from('physical_attendance')
        .update({ status: nextStatus })
        .eq('id', existing.id)
        .select()
        .single();

      if (data) {
        setSessionAttendanceMap((prev) => {
          const next = new Map(prev);
          next.set(stu.id, data);
          sessionAttendanceMapRef.current = next;
          return next;
        });
      }
    } else {
      const { data } = await supabase
        .from('physical_attendance')
        .insert([{
          session_id: activeSession.id,
          student_id: stu.id,
          class_topic: activeSession.class_topic,
          attendance_date: activeSession.session_date,
          status: 'Present'
        }])
        .select()
        .single();

      if (data) {
        setSessionAttendanceMap((prev) => {
          const next = new Map(prev);
          next.set(stu.id, data);
          sessionAttendanceMapRef.current = next;
          return next;
        });
      }
    }

    if (selectedStudent?.id === stu.id) {
      await loadStudentRecords(stu, false);
    }
  };

  const startCameraScanner = async () => {
    if (!activeSession) {
      setQuickStatusBanner({ type: 'warn', text: t.sessionRequiredAlert });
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

  const loadStudentRecords = async (student: any, switchToStudentsTab = true) => {
    setSelectedStudent(student);
    if (switchToStudentsTab) {
      setActiveInnerTab('students');
    }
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
      setStudents((prev: any[]) => [data, ...prev]);
      setFullName('');
      setIndexNumber('');
      setWhatsappNumber('');
      loadStudentRecords(data, true);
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
      setStudents((prev: any[]) => prev.filter((s: any) => s.id !== stu.id));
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
    setAttendanceLogs((prev: any[]) => prev.filter((item: any) => item.id !== id));
    if (selectedSessionId) {
      await fetchSessionAttendance(selectedSessionId);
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
      setMarksLogs((prev: any[]) => [data, ...prev]);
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
    setMarksLogs((prev: any[]) => prev.filter((item: any) => item.id !== id));
  };

  const getStudentAnalytics = () => {
    const presentDays = attendanceLogs.filter((a: any) => a.status === 'Present').length;
    const calcPct = (m: any) => {
      const tot = Number(m.total_marks || 100);
      return tot > 0 ? Math.round((Number(m.marks_obtained || 0) / tot) * 100) : 0;
    };
    const overallAvg =
      marksLogs.length > 0
        ? Math.round(marksLogs.reduce((sum: number, m: any) => sum + calcPct(m), 0) / marksLogs.length)
        : 0;

    return { presentDays, overallAvg, calcPct };
  };

  const handlePrintStudentReport = () => {
    if (!selectedStudent) return;
    const { presentDays, overallAvg, calcPct } = getStudentAnalytics();
    const logoUrl = `${window.location.origin}/logo.jpg`;

    const examRowsHtml =
      marksLogs.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:12px;">${t.pdfNoExamsRow}</td></tr>`
        : marksLogs
            .map((m: any) => {
              const pct = calcPct(m);
              return `
                <tr>
                  <td><strong>${escapeHtml(m.exam_title)}</strong></td>
                  <td>${escapeHtml(m.exam_date)}</td>
                  <td><strong>${m.marks_obtained} / ${m.total_marks}</strong></td>
                  <td>${pct}%</td>
                  <td>${escapeHtml(m.teacher_remark || '-')}</td>
                </tr>
              `;
            })
            .join('');

    const attRowsHtml =
      attendanceLogs.length === 0
        ? `<tr><td colspan="3" style="text-align:center;color:#64748b;padding:12px;">${t.pdfNoAttRow}</td></tr>`
        : attendanceLogs
            .map(
              (a: any) => `
              <tr>
                <td>${escapeHtml(a.attendance_date)}</td>
                <td><strong>${escapeHtml(a.class_topic)}</strong></td>
                <td>${escapeHtml(a.status)}</td>
              </tr>
            `
            )
            .join('');

    const win = window.open('', '_blank', 'width=900,height=1050');
    if (!win) {
      alert(t.allowPopups);
      return;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${escapeHtml(selectedStudent.full_name)} - Progress Report</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
            body { margin: 0; padding: 28px; color: #0f172a; background: #fff; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #059669; padding-bottom: 14px; margin-bottom: 18px; }
            .brand { display: flex; align-items: center; gap: 12px; }
            .brand img { width: 58px; height: 58px; border-radius: 50%; object-fit: cover; border: 2px solid #10b981; }
            .info { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; display: flex; justify-content: space-between; margin-bottom: 18px; font-size: 12px; }
            .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
            .card { border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px; text-align: center; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 18px; }
            th { background: #f1f5f9; text-align: left; padding: 8px; border: 1px solid #cbd5e1; }
            td { padding: 8px; border: 1px solid #e2e8f0; }
            h3 { font-size: 12px; text-transform: uppercase; color: #064e3b; margin: 16px 0 8px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <img src="${logoUrl}" alt="Logo" onerror="this.style.display='none'" />
              <div>
                <h2 style="margin:0;color:#064e3b;">SCIENCE HUB - JAFFNA</h2>
                <p style="margin:2px 0 0;font-size:11px;color:#475569;">${t.pdfSubtitle}</p>
              </div>
            </div>
            <div style="text-align:right;font-size:11px;">
              <strong>${t.pdfIssuedDate}</strong> ${todayIso}<br/>
              <strong>${t.pdfClass}</strong> ${escapeHtml(selectedStudent.class_name)}
            </div>
          </div>

          <div class="info">
            <div><span style="color:#64748b;font-size:10px;">${t.pdfStudentName}</span><br/><strong>${escapeHtml(selectedStudent.full_name)}</strong></div>
            <div><span style="color:#64748b;font-size:10px;">${t.pdfIndexNumber}</span><br/><strong>${escapeHtml(selectedStudent.index_number)}</strong></div>
            <div><span style="color:#64748b;font-size:10px;">${t.pdfContactWhatsapp}</span><br/><strong>${escapeHtml(selectedStudent.whatsapp_number)}</strong></div>
          </div>

          <div class="cards">
            <div class="card"><div style="font-size:10px;color:#64748b;">${t.pdfVerifiedSessionsTitle}</div><div style="font-size:18px;font-weight:800;">${presentDays} ${t.pdfSessionsUnit}</div></div>
            <div class="card"><div style="font-size:10px;color:#64748b;">${t.pdfExamsCompletedTitle}</div><div style="font-size:18px;font-weight:800;">${marksLogs.length} ${t.pdfAssessmentsUnit}</div></div>
            <div class="card"><div style="font-size:10px;color:#64748b;">${t.pdfOverallAvgTitle}</div><div style="font-size:18px;font-weight:800;color:#059669;">${overallAvg}%</div></div>
          </div>

          <h3>${t.pdfMarksTableTitle}</h3>
          <table>
            <thead><tr><th>${t.pdfColExamTitle}</th><th>${t.pdfColDate}</th><th>${t.pdfColMarks}</th><th>${t.pdfColPct}</th><th>${t.pdfColRemark}</th></tr></thead>
            <tbody>${examRowsHtml}</tbody>
          </table>

          <h3>${t.pdfAttTableTitle}</h3>
          <table>
            <thead><tr><th>${t.pdfColDate}</th><th>${t.pdfColTopic}</th><th>${t.pdfColStatus}</th></tr></thead>
            <tbody>${attRowsHtml}</tbody>
          </table>

          <script>window.onload = function() { setTimeout(function() { window.print(); }, 300); };</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const handleSendWhatsAppReport = () => {
    if (!selectedStudent) return;
    const waNum = formatSriLankaWhatsAppNumber(selectedStudent.whatsapp_number);
    if (!waNum) {
      alert(t.noWhatsappAlert);
      return;
    }
    const { presentDays, overallAvg } = getStudentAnalytics();
    const latestMark = marksLogs[0];
    const msg =
      `🎓 *Science Hub - Jaffna | Physical Class Report*\n\n` +
      `👤 *Student:* ${selectedStudent.full_name} (${selectedStudent.index_number})\n` +
      `📚 *Class:* ${selectedStudent.class_name}\n` +
      `✅ *Classes Attended:* ${presentDays} Days\n` +
      `📊 *Overall Average:* ${overallAvg}%\n` +
      (latestMark
        ? `📝 *Latest Exam:* ${latestMark.exam_title} — *${latestMark.marks_obtained}/${latestMark.total_marks}*\n`
        : '');

    window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const filteredStudents = students.filter((s: any) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      String(s.full_name || '').toLowerCase().includes(q) ||
      String(s.index_number || '').toLowerCase().includes(q)
    );
  });

  const presentCount = students.filter((s: any) => sessionAttendanceMap.get(s.id)?.status === 'Present').length;
  const absentCount = students.filter((s: any) => sessionAttendanceMap.get(s.id)?.status === 'Absent').length;
  const unmarkedCount = Math.max(0, students.length - presentCount - absentCount);

  const reportFilteredStudents = students.filter((s: any) => {
    const st = sessionAttendanceMap.get(s.id)?.status;
    if (reportFilter === 'Present') return st === 'Present';
    if (reportFilter === 'Absent') return st === 'Absent';
    if (reportFilter === 'Unmarked') return !st;
    return true;
  });

  const handleSelectReportFilter = (e: React.MouseEvent, filter: ReportFilter) => {
    e.stopPropagation();
    if (isSessionReportOpen && reportFilter === filter) {
      setIsSessionReportOpen(false);
    } else {
      setReportFilter(filter);
      setIsSessionReportOpen(true);
    }
  };

  const analytics = selectedStudent ? getStudentAnalytics() : null;

  return (
    <div className="space-y-6">
      <div className="bg-[#0c1322] border border-slate-800/80 p-5 sm:p-6 rounded-3xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-white">{t.headerTitle}</h2>
              {course?.title && (
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                  {course.title}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{t.headerDesc}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#070b14] p-1.5 rounded-2xl border border-slate-800 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveInnerTab('sessions')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeInnerTab === 'sessions'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>{t.tabSessions}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[10px] font-mono">
              {sessions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopCameraScanner();
              setActiveInnerTab('students');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              activeInnerTab === 'students'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t.tabStudents}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[10px] font-mono">
              {students.length}
            </span>
          </button>
        </div>
      </div>

      {activeInnerTab === 'sessions' && (
        <div className="space-y-6">
          <div className="bg-[#0c1322] border border-purple-500/30 p-6 rounded-3xl space-y-4 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-purple-400" />
                  <span>{t.createSessionTitle}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{t.createSessionDesc}</p>
              </div>
              <span className="text-xs font-mono text-purple-400 bg-purple-500/10 px-3 py-1 rounded-xl border border-purple-500/20">
                Saved Sessions: {sessions.length}
              </span>
            </div>

            <form onSubmit={handleCreateSession} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">{t.sessionDateLabel}</label>
                <input
                  type="date"
                  value={newSessionDate}
                  onChange={(e) => setNewSessionDate(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  required
                />
              </div>

              <div className="md:col-span-6">
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">{t.sessionTopicLabel}</label>
                <input
                  type="text"
                  placeholder={t.sessionTopicPh}
                  value={newSessionTopic}
                  onChange={(e) => setNewSessionTopic(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  required
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={isCreatingSession || !course?.title}
                  className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 cursor-pointer disabled:opacity-50"
                >
                  {isCreatingSession ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{isCreatingSession ? t.creatingSessionBtn : t.createSessionBtn}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="bg-[#0c1322] border border-emerald-500/30 p-6 rounded-3xl space-y-5 shadow-xl">
            <div className="bg-[#070b14] border border-slate-800 p-4 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1 flex-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block">
                  {t.activeSessionLabel}
                </label>
                {loadingSessions ? (
                  <p className="text-xs text-slate-400">Loading saved sessions...</p>
                ) : sessions.length === 0 ? (
                  <p className="text-xs text-amber-400">{t.noSavedSessionsYet}</p>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      value={selectedSessionId}
                      onChange={(e) => setSelectedSessionId(e.target.value)}
                      className="bg-[#0c1322] border border-emerald-500/40 rounded-xl px-4 py-2 text-xs font-bold text-white min-w-[260px] cursor-pointer"
                    >
                      {sessions.map((sess: any) => (
                        <option key={sess.id} value={sess.id}>
                          📅 {sess.session_date} — {sess.class_topic}
                        </option>
                      ))}
                    </select>

                    {activeSession && (
                      <>
                        <button
                          type="button"
                          onClick={handleOpenEditSession}
                          className="px-3 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{t.editSessionBtn}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleDeleteSession}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 border border-slate-700 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoSmsEnabled((prev: boolean) => !prev)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                    autoSmsEnabled
                      ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{t.autoSmsLabel}: {autoSmsEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <span className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                  Marked ({activeSession?.session_date || '—'}): {presentCount} / {students.length}
                </span>

                <button
                  type="button"
                  disabled={!activeSession || isQuickMarking}
                  onClick={handleMarkRemainingAbsent}
                  className="px-3.5 py-2 rounded-xl bg-red-600/20 hover:bg-red-600 border border-red-500/40 text-red-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
                >
                  <UserX className="w-3.5 h-3.5" />
                  <span>{t.markRestAbsentBtn}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <div>
                <h3 className="text-sm font-bold text-white">{t.fastAttTitle}</h3>
                <p className="text-xs text-slate-400">{t.fastAttDesc}</p>
              </div>
            </div>

            <form onSubmit={handleQuickFormSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-2">
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">{t.sessionDateLabel}</label>
                <input
                  type="text"
                  readOnly
                  value={activeSession?.session_date || '—'}
                  className="w-full bg-[#070b14]/70 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 font-mono"
                />
              </div>

              <div className="md:col-span-4">
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">{t.sessionTopicLabel}</label>
                <input
                  type="text"
                  readOnly
                  value={activeSession?.class_topic || 'Create/select a session first'}
                  className="w-full bg-[#070b14]/70 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-emerald-300 font-semibold"
                />
              </div>

              <div className="md:col-span-6 flex flex-wrap sm:flex-nowrap items-end gap-2">
                <div className="flex-1 min-w-[180px]">
                  <label className="text-[11px] font-semibold text-emerald-400 block mb-1">{t.quickIdLabel}</label>
                  <input
                    ref={quickInputRef}
                    type="text"
                    disabled={!activeSession}
                    placeholder={t.quickIdPh}
                    value={quickIdInput}
                    onChange={(e) => setQuickIdInput(e.target.value)}
                    className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-3.5 py-2.5 text-xs text-white disabled:opacity-40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!activeSession || isQuickMarking || !quickIdInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  {t.markPresentBtn}
                </button>

                {!isScanningCam ? (
                  <button
                    type="button"
                    disabled={!activeSession}
                    onClick={startCameraScanner}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{t.scanQrCamBtn}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCameraScanner}
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition cursor-pointer whitespace-nowrap"
                  >
                    {t.stopCamBtn}
                  </button>
                )}
              </div>
            </form>

            {isScanningCam && (
              <div className="flex justify-center pt-2">
                <video ref={videoRef} className="w-full max-w-sm rounded-2xl border-2 border-blue-500" />
              </div>
            )}

            {quickStatusBanner && (
              <div
                className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between gap-2 border ${
                  quickStatusBanner.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : quickStatusBanner.type === 'warn'
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                    : 'bg-red-500/15 border-red-500/30 text-red-300'
                }`}
              >
                <span>{quickStatusBanner.text}</span>
                <button onClick={() => setQuickStatusBanner(null)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {activeSession && (
            <div className="bg-[#0c1322] border border-slate-800/80 rounded-3xl shadow-xl overflow-hidden">
              <div
                onClick={() => setIsSessionReportOpen((prev: boolean) => !prev)}
                className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[#10192d] transition select-none"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>
                        {t.sessionReportTitle}: {activeSession.class_topic} ({activeSession.session_date})
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{t.sessionReportDesc}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={(e) => handleSelectReportFilter(e, 'all')}
                    className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                      isSessionReportOpen && reportFilter === 'all'
                        ? 'bg-purple-600 text-white border-purple-500'
                        : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    All: {students.length}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleSelectReportFilter(e, 'Present')}
                    className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                      isSessionReportOpen && reportFilter === 'Present'
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-600/25'
                        : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                    }`}
                  >
                    Present: {presentCount}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleSelectReportFilter(e, 'Absent')}
                    className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                      isSessionReportOpen && reportFilter === 'Absent'
                        ? 'bg-red-600 text-white border-red-400 shadow-lg shadow-red-600/25'
                        : 'bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/25'
                    }`}
                  >
                    Absent: {absentCount}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleSelectReportFilter(e, 'Unmarked')}
                    className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                      isSessionReportOpen && reportFilter === 'Unmarked'
                        ? 'bg-amber-600 text-white border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    Unmarked: {unmarkedCount}
                  </button>

                  <div className="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700 ml-1">
                    {isSessionReportOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>
              </div>

              {isSessionReportOpen && (
                <div className="border-t border-slate-800 p-5 sm:p-6 bg-[#090f1c]">
                  {reportFilteredStudents.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">{t.noFilteredStudents}</p>
                  ) : (
                    <div className="overflow-x-auto max-h-80 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase">
                            <th className="py-2.5 px-3">Student ID</th>
                            <th className="py-2.5 px-3">Student Name</th>
                            <th className="py-2.5 px-3">Phone</th>
                            <th className="py-2.5 px-3 text-right">Session Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          {reportFilteredStudents.map((stu: any) => {
                            const rec = sessionAttendanceMap.get(stu.id);
                            const status = rec?.status;

                            return (
                              <tr
                                key={stu.id}
                                onClick={() => loadStudentRecords(stu, true)}
                                className="hover:bg-[#131c31]/70 transition cursor-pointer"
                              >
                                <td className="py-2.5 px-3 font-mono text-purple-400 font-bold">{stu.index_number}</td>
                                <td className="py-2.5 px-3 font-semibold text-white">{stu.full_name}</td>
                                <td className="py-2.5 px-3 text-slate-400 font-mono">{stu.whatsapp_number}</td>
                                <td
                                  className="py-2.5 px-3 text-right"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleStudentStatusInReport(stu);
                                  }}
                                >
                                  {status === 'Present' ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold text-[11px]">
                                      <Check className="w-3 h-3" /> {t.present}
                                    </span>
                                  ) : status === 'Absent' ? (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 font-bold text-[11px]">
                                      <X className="w-3 h-3" /> {t.absent}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-800 hover:bg-emerald-600/20 text-slate-400 hover:text-emerald-300 border border-slate-700 font-bold text-[11px]">
                                      Unmarked (Click to Mark)
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeInnerTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <form onSubmit={handleAddStudent} className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" /> {t.addStudentTitle}
              </h3>

              <div>
                <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.fullName}</label>
                <input
                  type="text"
                  placeholder={t.fullNamePh}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.className}</label>
                <input
                  type="text"
                  readOnly
                  placeholder={t.classNamePh}
                  value={course?.title || className}
                  className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-4 py-2.5 text-xs text-emerald-300 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.indexNo}</label>
                  <input
                    type="text"
                    placeholder={t.indexNoPh}
                    value={indexNumber}
                    onChange={(e) => setIndexNumber(e.target.value)}
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.whatsapp}</label>
                  <input
                    type="text"
                    placeholder={t.whatsappPh}
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isAddingStudent || !course?.title}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                {isAddingStudent ? t.addingBtn : t.addStudentBtn}
              </button>
            </form>

            <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-400" /> {t.directoryTitle} ({filteredStudents.length})
                </h3>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t.searchPh}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white"
                />
              </div>

              {loadingStudents ? (
                <div className="py-6 text-center text-xs text-slate-400">Loading students...</div>
              ) : filteredStudents.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">{t.noStudents}</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {filteredStudents.map((stu: any) => (
                    <div
                      key={stu.id}
                      onClick={() => loadStudentRecords(stu, false)}
                      className={`p-3 rounded-2xl border transition flex items-center justify-between gap-2 cursor-pointer ${
                        selectedStudent?.id === stu.id
                          ? 'bg-[#131c31] border-emerald-500/50'
                          : 'bg-[#070b14] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{stu.full_name}</p>
                        <span className="text-[10px] font-mono text-emerald-400">{stu.index_number}</span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePrintQrIdCard(stu);
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white text-[10px] font-bold flex items-center gap-1 transition cursor-pointer"
                        >
                          <QrCode className="w-3 h-3" /> {t.printQrCardBtn}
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
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {!selectedStudent ? (
              <div className="bg-[#0c1322] border border-slate-800/80 p-12 rounded-3xl text-center space-y-2 shadow-xl">
                <h3 className="text-base font-bold text-white">{t.selectPromptTitle}</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">{t.selectPromptDesc}</p>
              </div>
            ) : (
              <>
                <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-5 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-white">{selectedStudent.full_name}</h3>
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-bold">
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
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5 text-emerald-400" /> {t.printQrCardBtn}
                      </button>

                      <button
                        type="button"
                        onClick={handlePrintStudentReport}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5 text-blue-400" /> {t.downloadPdfBtn}
                      </button>

                      <button
                        type="button"
                        onClick={handleSendWhatsAppReport}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" /> {t.sendWhatsappBtn}
                      </button>
                    </div>
                  </div>

                  {analytics && (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-[#131c31] border border-slate-800 p-4 rounded-2xl text-center">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">{t.totalClassesCard}</span>
                        <strong className="text-lg font-black text-blue-400 mt-1 block">
                          {analytics.presentDays} {t.daysUnit}
                        </strong>
                      </div>
                      <div className="bg-[#131c31] border border-slate-800 p-4 rounded-2xl text-center">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">{t.totalExamsCard}</span>
                        <strong className="text-lg font-black text-white mt-1 block">{marksLogs.length}</strong>
                      </div>
                      <div className="bg-[#131c31] border border-slate-800 p-4 rounded-2xl text-center">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">{t.overallAvgCard}</span>
                        <strong className="text-lg font-black text-emerald-400 mt-1 block">{analytics.overallAvg}%</strong>
                      </div>
                    </div>
                  )}
                </div>

                <form onSubmit={handleSaveMarks} className="bg-[#0c1322] border border-amber-500/30 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-400" /> {t.marksSectionTitle}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">{t.marksSectionDesc}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-5">
                      <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.examTitle}</label>
                      <input
                        type="text"
                        placeholder={t.examTitlePh}
                        value={examTitle}
                        onChange={(e) => setExamTitle(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                        required
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.examDate}</label>
                      <input
                        type="date"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] text-emerald-400 font-semibold block mb-1">{t.marksObtained}</label>
                      <input
                        type="number"
                        placeholder="82"
                        value={marksObtained}
                        onChange={(e) => setMarksObtained(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                        required
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.totalMarks}</label>
                      <input
                        type="number"
                        placeholder="100"
                        value={totalMarks}
                        onChange={(e) => setTotalMarks(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 font-semibold block mb-1">{t.teacherRemark}</label>
                    <input
                      type="text"
                      placeholder={t.teacherRemarkPh}
                      value={teacherRemark}
                      onChange={(e) => setTeacherRemark(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingMarks}
                    className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50"
                  >
                    {isSavingMarks ? t.savingMarksBtn : t.saveMarksBtn}
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#0c1322] border border-slate-800/80 p-5 rounded-3xl space-y-3 shadow-xl">
                    <h4 className="text-xs font-bold text-white">{t.attHistoryTitle} ({attendanceLogs.length})</h4>
                    {loadingRecords ? (
                      <p className="text-xs text-slate-500">Loading...</p>
                    ) : attendanceLogs.length === 0 ? (
                      <p className="text-xs text-slate-500">{t.noAttLogs}</p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {attendanceLogs.map((att: any) => (
                          <div key={att.id} className="p-2.5 rounded-xl bg-[#070b14] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate">{att.class_topic}</p>
                              <span className="text-[10px] text-slate-400 font-mono">{att.attendance_date}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  att.status === 'Present'
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-red-500/15 text-red-400'
                                }`}
                              >
                                {att.status}
                              </span>
                              <button
                                onClick={() => handleDeleteAttendance(att.id)}
                                className="text-slate-500 hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-[#0c1322] border border-slate-800/80 p-5 rounded-3xl space-y-3 shadow-xl">
                    <h4 className="text-xs font-bold text-white">{t.marksHistoryTitle} ({marksLogs.length})</h4>
                    {loadingRecords ? (
                      <p className="text-xs text-slate-500">Loading...</p>
                    ) : marksLogs.length === 0 ? (
                      <p className="text-xs text-slate-500">{t.noMarksLogs}</p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {marksLogs.map((mk: any) => (
                          <div key={mk.id} className="p-2.5 rounded-xl bg-[#070b14] border border-slate-800 flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-bold text-white truncate">{mk.exam_title}</p>
                              <span className="text-[10px] text-slate-400 font-mono">{mk.exam_date}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-amber-400">
                                {mk.marks_obtained}/{mk.total_marks}
                              </span>
                              <button
                                onClick={() => handleDeleteMarks(mk.id)}
                                className="text-slate-500 hover:text-red-400 cursor-pointer"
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
              </>
            )}
          </div>
        </div>
      )}

      {isEditingSession && activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form
            onSubmit={handleUpdateSession}
            className="bg-[#0c1322] border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-blue-400" />
                <span>{t.editSessionModalTitle}</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsEditingSession(false)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">{t.sessionDateLabel}</label>
                <input
                  type="date"
                  value={editSessionDate}
                  onChange={(e) => setEditSessionDate(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">{t.sessionTopicLabel}</label>
                <input
                  type="text"
                  value={editSessionTopic}
                  onChange={(e) => setEditSessionTopic(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditingSession(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdatingSession}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isUpdatingSession && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{t.saveSessionChangesBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
