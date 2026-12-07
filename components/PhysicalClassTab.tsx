'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  QrCode, Calendar, CheckCircle2, XCircle, Loader2, CreditCard,
  Plus, Award, Users, Printer, Share2, X, BarChart3,
  Clock, ShieldCheck, AlertCircle, UserPlus, MessageSquare, Trash2
} from 'lucide-react';

interface PhysicalClassTabProps {
  course: any;
  students: any[];
  lang: 'en' | 'ta';
  onRefreshCourse: () => Promise<void>;
}

const TEXT = {
  en: {
    physicalTabTitle: 'Physical Class Attendance & Card Marking',
    physicalTabDesc: 'Register Physical Class students directly, scan QR codes or mark manually, track monthly fees, and share parent progress reports.',
    sessionDateLabel: 'Class Date (Sri Lanka)',
    qrScannerTitle: 'Fast QR / Index Check-In',
    qrScannerPlaceholder: 'Scan QR Code or type Student ID (e.g. PHY-2041) & press Enter...',
    markPresentBtn: 'Mark Present',
    registerPhysicalTitle: 'Register Physical Class Student',
    registerPhysicalDesc: 'Add a student directly to this Physical Class and automatically generate their unique QR ID card.',
    stuNamePlaceholder: 'Student Full Name (e.g. Niroshan Kumar)',
    stuWhatsappPlaceholder: 'Parent / Student WhatsApp (e.g. 0771234567)',
    stuCustomIdPlaceholder: 'Custom ID (Optional — auto-generates PHY-XXXX)',
    registerGenerateQrBtn: 'Register & Generate QR Card',
    registeringBtn: 'Registering...',
    studentRegisteredAlert: (name: string, idx: string) =>
      `Physical Class Student "${name}" registered successfully! Assigned QR ID: ${idx}`,
    deleteStudentConfirm: (name: string) =>
      `Are you sure you want to remove "${name}" from this Physical Class?`,
    rosterTitle: 'Physical Class Student Roster',
    presentToday: 'Present',
    absentToday: 'Absent',
    paidStatus: 'Paid',
    unpaidStatus: 'Unpaid',
    freeCardStatus: 'Free Card',
    halfCardStatus: 'Half Card',
    markCardPaidBtn: 'Mark Fee Paid',
    undoPaidBtn: 'Paid ✓',
    qrCardBtn: 'QR Card',
    reportBtn: 'Report & Marks',
    printAllCardsBtn: 'Print All QR Cards',
    noStudentsMsg: 'No students registered in this Physical Class yet. Use the form on the left to add students.',
    manualMarksTitle: 'Physical Exam / Paper Marks & Remarks',
    examNamePlaceholder: 'Exam / Paper Title (e.g. Unit 04 Physical Paper)',
    marksObtainedPlaceholder: 'Marks (e.g. 82)',
    totalMarksPlaceholder: 'Total (e.g. 100)',
    teacherRemarkPlaceholder: 'Teacher Remark (Optional — e.g. Excellent improvement in structured essays)',
    saveMarkBtn: 'Add Mark & Remark',
    noManualMarks: 'No physical exam marks recorded for this student yet.',
    sendWhatsappReportBtn: 'Send via WhatsApp',
    printReportBtn: 'Print Parent PDF',
    attendanceSummaryTitle: 'Physical Attendance Summary',
    totalSessionsLabel: 'Total Class Days Held',
    attendedDaysLabel: 'Days Attended',
    attendanceRateLabel: 'Attendance Rate',
    downloadQrPng: 'Download / Print QR Card',
    scanInstruction: 'Present this QR ID card at the Physical Class entrance for instant attendance & card verification.',
    lastScanBanner: 'Latest Check-In',
    feePaidAlert: 'Monthly fee marked as PAID!',
    feeUnpaidAlert: 'Monthly fee payment status removed.',
    markSavedAlert: 'Physical exam mark and remark added!',
    studentNotFoundAlert: 'No Physical Class student found with that ID or Name.'
  },
  ta: {
    physicalTabTitle: 'நேரடி வகுப்பு (Physical Class) வருகை & கட்டண அட்டை',
    physicalTabDesc: 'நேரடி வகுப்பு மாணவர்களைப் பதிவு செய்து, QR குறியீடு மூலம் வருகையைப் பதிவு செய்து, பெற்றோர் முன்னேற்ற அறிக்கைகளைப் பகிரவும்.',
    sessionDateLabel: 'வகுப்பு திகதி (இலங்கை)',
    qrScannerTitle: 'விரைவு QR / சுட்டெண் பதிவு',
    qrScannerPlaceholder: 'QR குறியீட்டை ஸ்கேன் செய்யவும் அல்லது மாணவர் ID (உதா: PHY-2041) உள்ளிடவும்...',
    markPresentBtn: 'வருகை பதிவு செய்',
    registerPhysicalTitle: 'நேரடி வகுப்பு மாணவரைப் பதிவு செய்',
    registerPhysicalDesc: 'இந்த நேரடி வகுப்பிற்குப் புதிய மாணவரை இணைத்து தானாகவே QR அடையாள அட்டையை உருவாக்கவும்.',
    stuNamePlaceholder: 'மாணவர் முழுப் பெயர் (உதா: நிரோஷன் குமார்)',
    stuWhatsappPlaceholder: 'பெற்றோர் / மாணவர் WhatsApp (உதா: 0771234567)',
    stuCustomIdPlaceholder: 'தனிப்பயன் ID (விரும்பினால் — தானாக PHY-XXXX உருவாகும்)',
    registerGenerateQrBtn: 'பதிவு செய்து QR அட்டை உருவாக்கு',
    registeringBtn: 'பதிவு செய்யப்படுகிறது...',
    studentRegisteredAlert: (name: string, idx: string) =>
      `நேரடி வகுப்பு மாணவர் "${name}" வெற்றிகரமாகப் பதிவு செய்யப்பட்டார்! QR ID: ${idx}`,
    deleteStudentConfirm: (name: string) =>
      `"${name}" மாணவரை இந்த நேரடி வகுப்பிலிருந்து நிச்சயமாக நீக்க விரும்புகிறீர்களா?`,
    rosterTitle: 'நேரடி வகுப்பு மாணவர் பட்டியல்',
    presentToday: 'வருகை',
    absentToday: 'வரவில்லை',
    paidStatus: 'செலுத்தப்பட்டது',
    unpaidStatus: 'நிலுவை',
    freeCardStatus: 'இலவச அட்டை',
    halfCardStatus: 'அரை அட்டை',
    markCardPaidBtn: 'கட்டணம் பதிவு',
    undoPaidBtn: 'செலுத்தப்பட்டது ✓',
    qrCardBtn: 'QR அட்டை',
    reportBtn: 'அறிக்கை & புள்ளிகள்',
    printAllCardsBtn: 'அனைத்து QR அட்டைகளையும் அச்சிடு',
    noStudentsMsg: 'இந்த நேரடி வகுப்பில் இன்னும் மாணவர்கள் பதிவு செய்யப்படவில்லை. இடதுபுற படிவத்தைப் பயன்படுத்தி மாணவர்களைச் சேர்க்கவும்.',
    manualMarksTitle: 'நேரடிப் பரீட்சை / வினாத்தாள் புள்ளிகள் & கருத்துக்கள்',
    examNamePlaceholder: 'பரீட்சை தலைப்பு (உதா: அலகு 04 நேரடி வினாத்தாள்)',
    marksObtainedPlaceholder: 'புள்ளிகள் (உதா: 82)',
    totalMarksPlaceholder: 'மொத்தம் (உதா: 100)',
    teacherRemarkPlaceholder: 'ஆசிரியர் கருத்து (விரும்பினால்)',
    saveMarkBtn: 'புள்ளி & கருத்தைச் சேர்',
    noManualMarks: 'இந்த மாணவருக்கு இன்னும் நேரடிப் பரீட்சைப் புள்ளிகள் பதிவு செய்யப்படவில்லை.',
    sendWhatsappReportBtn: 'WhatsApp-இல் அனுப்பு',
    printReportBtn: 'பெற்றோர் PDF அச்சிடு',
    attendanceSummaryTitle: 'நேரடி வகுப்பு வருகைச் சுருக்கம்',
    totalSessionsLabel: 'நடைபெற்ற மொத்த வகுப்புகள்',
    attendedDaysLabel: 'வருகையளித்த நாட்கள்',
    attendanceRateLabel: 'வருகை வீதம்',
    downloadQrPng: 'QR அட்டையை அச்சிடு',
    scanInstruction: 'உடனடி வருகை மற்றும் கட்டண அட்டை சரிபார்ப்பிற்கு இந்த QR அட்டையை வகுப்பு நுழைவாயிலில் காட்டவும்.',
    lastScanBanner: 'சமீபத்திய வருகை பதிவு',
    feePaidAlert: 'மாதாந்தக் கட்டணம் செலுத்தப்பட்டதாகப் பதிவு செய்யப்பட்டது!',
    feeUnpaidAlert: 'கட்டணப் பதிவு நீக்கப்பட்டது.',
    markSavedAlert: 'பரீட்சைப் புள்ளி மற்றும் கருத்து சேர்க்கப்பட்டது!',
    studentNotFoundAlert: 'இந்த ID அல்லது பெயரில் நேரடி வகுப்பு மாணவர் எவரும் காணப்படவில்லை.'
  }
} as const;

function getColomboDateInfo() {
  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  const currentMonth = todayStr.slice(0, 7);
  return { todayStr, currentMonth };
}

export default function PhysicalClassTab({ course, lang }: PhysicalClassTabProps) {
  const t = TEXT[lang];
  const [{ todayStr, currentMonth }, setDateInfo] = useState({ todayStr: '', currentMonth: '' });

  // Dedicated Physical Class Students State (Completely separate from Online LMS)
  const [physicalStudents, setPhysicalStudents] = useState<any[]>([]);
  const [newStuName, setNewStuName] = useState('');
  const [newStuWhatsapp, setNewStuWhatsapp] = useState('');
  const [newStuIndex, setNewStuIndex] = useState('');
  const [newStuFeeCard, setNewStuFeeCard] = useState<'full' | 'half' | 'free'>('full');
  const [isRegistering, setIsRegistering] = useState(false);

  const [sessionDate, setSessionDate] = useState('');
  const [scanInput, setScanInput] = useState('');
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [paidStudentIds, setPaidStudentIds] = useState<Set<string>>(new Set());
  const [loadingData, setLoadingData] = useState(true);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [lastScannedStudent, setLastScannedStudent] = useState<{
    student: any;
    isPaid: boolean;
    time: string;
  } | null>(null);

  // QR Card Modal
  const [qrModalStudent, setQrModalStudent] = useState<any | null>(null);

  // Student Physical Report & Manual Marks Modal
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [manualMarksList, setManualMarksList] = useState<any[]>([]);
  const [studentAllAttendance, setStudentAllAttendance] = useState<any[]>([]);
  const [totalClassSessions, setTotalClassSessions] = useState<number>(0);

  // Add Manual Mark + Remark Form
  const [examTitle, setExamTitle] = useState('');
  const [marksObtained, setMarksObtained] = useState('');
  const [totalMarks, setTotalMarks] = useState('100');
  const [teacherRemark, setTeacherRemark] = useState('');
  const [isSavingMark, setIsSavingMark] = useState(false);

  useEffect(() => {
    const info = getColomboDateInfo();
    setDateInfo(info);
    setSessionDate(info.todayStr);
  }, []);

  useEffect(() => {
    if (course?.id && sessionDate) {
      loadPhysicalData(sessionDate);
    }
  }, [course?.id, sessionDate]);

  const loadPhysicalData = async (targetDate: string) => {
    setLoadingData(true);
    const activeMonth = targetDate.slice(0, 7) || currentMonth;

    try {
      const [{ data: stuRows }, { data: attRows }, { data: feeRows }] = await Promise.all([
        supabase
          .from('physical_students')
          .select('*')
          .eq('course_id', course.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('physical_attendance')
          .select('*')
          .eq('course_id', course.id)
          .eq('session_date', targetDate),
        supabase
          .from('physical_fees')
          .select('*')
          .eq('course_id', course.id)
          .eq('billing_month', activeMonth)
          .eq('status', 'Paid')
      ]);

      setPhysicalStudents(stuRows || []);
      setAttendanceRecords(attRows || []);
      const paidSet = new Set<string>((feeRows || []).map((r: any) => String(r.student_id)));
      setPaidStudentIds(paidSet);
    } catch (err) {
      console.error('Physical class load error:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleRegisterPhysicalStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim() || !course?.id) return;
    setIsRegistering(true);

    try {
      const assignedIndex =
        newStuIndex.trim() || `PHY-${Math.floor(1000 + Math.random() * 9000)}`;

      const { data: inserted, error } = await supabase
        .from('physical_students')
        .insert([
          {
            course_id: course.id,
            index_number: assignedIndex,
            full_name: newStuName.trim(),
            whatsapp_number: newStuWhatsapp.trim() || '0770000000',
            fee_card_type: newStuFeeCard
          }
        ])
        .select()
        .single();

      if (error) throw new Error(error.message);

      setNewStuName('');
      setNewStuWhatsapp('');
      setNewStuIndex('');
      setNewStuFeeCard('full');
      await loadPhysicalData(sessionDate);
      if (inserted) {
        setQrModalStudent(inserted);
      }
      alert(t.studentRegisteredAlert(inserted.full_name, inserted.index_number));
    } catch (err: any) {
      alert('Registration Error: ' + err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleDeletePhysicalStudent = async (student: any) => {
    if (!confirm(t.deleteStudentConfirm(student.full_name))) return;
    try {
      await supabase.from('physical_students').delete().eq('id', student.id);
      await loadPhysicalData(sessionDate);
    } catch (err: any) {
      alert('Delete Error: ' + err.message);
    }
  };

  const presentStudentIds = new Set(attendanceRecords.map((a: any) => String(a.student_id)));

  const handleTogglePresent = async (student: any, forcePresent = false) => {
    if (!course?.id || !sessionDate) return;
    setMarkingId(student.id);

    try {
      const isAlreadyPresent = presentStudentIds.has(String(student.id));

      if (isAlreadyPresent && !forcePresent) {
        await supabase
          .from('physical_attendance')
          .delete()
          .eq('course_id', course.id)
          .eq('student_id', student.id)
          .eq('session_date', sessionDate);
      } else if (!isAlreadyPresent) {
        await supabase.from('physical_attendance').insert([
          {
            course_id: course.id,
            student_id: student.id,
            session_date: sessionDate,
            status: 'Present',
            check_in_method: forcePresent ? 'QR_SCAN' : 'MANUAL'
          }
        ]);
      }

      const isPaid =
        student.fee_card_type === 'free' || paidStudentIds.has(String(student.id));

      if (forcePresent || !isAlreadyPresent) {
        setLastScannedStudent({
          student,
          isPaid,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      }

      await loadPhysicalData(sessionDate);
    } catch (err: any) {
      alert('Attendance Error: ' + err.message);
    } finally {
      setMarkingId(null);
    }
  };

  const handleQuickScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = scanInput.trim();
    if (!raw) return;

    let searchIndex = raw;
    if (raw.includes('INDEX:')) {
      const parts = raw.split('INDEX:');
      searchIndex = (parts[1] || '').split('|')[0].trim();
    }

    const matched = physicalStudents.find(
      (s) =>
        String(s.index_number || '').toLowerCase() === searchIndex.toLowerCase() ||
        String(s.full_name || '').toLowerCase() === searchIndex.toLowerCase()
    );

    if (!matched) {
      alert(t.studentNotFoundAlert);
      return;
    }

    setScanInput('');
    await handleTogglePresent(matched, true);
  };

  const handleToggleMonthFeePaid = async (student: any) => {
    if (!course?.id || !sessionDate) return;
    const activeMonth = sessionDate.slice(0, 7) || currentMonth;
    setMarkingId(student.id);

    try {
      const alreadyPaid = paidStudentIds.has(String(student.id));

      if (alreadyPaid) {
        await supabase
          .from('physical_fees')
          .delete()
          .eq('course_id', course.id)
          .eq('student_id', student.id)
          .eq('billing_month', activeMonth);
        alert(t.feeUnpaidAlert);
      } else {
        await supabase.from('physical_fees').insert([
          {
            course_id: course.id,
            student_id: student.id,
            billing_month: activeMonth,
            status: 'Paid',
            amount_paid:
              student.fee_card_type === 'half'
                ? Math.round(Number(course.monthly_fee || 0) / 2)
                : Number(course.monthly_fee || 0)
          }
        ]);
        alert(t.feePaidAlert);
      }

      await loadPhysicalData(sessionDate);
    } catch (err: any) {
      alert('Fee Update Error: ' + err.message);
    } finally {
      setMarkingId(null);
    }
  };

  const handleOpenPhysicalReport = async (student: any) => {
    setSelectedStudent(student);
    setExamTitle('');
    setMarksObtained('');
    setTotalMarks('100');
    setTeacherRemark('');

    const [{ data: marksRows }, { data: stuAttRows }, { data: allCourseAtt }] = await Promise.all([
      supabase
        .from('physical_marks')
        .select('*')
        .eq('course_id', course.id)
        .eq('student_id', student.id)
        .order('exam_date', { ascending: false }),
      supabase
        .from('physical_attendance')
        .select('*')
        .eq('course_id', course.id)
        .eq('student_id', student.id)
        .order('session_date', { ascending: false }),
      supabase
        .from('physical_attendance')
        .select('session_date')
        .eq('course_id', course.id)
    ]);

    setManualMarksList(marksRows || []);
    setStudentAllAttendance(stuAttRows || []);

    const uniqueDates = new Set((allCourseAtt || []).map((r: any) => r.session_date));
    setTotalClassSessions(Math.max(uniqueDates.size, (stuAttRows || []).length));
  };

  const handleSaveManualMark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !examTitle.trim() || marksObtained === '') return;
    setIsSavingMark(true);

    try {
      const { error } = await supabase.from('physical_marks').insert([
        {
          course_id: course.id,
          student_id: selectedStudent.id,
          exam_title: examTitle.trim(),
          marks_obtained: Number(marksObtained),
          total_marks: Number(totalMarks) || 100,
          teacher_remark: teacherRemark.trim() || null,
          exam_date: sessionDate || todayStr
        }
      ]);

      if (error) throw new Error(error.message);

      alert(t.markSavedAlert);
      await handleOpenPhysicalReport(selectedStudent);
    } catch (err: any) {
      alert('Error saving mark: ' + err.message);
    } finally {
      setIsSavingMark(false);
    }
  };

  const handleSendWhatsAppReport = () => {
    if (!selectedStudent) return;

    const attended = studentAllAttendance.length;
    const held = Math.max(totalClassSessions, attended);
    const attPct = held > 0 ? Math.round((attended / held) * 100) : 100;

    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://sciencehubjaffna.com';
    const reportUrl = `${origin}/report/${selectedStudent.id}`;

    const latestRemarkItem = manualMarksList.find(
      (m: any) => m.teacher_remark && String(m.teacher_remark).trim() !== ''
    );
    const remarkLine = latestRemarkItem
      ? `\n💬 *Teacher Remark:* ${latestRemarkItem.teacher_remark}\n`
      : '';

    const marksSummary =
      manualMarksList.length === 0
        ? '• No physical exams recorded yet'
        : manualMarksList
            .slice(0, 6)
            .map((m) => {
              const pct =
                m.total_marks > 0 ? Math.round((m.marks_obtained / m.total_marks) * 100) : 0;
              return `• ${m.exam_title}: ${m.marks_obtained}/${m.total_marks} (${pct}%)`;
            })
            .join('\n');

    const msg =
      `📊 *Science Hub - Jaffna | Physical Class Progress Report*\n\n` +
      `👤 *Student:* ${selectedStudent.full_name} (${selectedStudent.index_number})\n` +
      `📚 *Class:* ${course.title}\n` +
      `📅 *Physical Attendance:* ${attended} / ${held} Days (${attPct}%)\n\n` +
      `📝 *Physical Exam & Paper Marks:*\n${marksSummary}\n` +
      remarkLine +
      `\n📈 *View Full Visual Progress Report (Charts, Absent Dates & Teacher Remarks):*\n` +
      `${reportUrl}\n\n` +
      `— *Science Hub - Jaffna*`;

    let digits = (selectedStudent.whatsapp_number || '').replace(/\D/g, '');
    if (digits.startsWith('0')) digits = '94' + digits.slice(1);
    else if (digits.length === 9 && digits.startsWith('7')) digits = '94' + digits;

    const url = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrintAllQrCards = () => {
    if (physicalStudents.length === 0) return;
    const logoUrl = `${window.location.origin}/logo.jpg`;
    const printWin = window.open('', '_blank', 'width=900,height=1100');
    if (!printWin) return;

    const cardsHtml = physicalStudents
      .map((stu) => {
        const qrPayload = encodeURIComponent(`SHJ|INDEX:${stu.index_number}|COURSE:${course.id}`);
        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrPayload}`;
        return `
          <div class="card">
            <div class="brand">
              <img src="${logoUrl}" alt="Logo" />
              <div>
                <strong>SCIENCE HUB - JAFFNA</strong>
                <span>${course.title}</span>
              </div>
            </div>
            <img class="qr" src="${qrImageUrl}" alt="QR" />
            <div class="name">${stu.full_name}</div>
            <div class="id-badge">${stu.index_number}</div>
            <div class="phone">📱 ${stu.whatsapp_number}</div>
          </div>
        `;
      })
      .join('');

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Physical Class QR ID Cards - ${course.title}</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
            body { margin: 0; padding: 16px; background: #fff; }
            .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
            .card { border: 2px solid #059669; border-radius: 16px; padding: 14px; text-align: center; page-break-inside: avoid; }
            .brand { display: flex; align-items: center; justify-content: center; gap: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 10px; text-align: left; }
            .brand img { width: 32px; height: 32px; border-radius: 50%; }
            .brand strong { display: block; font-size: 11px; color: #064e3b; }
            .brand span { font-size: 9px; color: #475569; }
            .qr { width: 135px; height: 135px; margin: 4px auto; display: block; }
            .name { font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 6px; }
            .id-badge { display: inline-block; background: #ecfdf5; color: #059669; border: 1px solid #10b981; padding: 2px 10px; border-radius: 999px; font-family: monospace; font-weight: 800; font-size: 12px; margin-top: 4px; }
            .phone { font-size: 10px; color: #64748b; margin-top: 4px; }
            @media print { @page { size: A4; margin: 10mm; } }
          </style>
        </head>
        <body>
          <div class="grid">${cardsHtml}</div>
          <script>window.onload = function() { setTimeout(function() { window.print(); }, 500); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  const handlePrintSingleQrCard = (student: any) => {
    const qrPayload = encodeURIComponent(`SHJ|INDEX:${student.index_number}|COURSE:${course.id}`);
    const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${qrPayload}`;
    const logoUrl = `${window.location.origin}/logo.jpg`;

    const printWin = window.open('', '_blank', 'width=480,height=640');
    if (!printWin) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Student QR ID Card - ${student.index_number}</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
            body { display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f8fafc; }
            .card { width: 320px; background: #ffffff; border: 3px solid #059669; border-radius: 20px; padding: 22px; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.08); }
            .brand { display: flex; align-items: center; justify-content: center; gap: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 14px; }
            .brand img { width: 42px; height: 42px; border-radius: 50%; }
            .brand h2 { margin: 0; font-size: 14px; color: #064e3b; font-weight: 800; }
            .brand p { margin: 0; font-size: 10px; color: #64748b; }
            .qr { width: 190px; height: 190px; margin: 6px auto; border: 1px solid #e2e8f0; padding: 8px; border-radius: 12px; }
            .name { font-size: 17px; font-weight: 800; color: #0f172a; margin-top: 10px; }
            .id-badge { display: inline-block; background: #ecfdf5; color: #059669; border: 1px solid #10b981; padding: 4px 12px; border-radius: 999px; font-family: monospace; font-weight: 800; font-size: 13px; margin-top: 6px; }
            .course { font-size: 11px; font-weight: 600; color: #475569; margin-top: 8px; }
            .note { font-size: 9px; color: #94a3b8; margin-top: 12px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="brand">
              <img src="${logoUrl}" alt="Logo" />
              <div style="text-align:left;">
                <h2>SCIENCE HUB - JAFFNA</h2>
                <p>Physical Class Student ID</p>
              </div>
            </div>
            <img class="qr" src="${qrImageUrl}" alt="QR Code" />
            <div class="name">${student.full_name}</div>
            <div class="id-badge">${student.index_number}</div>
            <div class="course">${course.title}</div>
            <div class="note">${t.scanInstruction}</div>
          </div>
          <script>
            window.onload = function() { setTimeout(function() { window.print(); }, 400); };
          </script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  const handlePrintPhysicalReport = () => {
    if (!selectedStudent) return;
    const attended = studentAllAttendance.length;
    const held = Math.max(totalClassSessions, attended);
    const attPct = held > 0 ? Math.round((attended / held) * 100) : 100;
    const logoUrl = `${window.location.origin}/logo.jpg`;

    const marksRowsHtml =
      manualMarksList.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:12px;">No physical exam marks recorded yet.</td></tr>`
        : manualMarksList
            .map((m) => {
              const pct =
                m.total_marks > 0 ? Math.round((m.marks_obtained / m.total_marks) * 100) : 0;
              return `
                <tr>
                  <td><strong>${m.exam_title}</strong></td>
                  <td>${m.exam_date}</td>
                  <td><strong>${m.marks_obtained} / ${m.total_marks}</strong></td>
                  <td>${pct}%</td>
                  <td>${m.teacher_remark || '-'}</td>
                </tr>
              `;
            })
            .join('');

    const printWin = window.open('', '_blank', 'width=850,height=1050');
    if (!printWin) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Physical Class Report - ${selectedStudent.full_name}</title>
          <style>
            * { box-sizing: border-box; font-family: 'Segoe UI', Arial, sans-serif; }
            body { padding: 28px; color: #0f172a; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #059669; padding-bottom: 14px; margin-bottom: 20px; }
            .brand { display: flex; align-items: center; gap: 12px; }
            .brand img { width: 58px; height: 58px; border-radius: 50%; }
            .box { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 12px; padding: 14px; display: flex; justify-content: space-between; margin-bottom: 18px; font-size: 12px; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
            .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 10px; }
            th { background: #f1f5f9; padding: 8px; text-align: left; border: 1px solid #cbd5e1; }
            td { padding: 8px; border: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="brand">
              <img src="${logoUrl}" alt="Logo" />
              <div>
                <h1 style="margin:0;font-size:20px;color:#064e3b;">SCIENCE HUB - JAFFNA</h1>
                <p style="margin:2px 0 0;font-size:12px;color:#475569;">Physical Class Progress & Attendance Report</p>
              </div>
            </div>
            <div style="text-align:right;font-size:11px;">
              <strong>Class:</strong> ${course.title}<br/>
              <strong>Date:</strong> ${new Date().toLocaleDateString()}
            </div>
          </div>

          <div class="box">
            <div><span style="color:#64748b;font-size:10px;">STUDENT NAME</span><br/><strong>${selectedStudent.full_name}</strong></div>
            <div><span style="color:#64748b;font-size:10px;">QR ID NUMBER</span><br/><strong>${selectedStudent.index_number}</strong></div>
            <div><span style="color:#64748b;font-size:10px;">WHATSAPP</span><br/><strong>${selectedStudent.whatsapp_number}</strong></div>
          </div>

          <div class="grid">
            <div class="card"><div style="font-size:10px;color:#64748b;">CLASSES HELD</div><div style="font-size:18px;font-weight:800;">${held} Days</div></div>
            <div class="card"><div style="font-size:10px;color:#64748b;">DAYS ATTENDED</div><div style="font-size:18px;font-weight:800;color:#059669;">${attended} Days</div></div>
            <div class="card"><div style="font-size:10px;color:#64748b;">ATTENDANCE RATE</div><div style="font-size:18px;font-weight:800;color:#2563eb;">${attPct}%</div></div>
          </div>

          <h3 style="font-size:13px;margin-bottom:6px;">Physical Exam & Paper Marks + Remarks</h3>
          <table>
            <thead><tr><th>Exam / Paper</th><th>Date</th><th>Marks</th><th>Percentage</th><th>Teacher Remark</th></tr></thead>
            <tbody>${marksRowsHtml}</tbody>
          </table>

          <script>window.onload = function() { setTimeout(function() { window.print(); }, 300); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  const activeBillingMonth = sessionDate.slice(0, 7) || currentMonth;

  return (
    <div className="space-y-6">
      {/* Header & Date Selector */}
      <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-400" />
            <span>{t.physicalTabTitle}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">{t.physicalTabDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {physicalStudents.length > 0 && (
            <button
              type="button"
              onClick={handlePrintAllQrCards}
              className="px-4 py-2 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t.printAllCardsBtn}</span>
            </button>
          )}

          <div className="flex items-center gap-2.5 bg-[#070b14] px-4 py-2.5 rounded-2xl border border-slate-800">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-300">{t.sessionDateLabel}:</span>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="bg-transparent text-xs font-mono font-bold text-white focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Main Split: Left = Register Physical Student + Fast QR Scan | Right = Physical Student Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* 1. Register New Physical Student Directly */}
          <form
            onSubmit={handleRegisterPhysicalStudent}
            className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl"
          >
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <span>{t.registerPhysicalTitle}</span>
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {t.registerPhysicalDesc}
            </p>

            <div className="space-y-2.5">
              <input
                type="text"
                placeholder={t.stuNamePlaceholder}
                value={newStuName}
                onChange={(e) => setNewStuName(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                required
              />

              <input
                type="text"
                placeholder={t.stuWhatsappPlaceholder}
                value={newStuWhatsapp}
                onChange={(e) => setNewStuWhatsapp(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                required
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="ID (Auto PHY-XXXX)"
                  value={newStuIndex}
                  onChange={(e) => setNewStuIndex(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />

                <select
                  value={newStuFeeCard}
                  onChange={(e) => setNewStuFeeCard(e.target.value as 'full' | 'half' | 'free')}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-emerald-300 focus:outline-none cursor-pointer"
                >
                  <option value="full">Full Card (100%)</option>
                  <option value="half">Half Card (50%)</option>
                  <option value="free">Free Card</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/30 disabled:opacity-50"
            >
              {isRegistering ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
              <span>{isRegistering ? t.registeringBtn : t.registerGenerateQrBtn}</span>
            </button>
          </form>

          {/* 2. Fast QR Scanner / Index Check-in */}
          <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <QrCode className="w-4 h-4 text-blue-400" />
              <span>{t.qrScannerTitle}</span>
            </h4>

            <form onSubmit={handleQuickScanSubmit} className="space-y-3">
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder={t.qrScannerPlaceholder}
                className="w-full bg-[#070b14] border border-blue-500/40 rounded-xl px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-blue-400"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.markPresentBtn}</span>
              </button>
            </form>

            {lastScannedStudent && (
              <div
                className={`p-4 rounded-2xl border space-y-1.5 ${
                  lastScannedStudent.isPaid
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">{t.lastScanBanner}</span>
                  <span className="text-slate-300">{lastScannedStudent.time}</span>
                </div>
                <h5 className="font-bold text-sm text-white">
                  {lastScannedStudent.student.full_name}
                </h5>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-mono text-purple-300">
                    {lastScannedStudent.student.index_number}
                  </span>
                  {lastScannedStudent.isPaid ? (
                    <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> {t.paidStatus} ({activeBillingMonth})
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {t.unpaidStatus} ({activeBillingMonth})
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Physical Class Student Roster */}
        <div className="lg:col-span-2 bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>
                {t.rosterTitle} ({physicalStudents.length})
              </span>
            </h4>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
              {t.presentToday}: {presentStudentIds.size} / {physicalStudents.length}
            </span>
          </div>

          {loadingData ? (
            <div className="py-12 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading physical class data...
            </div>
          ) : physicalStudents.length === 0 ? (
            <p className="text-xs text-slate-500 py-12 text-center">{t.noStudentsMsg}</p>
          ) : (
            <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
              {physicalStudents.map((st) => {
                const isPresent = presentStudentIds.has(String(st.id));
                const isFreeCard = st.fee_card_type === 'free';
                const isHalfCard = st.fee_card_type === 'half';
                const isMonthPaid = isFreeCard || paidStudentIds.has(String(st.id));

                return (
                  <div
                    key={st.id}
                    className={`p-4 rounded-2xl border transition flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                      isPresent
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : 'bg-[#131c31] border-slate-700/60'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="font-bold text-sm text-white">{st.full_name}</h5>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#070b14] text-emerald-300 border border-slate-700">
                          {st.index_number}
                        </span>

                        {isFreeCard ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {t.freeCardStatus}
                          </span>
                        ) : isMonthPaid ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            {t.paidStatus} ({activeBillingMonth})
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30">
                            {t.unpaidStatus} ({activeBillingMonth})
                          </span>
                        )}

                        {isHalfCard && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                            {t.halfCardStatus}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400">📱 {st.whatsapp_number}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Present / Absent Toggle */}
                      <button
                        type="button"
                        disabled={markingId === st.id}
                        onClick={() => handleTogglePresent(st)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          isPresent
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                            : 'bg-slate-800 hover:bg-emerald-600/30 text-slate-300 hover:text-emerald-300 border border-slate-700'
                        }`}
                      >
                        {isPresent ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        <span>{isPresent ? t.presentToday : t.absentToday}</span>
                      </button>

                      {/* Mark Monthly Physical Card Paid */}
                      {!isFreeCard && (
                        <button
                          type="button"
                          disabled={markingId === st.id}
                          onClick={() => handleToggleMonthFeePaid(st)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                            isMonthPaid
                              ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                              : 'bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>{isMonthPaid ? t.undoPaidBtn : t.markCardPaidBtn}</span>
                        </button>
                      )}

                      {/* Student QR ID Card */}
                      <button
                        type="button"
                        onClick={() => setQrModalStudent(st)}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-purple-600 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>{t.qrCardBtn}</span>
                      </button>

                      {/* Physical Report & Manual Marks */}
                      <button
                        type="button"
                        onClick={() => handleOpenPhysicalReport(st)}
                        className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>{t.reportBtn}</span>
                      </button>

                      {/* Delete Student */}
                      <button
                        type="button"
                        onClick={() => handleDeletePhysicalStudent(st)}
                        className="p-2 rounded-xl bg-slate-800/80 hover:bg-red-600/20 text-slate-400 hover:text-red-400 transition cursor-pointer"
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

      {/* ================= QR ID CARD MODAL ================= */}
      {qrModalStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-[#0c1322] border border-slate-800 rounded-3xl w-full max-w-sm p-6 text-center space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Physical Class QR ID Card
              </span>
              <button
                onClick={() => setQrModalStudent(null)}
                className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl w-fit mx-auto shadow-lg">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                  `SHJ|INDEX:${qrModalStudent.index_number}|COURSE:${course.id}`
                )}`}
                alt="Student QR Code"
                className="w-44 h-44"
              />
            </div>

            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">{qrModalStudent.full_name}</h4>
              <p className="text-xs font-mono text-emerald-400 font-bold">
                {qrModalStudent.index_number}
              </p>
              <p className="text-[11px] text-slate-400">{course.title}</p>
            </div>

            <button
              type="button"
              onClick={() => handlePrintSingleQrCard(qrModalStudent)}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t.downloadQrPng}</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= PHYSICAL REPORT & MANUAL MARKS + REMARKS MODAL ================= */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0c1322] border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-6 md:p-8 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>{selectedStudent.full_name}</span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {selectedStudent.index_number}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  📱 {selectedStudent.whatsapp_number} • {course.title}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSendWhatsAppReport}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-emerald-600/20"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{t.sendWhatsappReportBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPhysicalReport}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t.printReportBtn}</span>
                </button>

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Attendance Summary */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#131c31] border border-slate-700/50 p-4 rounded-2xl text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">
                  {t.totalSessionsLabel}
                </span>
                <h4 className="text-xl font-black text-white mt-1">
                  {Math.max(totalClassSessions, studentAllAttendance.length)}
                </h4>
              </div>
              <div className="bg-[#131c31] border border-slate-700/50 p-4 rounded-2xl text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">
                  {t.attendedDaysLabel}
                </span>
                <h4 className="text-xl font-black text-emerald-400 mt-1">
                  {studentAllAttendance.length}
                </h4>
              </div>
              <div className="bg-[#131c31] border border-slate-700/50 p-4 rounded-2xl text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">
                  {t.attendanceRateLabel}
                </span>
                <h4 className="text-xl font-black text-blue-400 mt-1">
                  {Math.max(totalClassSessions, studentAllAttendance.length) > 0
                    ? Math.round(
                        (studentAllAttendance.length /
                          Math.max(totalClassSessions, studentAllAttendance.length)) *
                          100
                      )
                    : 100}
                  %
                </h4>
              </div>
            </div>

            {/* Add Manual Physical Exam Mark + Teacher Remark */}
            <form
              onSubmit={handleSaveManualMark}
              className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-3"
            >
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                <span>{t.manualMarksTitle}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  placeholder={t.examNamePlaceholder}
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="sm:col-span-2 bg-[#0c1322] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                  required
                />
                <input
                  type="number"
                  placeholder={t.marksObtainedPlaceholder}
                  value={marksObtained}
                  onChange={(e) => setMarksObtained(e.target.value)}
                  className="bg-[#0c1322] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                  required
                />
                <input
                  type="number"
                  placeholder={t.totalMarksPlaceholder}
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  className="bg-[#0c1322] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white font-mono"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  placeholder={t.teacherRemarkPlaceholder}
                  value={teacherRemark}
                  onChange={(e) => setTeacherRemark(e.target.value)}
                  className="flex-1 bg-[#0c1322] border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={isSavingMark}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
                >
                  {isSavingMark ? 'Saving...' : t.saveMarkBtn}
                </button>
              </div>
            </form>

            {/* Recorded Manual Marks & Remarks List */}
            <div className="space-y-2.5">
              {manualMarksList.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">{t.noManualMarks}</p>
              ) : (
                manualMarksList.map((m) => {
                  const pct =
                    m.total_marks > 0 ? Math.round((m.marks_obtained / m.total_marks) * 100) : 0;
                  return (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-2xl bg-[#131c31] border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <h5 className="text-xs font-bold text-white">{m.exam_title}</h5>
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 font-mono">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {m.exam_date}
                          </span>
                        </div>
                        {m.teacher_remark && (
                          <p className="text-[11px] text-blue-300 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20 flex items-center gap-1.5 w-fit">
                            <MessageSquare className="w-3 h-3 flex-shrink-0" />
                            <span>{m.teacher_remark}</span>
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                          {m.marks_obtained} / {m.total_marks} ({pct}%)
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
