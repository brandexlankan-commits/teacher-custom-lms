'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import PhysicalClassTab from '@/components/PhysicalClassTab';
import PdfExamsTeacherTab from '@/components/PdfExamsTeacherTab';
import TeacherEssayPapers from '@/components/TeacherEssayPapers';
import { 
  Users, BookOpen, Video, HelpCircle, Plus, 
  Settings, CheckCircle2, ExternalLink, 
  ArrowLeft, Loader2, KeyRound, 
  Radio, Share2, Layers, AlertCircle, 
  Unlock, CreditCard, PlaySquare, FileText, Trash2,
  Copy, Key, BarChart3, Award, Calendar, X, LogOut, Upload, Clock,
  ShieldAlert, MessageSquare, ChevronDown, ChevronUp, Edit3, RefreshCw,
  TrendingUp, TrendingDown, Minus, Printer, ShieldCheck, Globe, QrCode, FolderPlus,
  Search, GraduationCap, Smartphone
} from 'lucide-react';

type Lang = 'en' | 'ta';
type PaymentType = 'full' | 'half' | 'free';

interface DraftQuestion {
  question_type: 'mcq' | 'free_answer';
  question_text: string;
  options: string[];
  correct_option: number;
  sample_answer: string;
  marks: number;
}

const TAMIL_MONTHS = [
  'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'
];

const TAMIL_SHORT_MONTHS = [
  'ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'
];

const UI_TEXT = {
  en: {
    checkingSession: 'Checking admin session...',
    adminAccessOnly: 'Admin Access Only',
    portalTagline: 'Teacher Master Login • Education changes the world',
    adminUsername: 'Admin Username',
    enterUsername: 'Enter username',
    password: 'Password',
    authenticating: 'Authenticating...',
    signInBtn: 'Sign In to Control Panel',
    teacherMasterPanel: 'Teacher Master Panel',
    classesHub: 'Classes Hub',
    studentManagementNav: 'Student Management',
    zoomAccount: 'Zoom Account',
    studentView: 'Student View',
    logout: 'Logout',

    // Top Student Management Sub-Tabs
    subTabLms: 'Learning Management System',
    subTabPhysical: 'Physical Class',
    allRegisteredStudentsTitle: 'All Registered LMS Students',
    searchStudentsPlaceholder: 'Search by name, Index No, or WhatsApp...',
    selectPhysicalClassLabel: 'Select Physical Class:',
    enrolledClassesLabel: 'Classes',

    // Zoom Config
    zoomCredsTitle: 'Zoom Account Credentials',
    zoomCredsDesc: 'Enter and save your Zoom Server-to-Server OAuth Account ID, Client ID, and Client Secret here.',
    zoomConnected: 'Zoom Account connected successfully!',
    zoomAccountId: 'Zoom Account ID',
    clientId: 'Client ID',
    clientSecret: 'Client Secret',
    saveZoomCreds: 'Save Zoom Credentials',
    zoomSavedAlert: 'Zoom API Credentials saved successfully!',

    // Classes List & Edit Class
    hubClassesTitle: 'Science Hub - Jaffna Classes',
    hubClassesDesc: 'Select a class to manage Zoom meetings, students, recordings, and tutes.',
    createNewClass: 'Create New Class',
    loadingClasses: 'Loading classes...',
    noClassesYet: 'No classes created yet. Click "Create New Class" to get started.',
    manageClassHub: 'Manage Class Hub',
    editClassTitle: 'Edit Class Details',
    editClassBtn: 'Edit Class',
    saveClassChangesBtn: 'Save Changes',
    classUpdatedAlert: 'Class details and monthly fee updated successfully! All enrolled students will now see the updated amount.',
    classTypeLabel: 'Class Type',
    deleteClassTitle: 'Delete Class',
    confirmDeleteClass: (title: string) => `Are you sure you want to delete "${title}"?`,
    classCreatedAlert: 'Class created successfully!',
    classNamePlaceholder: 'Class Name (e.g. 2026 A/L Biology)',
    gradePlaceholder: 'Grade (e.g. Grade 13 / 2026 A/L)',
    monthlyFeePlaceholder: 'Monthly Fee (e.g. 2500)',
    cancel: 'Cancel',
    createClassBtn: 'Create Class',

    // Class Hub & Tabs
    backToAllClasses: '← Back to all classes',
    liveMeetingActive: 'Scheduled Classes Active',
    tabZoom: 'Live Zoom Class',
    tabPhysical: 'Physical Class',
    tabStudents: 'Student Management',
    tabRecordings: 'Lesson Recordings',
    tabContent: 'Tutes & Notes',
    tabQuizzes: 'Exams & Quizzes',
    tabPdfExams: 'Live PDF Exams',
    tabEssayPapers: 'Structured & Essay Papers',

    // Tab 1: Zoom
    createZoomMeetingTitle: 'Schedule Protected Zoom Class',
    classTopic: 'Class Topic',
    classTopicPlaceholder: 'e.g. Unit 05 Discussion (Morning Session)',
    classDateLabel: 'Class Date (Sri Lanka)',
    startTimeLabel: 'Start Time',
    classNoteLabel: 'Class Note / Instructions for Students (Optional)',
    classNotePlaceholder: 'e.g. Please have the 2024 Past Paper Tute ready before joining.',
    totalDurationMins: 'Total Duration (Minutes)',
    minAttendanceStay: 'Min. Attendance Stay (Mins)',
    zoomSecurityNote: (mins: string) =>
      `Anti-Link-Sharing & Waiting Room enabled: Only enrolled, approved students logged in from their 1-device-locked LMS account can enter. Students leaving before ${mins || 30} mins are not marked Present.`,
    creatingMeeting: 'Scheduling Protected Class...',
    generateZoomMeeting: 'Schedule Protected Zoom Class',
    activeZoomDetails: 'Scheduled Zoom Classes',
    topicLabel: 'Topic',
    minStayBadge: 'Min Stay',
    passLabel: 'Pass',
    startClassAsHost: 'Start Class as Host',
    copyProtectedNotice: 'Copy Notice',
    syncZoomLogs: 'Sync Attendance',
    syncingZoomLogs: 'Syncing...',
    deleteScheduleTitle: 'Delete Schedule',
    confirmDeleteSchedule: (topic: string) => `Are you sure you want to delete the scheduled class "${topic}"? It will be removed from both Teacher and Student dashboards.`,
    scheduleDeletedAlert: 'Scheduled class deleted successfully!',
    noZoomMeetingYet: 'No Zoom classes scheduled for this course yet.',
    zoomCreatedAlert: 'Zoom Live Class scheduled with Anti-Link-Sharing & Attendance Verification!',
    configureZoomFirstAlert: 'Please go to the Zoom Account tab first, enter your Zoom Credentials, and click Save.',
    noticeCopiedAlert: 'Secure LMS Class Invite copied to clipboard!',
    noMeetingIdSyncAlert: 'No active Zoom meeting ID found to sync.',

    // Tab 2: Students & Slips
    enrollNewStudent: 'Enroll New Student',
    enrollDesc: "Enter the student's details and select one or more classes along with each class's payment card type.",
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Kasun Madushanka',
    whatsappNumber: 'WhatsApp Number',
    indexOptional: 'Index Number (Optional)',
    indexPlaceholder: 'Leave blank to auto-generate',
    customPassOptional: 'Custom Password (Optional)',
    customPassPlaceholder: 'Leave blank for a 6-digit PIN',
    selectClassesToEnroll: 'Select Classes & Fee Card Type',
    selectAtLeastOneClassAlert: 'Please select at least one class to enroll the student.',
    payFullLabel: 'Full (100%)',
    payHalfLabel: 'Half (50%)',
    payFreeLabel: 'Free Card',
    enrollGenerateBtn: 'Enroll & Generate Login Credentials',
    enrolledStudentsTitle: 'Enrolled Students & Parent Reports',
    totalLabel: 'Total',
    noStudentsYet: 'No students enrolled yet.',
    freeCardBadge: 'Free Card',
    halfCardBadge: 'Half Card (50%)',
    paidBadge: 'Paid',
    nextMonthOpen: 'Next Month Open',
    extendedUntil: 'Extended until',
    gracePeriodBadge: 'Grace Period (1st–5th)',
    paymentDueLocked: 'Payment Due (Locked)',
    deviceNotLinked: 'Not Linked Yet',
    userLabel: 'User',
    passShortLabel: 'Pass',
    btnAccess: 'Access',
    btnAddClass: '+ Class',
    btnReport: 'Report',
    btnLogin: 'WhatsApp',
    btnUnlock: 'Unlock',
    addClassesModalTitle: 'Manage Student Classes',
    addClassesModalDesc: 'Select additional classes to add. Untick or use Remove to deactivate a class already assigned. Existing payment and attendance history will be kept.',
    alreadyEnrolledTag: 'Already Enrolled',
    removeClassBtn: 'Remove',
    removeClassConfirm: (studentName: string, courseTitle: string) => `Remove ${studentName} from \"${courseTitle}\"? Access to this class will be deactivated. Payment, attendance and quiz history will be kept.`,
    classRemovedAlert: 'Student removed from this class. Existing records have been kept.',
    saveAssignedClassesBtn: 'Save Class Changes',
    noNewClassesSelectedAlert: 'Please select at least one new class to assign.',
    classesAssignedAlert: 'Class changes saved successfully!',
    deviceUnlockedAlert: 'Device unlocked successfully! The student can now log in from a new device.',
    slipsSectionTitle: 'Student Bank Slips & Payment Status',
    slipsSectionDesc: 'Review student bank slips by billing month and approve or reject payments.',
    slipsRecorded: 'Slips Recorded',
    noSlipsYet: 'No bank slips submitted yet.',
    statusApproved: 'Approved',
    statusRejected: 'Rejected',
    statusPending: 'Pending',
    statusAll: 'All',
    manualTeacherApproval: 'Manual Teacher Approval (No Slip)',
    viewUploadedSlip: 'View Uploaded Slip ➔',
    approveBtn: 'Approve',
    rejectBtn: 'Reject',

    // Tab 3: Recordings
    addRecordingTitle: 'Add Past Lesson Recording',
    addRecordingDesc: 'Enter the YouTube video link or video ID for the class lesson recording (set video to Unlisted on YouTube for privacy).',
    lessonTitle: 'Lesson Title',
    lessonTitlePlaceholder: 'e.g. Lesson 01 - Theory Revision',
    youtubeIdLabel: 'YouTube Video ID / URL',
    addRecordingBtn: 'Add Recording',
    uploadedRecordings: 'Uploaded Recordings',
    noRecordingsYet: 'No recordings added yet.',
    watchOnYoutube: 'Watch on YouTube',
    recordingAddedAlert: 'Recording added successfully!',
    confirmDeleteRec: 'Are you sure you want to remove this recording?',

    // Tab 4: Tutes
    uploadNewTute: 'Upload New Tute / PDF',
    tuteTitle: 'Tute Title',
    tuteTitlePlaceholder: 'e.g. Unit 01 Study Notes',
    selectPdfFile: 'Select PDF / Document File',
    uploadingTute: 'Uploading Tute...',
    uploadPdfMaterial: 'Upload PDF Material',
    activeTutes: 'Active Tutes',
    noTutesYet: 'No tutes uploaded yet.',
    downloadArrow: 'Download ➔',
    tuteUploadedAlert: 'Tute uploaded successfully!',
    confirmDeleteTute: 'Are you sure you want to remove this tute?',

    // Tab 5: Quizzes & Exams
    createExamOrQuiz: 'Create Online Exam or Timed Quiz',
    addMoreQuestionsTo: 'Add More Questions to:',
    questionsQueued: 'Question(s) Queued',
    cancelAdd: 'Cancel Add',
    assessmentMode: 'Assessment Mode',
    strictOnlineExam: 'Strict Online Exam',
    practiceQuiz: 'Practice Quiz',
    timerRule: 'Timer Rule',
    wholeExamTime: 'Whole Exam Time',
    perQuestionTime: 'Per-Question Time',
    examQuizTitle: 'Exam / Quiz Title',
    examTitlePlaceholder: 'e.g. Mid Exam - Term 01',
    totalTimeMins: 'Total Time (Minutes)',
    secondsPerQuestion: 'Seconds Per Question',
    antiCheatNote: 'Strict Anti-Cheat Enabled: Tab-switch strike auto-submit, copy/paste block, dynamic student watermark, question shuffle, and 1-attempt limit.',
    questionNum: 'Question',
    mcq4Options: 'MCQ (4 Options)',
    freeAnswer: 'Free Answer',
    marksLabel: 'Marks:',
    enterQuestionText: 'Enter question text...',
    optionLabel: 'Option',
    correctAnswer: 'Correct Answer:',
    addQuestionToQueue: 'Add Question to Queue',
    expectedAnswerPlaceholder: 'Model / Expected Answer (Optional — used for auto-check or teacher review)',
    addFreeAnswerQuestion: 'Add Free Answer Question',
    questionsQueueLabel: 'Questions Queue',
    saving: 'Saving...',
    publishBtn: 'Publish',
    saveAppendBtn: 'Save & Append Questions to',
    publishedExamsQuizzes: 'Published Exams & Quizzes',
    noExamsYet: 'No exams or quizzes published yet.',
    questionsCount: 'Questions',
    marksShort: 'Marks',
    minsTotal: 'Mins Total',
    perQuestionShort: 'Question',
    addMoreQuestionsBtn: 'Add More Questions',
    confirmDeleteQuiz: 'Are you sure you want to delete this exam/quiz and all its questions?',
    enterQuestionAlert: 'Please enter the question text.',
    enterAll4OptionsAlert: 'Please enter all 4 answer options for an MCQ question.',
    addAtLeastOneAlert: 'Please add at least one complete question before saving.',

    // Manual / Physical Exam Marks for LMS Students
    modeOnlineBuilder: 'Online Quiz / Exam',
    modeManualMarks: 'Manual / Physical Exam Marks',
    manualExamBuilderTitle: 'Enter Manual / Physical Paper Marks (LMS Students)',
    manualExamBuilderDesc: 'Record marks for physical papers or offline exams taken by LMS students. These marks automatically integrate into student progress charts, WhatsApp reports, and Parent PDFs.',
    manualPaperTitleLabel: 'Paper / Exam Title',
    manualPaperTitlePlaceholder: 'e.g. Term 01 Physical Paper - Part I',
    manualTotalMarksLabel: 'Total Marks',
    manualStudentsEnteredCount: 'Students Entered',
    manualStudentCol: 'Student',
    manualMarksCol: 'Marks',
    manualRemarkCol: 'Teacher Remark (Optional)',
    manualRemarkPlaceholder: 'e.g. Well done!',
    saveManualExamBtn: 'Publish & Save Manual Exam Marks',
    manualExamSavedAlert: (title: string, count: number) => `Manual exam "${title}" saved for ${count} student(s) and integrated into their progress reports!`,
    enterAtLeastOneStudentMarkAlert: 'Please enter marks for at least one student before saving.',
    manualExamBadge: 'Manual / Physical Paper',
    addSingleManualMarkBtn: '+ Add Manual Exam Mark',
    singleManualExamTitle: 'Add Manual / Physical Paper Mark',
    selectClassForManualLabel: 'Select Class',

    // Access Modal
    manageAccessTitle: 'Manage Student Access & Fees',
    opt1Title: '1. Manual Payment Approval (Without Student Slip Upload)',
    opt1Desc: 'Approve a specific billing month directly if the student sent the slip on WhatsApp or paid in cash.',
    markMonthPaid: 'Mark Month Paid',
    opt2Title: '2. Temporary Access Extension (Custom Due Date)',
    opt2Desc: 'Grant temporary access until a specific date (e.g. 15th of the month). Access locks automatically after that date.',
    until15th: 'Until 15th',
    clearBtn: 'Clear',
    opt3Title: '3. Class Payment Card Category (Full / Half / Free)',
    opt3Desc: 'Set whether this student pays Full Fee (100%), Half Card (50%), or holds a permanent Free Card for this class.',
    saveAccessRules: 'Save Access Rules',
    accessRulesUpdatedAlert: 'Student access rules updated successfully!',

    // Report Modal & PDF
    sendReportWhatsApp: 'Send Report to WhatsApp',
    downloadPrintPdf: 'Download / Print Parent PDF',
    preparingReport: 'Preparing official progress report...',
    examsQuizzesCard: 'Exams & Quizzes',
    overallAverageCard: 'Overall Average',
    verifiedAttendanceCard: 'Verified Attendance',
    daysLabel: 'Days',
    monthlyProgressTitle: 'Monthly Progress',
    classAttendanceLabel: 'Class Attendance',
    daysImproved: 'Days Improved',
    daysLower: 'Days Lower',
    consistentLabel: 'Consistent',
    classesLabel: 'Classes',
    examQuizAverageLabel: 'Exam & Quiz Average',
    improvedLabel: 'Improved',
    dropLabel: 'Drop',
    steadyLabel: 'Steady',
    avgLabel: 'Avg',
    examScoreChartTitle: 'Exam Score Progression Chart',
    latestExams: 'Latest',
    examsLabelShort: 'Exams',
    noChartData: 'No exam results available to plot chart yet.',
    distinctionLabel: '75%+ Distinction',
    meritLabel: '50-74% Merit',
    needsFocusLabel: '<50% Needs Focus',
    examMarksRemarksTitle: 'Exam Marks, Answers & Teacher Remarks',
    noExamsAttempted: 'This student has not taken any exams or quizzes yet.',
    dateLabel: 'Date',
    tabSwitches: 'Tab Switches',
    remarkLabel: 'Remark',
    scoreLabel: 'Score',
    reviewRemarkBtn: 'Review & Remark',
    hideAnswersBtn: 'Hide Answers',
    answersBreakdown: 'Student Answers Breakdown',
    loadingQuestions: 'Loading questions...',
    studentAnswerLabel: 'Student Answer',
    noAnswerSubmitted: '(No answer submitted)',
    expectedAnswerLabel: 'Expected Answer',
    studentSelectedLabel: 'Student Selected',
    timedOutUnanswered: '(Timed Out / Unanswered)',
    correctAnswerLabel: 'Correct Answer',
    teacherRemarkReviewTitle: 'Teacher Remark & Score Review for',
    finalMarksLabel: 'Final Marks',
    teacherRemarkInputLabel: 'Teacher Remark / Comment (Included in Parent PDF Report & Student Hub)',
    teacherRemarkPlaceholder: 'e.g. Good progress! Review Unit 2 theory questions carefully.',
    saveRemarkMarksBtn: 'Save Remark & Marks',
    remarkSavedAlert: 'Teacher remark and score saved for this exam!',
    zoomAttendanceHistory: 'Zoom Class Attendance History (By Class)',
    noAttendanceRecords: 'No attendance records found.',
    allowPopupsAlert: 'Please allow pop-ups in your browser to download/print the PDF report.',

    // Printable Parent PDF
    pdfSubtitle: 'Official Student Progress Report • Education changes the world',
    pdfIssuedDate: 'Issued Date:',
    pdfClass: 'Class:',
    pdfStudentName: 'STUDENT NAME',
    pdfIndexNumber: 'INDEX NUMBER',
    pdfContactWhatsapp: 'CONTACT / WHATSAPP',
    pdfVerifiedSessionsTitle: 'Verified Classes Attended',
    pdfSessionsUnit: 'Sessions',
    pdfExamsCompletedTitle: 'Exams & Quizzes Completed',
    pdfAssessmentsUnit: 'Assessments',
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
    pdfChartTitle: 'Exam & Quiz Performance Chart',
    pdfNoChartScores: 'No exam scores available to chart yet.',
    pdfMarksTableTitle: 'Exam Marks & Teacher Remarks',
    pdfColExamTitle: 'Exam / Quiz Title',
    pdfColDate: 'Date',
    pdfColMarks: 'Marks',
    pdfColPct: 'Percentage',
    pdfColRemark: 'Teacher Remark',
    pdfNoExamsRow: 'No exams or quizzes attempted yet.',
    pdfAttTableTitle: 'Class Attendance Log',
    pdfColClassName: 'Class Name',
    pdfColDuration: 'Verified Duration',
    pdfColStatus: 'Status',
    pdfNoAttRow: 'No attendance logs recorded yet.',
    pdfMinsUnit: 'mins',
    pdfFooterPortal: 'Science Hub - Jaffna • Official Learning Portal',
    pdfTeacherSig: 'Class Teacher Signature'
  },

  ta: {
    checkingSession: 'நிர்வாக அமர்வு சரிபார்க்கப்படுகிறது...',
    adminAccessOnly: 'நிர்வாக அணுகல் மட்டும்',
    portalTagline: 'ஆசிரியர் முதன்மை உள்நுழைவு • கல்வி உலகை மாற்றும்',
    adminUsername: 'நிர்வாகப் பயனர்பெயர்',
    enterUsername: 'பயனர்பெயரை உள்ளிடவும்',
    password: 'கடவுச்சொல்',
    authenticating: 'சரிபார்க்கப்படுகிறது...',
    signInBtn: 'கட்டுப்பாட்டுப் பலகத்தில் உள்நுழையவும்',
    teacherMasterPanel: 'ஆசிரியர் முதன்மைப் பலகம்',
    classesHub: 'வகுப்புகள் மையம்',
    studentManagementNav: 'மாணவர் நிர்வாகம்',
    zoomAccount: 'Zoom கணக்கு',
    studentView: 'மாணவர் பார்வை',
    logout: 'வெளியேறு',

    // Top Student Management Sub-Tabs
    subTabLms: 'கற்றல் முகாமைத்துவ முறைமை (LMS)',
    subTabPhysical: 'நேரடி வகுப்பு (Physical Class)',
    allRegisteredStudentsTitle: 'பதிவு செய்யப்பட்ட அனைத்து LMS மாணவர்கள்',
    searchStudentsPlaceholder: 'பெயர், சுட்டெண் அல்லது WhatsApp மூலம் தேடுக...',
    selectPhysicalClassLabel: 'நேரடி வகுப்பைத் தேர்ந்தெடுக்கவும்:',
    enrolledClassesLabel: 'வகுப்புகள்',

    // Zoom Config
    zoomCredsTitle: 'Zoom கணக்கு விவரங்கள்',
    zoomCredsDesc: 'உங்கள் Zoom Server-to-Server OAuth Account ID, Client ID மற்றும் Client Secret ஆகியவற்றை இங்கே உள்ளிட்டு சேமிக்கவும்.',
    zoomConnected: 'Zoom கணக்கு வெற்றிகரமாக இணைக்கப்பட்டுள்ளது!',
    zoomAccountId: 'Zoom கணக்கு ஐடி (Account ID)',
    clientId: 'கிளையன்ட் ஐடி (Client ID)',
    clientSecret: 'கிளையன்ட் ரகசியம் (Client Secret)',
    saveZoomCreds: 'Zoom விவரங்களைச் சேமி',
    zoomSavedAlert: 'Zoom API விவரங்கள் வெற்றிகரமாகச் சேமிக்கப்பட்டன!',

    // Classes List & Edit Class
    hubClassesTitle: 'Science Hub - Jaffna வகுப்புகள்',
    hubClassesDesc: 'Zoom வகுப்புகள், மாணவர்கள், பதிவுகள் மற்றும் குறிப்புகளை நிர்வகிக்க ஒரு வகுப்பைத் தேர்ந்தெடுக்கவும்.',
    createNewClass: 'புதிய வகுப்பை உருவாக்கு',
    loadingClasses: 'வகுப்புகள் ஏற்றப்படுகின்றன...',
    noClassesYet: 'இதுவரை வகுப்புகள் எதுவும் உருவாக்கப்படவில்லை. தொடங்க "புதிய வகுப்பை உருவாக்கு" என்பதைக் கிளிக் செய்யவும்.',
    manageClassHub: 'வகுப்பை நிர்வகி',
    editClassTitle: 'வகுப்பு விவரங்களைத் திருத்து',
    editClassBtn: 'வகுப்பைத் திருத்து',
    saveClassChangesBtn: 'மாற்றங்களைச் சேமி',
    classUpdatedAlert: 'வகுப்பு விவரங்கள் மற்றும் மாதாந்தக் கட்டணம் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!',
    classTypeLabel: 'வகுப்பு வகை',
    deleteClassTitle: 'வகுப்பை நீக்கு',
    confirmDeleteClass: (title: string) => `"${title}" வகுப்பை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`,
    classCreatedAlert: 'வகுப்பு வெற்றிகரமாக உருவாக்கப்பட்டது!',
    classNamePlaceholder: 'வகுப்பின் பெயர் (உதா: 2026 A/L உயிரியல்)',
    gradePlaceholder: 'தரம் (உதா: தரம் 13 / 2026 A/L)',
    monthlyFeePlaceholder: 'மாதாந்தக் கட்டணம் (உதா: 2500)',
    cancel: 'ரத்து செய்',
    createClassBtn: 'வகுப்பை உருவாக்கு',

    // Class Hub & Tabs
    backToAllClasses: '← அனைத்து வகுப்புகளுக்கும் திரும்பு',
    liveMeetingActive: 'திட்டமிடப்பட்ட வகுப்புகள் செயலில் உள்ளன',
    tabZoom: 'நேரடி Zoom வகுப்பு',
    tabPhysical: 'நேரடி வகுப்பு (Physical)',
    tabStudents: 'மாணவர் நிர்வாகம்',
    tabRecordings: 'பாடப் பதிவுகள்',
    tabContent: 'பயிற்சித் தாள்கள் & குறிப்புகள்',
    tabQuizzes: 'பரீட்சைகள் & வினாவிடைகள்',
    tabPdfExams: 'நேரலை PDF பரீட்சைகள்',
    tabEssayPapers: 'கட்டமைப்பு மற்றும் கட்டுரை வினாத்தாள்கள்',

    // Tab 1: Zoom
    createZoomMeetingTitle: 'பாதுகாக்கப்பட்ட Zoom வகுப்பைத் திட்டமிடு',
    classTopic: 'வகுப்புத் தலைப்பு',
    classTopicPlaceholder: 'உதா: அலகு 05 கலந்துரையாடல் (காலை வகுப்பு)',
    classDateLabel: 'வகுப்பு திகதி (இலங்கை நேரம்)',
    startTimeLabel: 'ஆரம்ப நேரம்',
    classNoteLabel: 'மாணவர்களுக்கான குறிப்பு / அறிவுறுத்தல் (விரும்பினால்)',
    classNotePlaceholder: 'உதா: வகுப்பிற்கு முன் 2024 கடந்தகால வினாத்தாளைத் தயாராக வைத்திருக்கவும்.',
    totalDurationMins: 'மொத்த நேரம் (நிமிடங்கள்)',
    minAttendanceStay: 'குறைந்தபட்ச வருகை நேரம் (நிமிடங்கள்)',
    zoomSecurityNote: (mins: string) =>
      `இணைப்புப் பகிர்வுத் தடுப்பு & Waiting Room செயலில் உள்ளது: 1-சாதனப் பூட்டு கொண்ட LMS கணக்கில் உள்நுழைந்த அங்கீகரிக்கப்பட்ட மாணவர்கள் மட்டுமே இணைய முடியும். ${mins || 30} நிமிடங்களுக்கு முன் வெளியேறும் மாணவர்களுக்கு வருகை (Present) பதிவு செய்யப்படாது.`,
    creatingMeeting: 'வகுப்பு திட்டமிடப்படுகிறது...',
    generateZoomMeeting: 'பாதுகாக்கப்பட்ட Zoom வகுப்பைத் திட்டமிடு',
    activeZoomDetails: 'திட்டமிடப்பட்ட Zoom வகுப்புகள்',
    topicLabel: 'தலைப்பு',
    minStayBadge: 'குறைந்தபட்ச நேரம்',
    passLabel: 'கடவுச்சொல்',
    startClassAsHost: 'ஆசிரியராக வகுப்பைத் தொடங்கு',
    copyProtectedNotice: 'அறிவிப்பை நகலெடு',
    syncZoomLogs: 'வருகை ஒத்திசை',
    syncingZoomLogs: 'ஒத்திசைக்கப்படுகிறது...',
    deleteScheduleTitle: 'திட்டத்தை நீக்கு',
    confirmDeleteSchedule: (topic: string) => `"${topic}" வகுப்புத் திட்டத்தை நிச்சயமாக நீக்க விரும்புகிறீர்களா? இது ஆசிரியர் மற்றும் மாணவர் பக்கங்களிலிருந்து நீக்கப்படும்.`,
    scheduleDeletedAlert: 'திட்டமிடப்பட்ட வகுப்பு வெற்றிகரமாக நீக்கப்பட்டது!',
    noZoomMeetingYet: 'இந்த வகுப்பிற்கு இதுவரை Zoom வகுப்புகள் எதுவும் திட்டமிடப்படவில்லை.',
    zoomCreatedAlert: 'இணைப்புப் பகிர்வுத் தடுப்பு மற்றும் வருகைச் சரிபார்ப்புடன் Zoom நேரடி வகுப்பு திட்டமிடப்பட்டது!',
    configureZoomFirstAlert: 'முதலில் Zoom கணக்கு பகுதிக்குச் சென்று, உங்கள் Zoom விவரங்களை உள்ளிட்டு சேமிக்கவும்.',
    noticeCopiedAlert: 'பாதுகாக்கப்பட்ட LMS வகுப்பு அழைப்பு நகலெடுக்கப்பட்டது!',
    noMeetingIdSyncAlert: 'ஒத்திசைக்க செயலில் உள்ள Zoom Meeting ID எதுவும் காணப்படவில்லை.',

    // Tab 2: Students & Slips
    enrollNewStudent: 'புதிய மாணவரை இணை',
    enrollDesc: 'மாணவரின் விவரங்களை உள்ளிட்டு ஒன்று அல்லது அதற்கு மேற்பட்ட வகுப்புகளையும் கட்டண வகையையும் தேர்ந்தெடுக்கவும்.',
    fullName: 'முழுப் பெயர்',
    fullNamePlaceholder: 'உதா: கசுன் மதுஷங்க',
    whatsappNumber: 'WhatsApp எண்',
    indexOptional: 'சுட்டெண் / Index Number (விரும்பினால்)',
    indexPlaceholder: 'தானாக உருவாக்க காலியாக விடவும்',
    customPassOptional: 'தனிப்பயன் கடவுச்சொல் (விரும்பினால்)',
    customPassPlaceholder: '6-இலக்க PIN எண்ணிற்கு காலியாக விடவும்',
    selectClassesToEnroll: 'வகுப்புகள் & கட்டண வகையைத் தேர்ந்தெடுக்கவும்',
    selectAtLeastOneClassAlert: 'மாணவரை இணைக்க குறைந்தது ஒரு வகுப்பையாவது தேர்ந்தெடுக்கவும்.',
    payFullLabel: 'முழுக் கட்டணம் (100%)',
    payHalfLabel: 'அரை அட்டை (50%)',
    payFreeLabel: 'இலவச அட்டை (Free)',
    enrollGenerateBtn: 'இணைத்து உள்நுழைவு விவரங்களை உருவாக்கு',
    enrolledStudentsTitle: 'இணைந்த மாணவர்கள் & பெற்றோர் அறிக்கைகள்',
    totalLabel: 'மொத்தம்',
    noStudentsYet: 'இதுவரை மாணவர்கள் எவரும் இணைக்கப்படவில்லை.',
    freeCardBadge: 'இலவச அட்டை (Free Card)',
    halfCardBadge: 'அரை அட்டை (50%)',
    paidBadge: 'கட்டணம் செலுத்தப்பட்டது',
    nextMonthOpen: 'அடுத்த மாதம் திறந்துள்ளது',
    extendedUntil: 'நீட்டிக்கப்பட்ட திகதி:',
    gracePeriodBadge: 'சலுகைக் காலம் (1–5 திகதி)',
    paymentDueLocked: 'கட்டணம் நிலுவை (பூட்டப்பட்டுள்ளது)',
    deviceNotLinked: 'சாதனம் இணைக்கப்படவில்லை',
    userLabel: 'பயனர்',
    passShortLabel: 'கடவுச்சொல்',
    btnAccess: 'அணுகல்',
    btnAddClass: '+ வகுப்பு',
    btnReport: 'அறிக்கை',
    btnLogin: 'WhatsApp',
    btnUnlock: 'பூட்டு நீக்கு',
    addClassesModalTitle: 'மாணவர் வகுப்புகளை நிர்வகி',
    addClassesModalDesc: 'புதிய வகுப்புகளைச் சேர்க்கவும். ஏற்கனவே இணைக்கப்பட்ட வகுப்பைத் தேர்வுநீக்கி அல்லது Remove அழுத்தி செயலிழக்கச் செய்யலாம். பழைய கட்டணம் மற்றும் வருகைப் பதிவுகள் பாதுகாக்கப்படும்.',
    alreadyEnrolledTag: 'ஏற்கனவே இணைந்துள்ளார்',
    removeClassBtn: 'நீக்கு',
    removeClassConfirm: (studentName: string, courseTitle: string) => `${studentName} மாணவரை \"${courseTitle}\" வகுப்பிலிருந்து நீக்க விரும்புகிறீர்களா? வகுப்பு அணுகல் செயலிழக்கப்படும். பழைய கட்டணம், வருகை மற்றும் வினாடி வினா பதிவுகள் பாதுகாக்கப்படும்.`,
    classRemovedAlert: 'மாணவர் இந்த வகுப்பிலிருந்து வெற்றிகரமாக நீக்கப்பட்டார். பழைய பதிவுகள் பாதுகாக்கப்பட்டுள்ளன.',
    saveAssignedClassesBtn: 'வகுப்பு மாற்றங்களைச் சேமி',
    noNewClassesSelectedAlert: 'தயவுசெய்து குறைந்தது ஒரு புதிய வகுப்பையாவது தேர்ந்தெடுக்கவும்.',
    classesAssignedAlert: 'வகுப்பு மாற்றங்கள் வெற்றிகரமாகச் சேமிக்கப்பட்டன!',
    deviceUnlockedAlert: 'சாதனப் பூட்டு வெற்றிகரமாக நீக்கப்பட்டது! மாணவர் இப்போது புதிய சாதனத்திலிருந்து உள்நுழையலாம்.',
    slipsSectionTitle: 'மாணவர் வங்கிப் பற்றுச்சீட்டுகள் & கட்டண நிலை',
    slipsSectionDesc: 'மாதாந்தக் கட்டணப் பற்றுச்சீட்டுகளைப் பரிசீலித்து அனுமதிக்கவும் அல்லது நிராகரிக்கவும்.',
    slipsRecorded: 'பற்றுச்சீட்டுகள் பதிவு',
    noSlipsYet: 'இதுவரை வங்கிப் பற்றுச்சீட்டுகள் எதுவும் சமர்ப்பிக்கப்படவில்லை.',
    statusApproved: 'அனுமதிக்கப்பட்டது',
    statusRejected: 'நிராகரிக்கப்பட்டது',
    statusPending: 'நிலுவையில்',
    statusAll: 'அனைத்தும்',
    manualTeacherApproval: 'ஆசிரியரின் நேரடி அனுமதி (பற்றுச்சீட்டு இல்லை)',
    viewUploadedSlip: 'பதிவேற்றிய பற்றுச்சீட்டைப் பார் ➔',
    approveBtn: 'அனுமதி',
    rejectBtn: 'நிராகரி',

    // Tab 3: Recordings
    addRecordingTitle: 'கடந்த பாடப் பதிவைச் சேர்',
    addRecordingDesc: 'வகுப்புப் பாடப் பதிவிற்கான YouTube வீடியோ இணைப்பு அல்லது வீடியோ ஐடியை உள்ளிடவும் (பாதுகாப்பிற்காக YouTube-இல் Unlisted என வைக்கவும்).',
    lessonTitle: 'பாடத் தலைப்பு',
    lessonTitlePlaceholder: 'உதா: பாடம் 01 - கொள்கை மீட்டல்',
    youtubeIdLabel: 'YouTube வீடியோ ID / இணைப்பு',
    addRecordingBtn: 'பதிவைச் சேர்',
    uploadedRecordings: 'பதிவேற்றப்பட்ட பதிவுகள்',
    noRecordingsYet: 'இதுவரை பதிவுகள் எதுவும் சேர்க்கப்படவில்லை.',
    watchOnYoutube: 'YouTube-இல் பார்',
    recordingAddedAlert: 'பாடப் பதிவு வெற்றிகரமாகச் சேர்க்கப்பட்டது!',
    confirmDeleteRec: 'இந்தப் பதிவை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',

    // Tab 4: Tutes
    uploadNewTute: 'புதிய பயிற்சித் தாள் / PDF பதிவேற்று',
    tuteTitle: 'பயிற்சித் தாள் தலைப்பு',
    tuteTitlePlaceholder: 'உதா: அலகு 01 கற்றல் குறிப்புகள்',
    selectPdfFile: 'PDF / ஆவணக் கோப்பைத் தேர்ந்தெடுக்கவும்',
    uploadingTute: 'பதிவேற்றப்படுகிறது...',
    uploadPdfMaterial: 'PDF கோப்பைப் பதிவேற்று',
    activeTutes: 'செயலில் உள்ள பயிற்சித் தாள்கள்',
    noTutesYet: 'இதுவரை பயிற்சித் தாள்கள் எதுவும் பதிவேற்றப்படவில்லை.',
    downloadArrow: 'பதிவிறக்கு ➔',
    tuteUploadedAlert: 'பயிற்சித் தாள் வெற்றிகரமாகப் பதிவேற்றப்பட்டது!',
    confirmDeleteTute: 'இந்தப் பயிற்சித் தாளை நிச்சயமாக நீக்க விரும்புகிறீர்களா?',

    // Tab 5: Quizzes & Exams
    createExamOrQuiz: 'இணையப் பரீட்சை அல்லது நேர வினாவிடையை உருவாக்கு',
    addMoreQuestionsTo: 'மேலும் வினாக்களைச் சேர்:',
    questionsQueued: 'வினா(க்கள்) வரிசையில் உள்ளன',
    cancelAdd: 'சேர்ப்பதை ரத்து செய்',
    assessmentMode: 'மதிப்பீட்டு முறை',
    strictOnlineExam: 'கடுமையான இணையப் பரீட்சை',
    practiceQuiz: 'பயிற்சி வினாவிடை',
    timerRule: 'நேர விதி',
    wholeExamTime: 'முழுப் பரீட்சை நேரம்',
    perQuestionTime: 'ஒரு வினாவிற்கான நேரம்',
    examQuizTitle: 'பரீட்சை / வினாவிடைத் தலைப்பு',
    examTitlePlaceholder: 'உதா: இடைப்பரீட்சை - தவணை 01',
    totalTimeMins: 'மொத்த நேரம் (நிமிடங்கள்)',
    secondsPerQuestion: 'ஒரு வினாவிற்கான வினாடிகள்',
    antiCheatNote: 'கடுமையான மோசடித் தடுப்பு செயலில் உள்ளது: தாவல் மாற்றினால் (Tab-switch) தானாகச் சமர்ப்பித்தல், நகலெடுப்புத் தடை, மாணவர் வாட்டர்மார்க், வினாக்கள் குலைப்பு மற்றும் 1-முயற்சி வரம்பு.',
    questionNum: 'வினா',
    mcq4Options: 'பல்தேர்வு வினா (4 தெரிவுகள்)',
    freeAnswer: 'சுய விடை (Free Answer)',
    marksLabel: 'புள்ளிகள்:',
    enterQuestionText: 'வினாவை உள்ளிடவும்...',
    optionLabel: 'தெரிவு',
    correctAnswer: 'சரியான விடை:',
    addQuestionToQueue: 'வினாவை வரிசையில் சேர்',
    expectedAnswerPlaceholder: 'மாதிரி / எதிர்பார்க்கப்படும் விடை (விரும்பினால் - ஆசிரியர் மதிப்பீட்டிற்கு)',
    addFreeAnswerQuestion: 'சுய விடை வினாவைச் சேர்',
    questionsQueueLabel: 'வினாக்கள் வரிசை',
    saving: 'சேமிக்கப்படுகிறது...',
    publishBtn: 'வெளியிடு:',
    saveAppendBtn: 'சேமித்து வினாக்களைச் சேர்:',
    publishedExamsQuizzes: 'வெளியிடப்பட்ட பரீட்சைகள் & வினாவிடைகள்',
    noExamsYet: 'இதுவரை பரீட்சைகள் அல்லது வினாவிடைகள் எதுவும் வெளியிடப்படவில்லை.',
    questionsCount: 'வினாக்கள்',
    marksShort: 'புள்ளிகள்',
    minsTotal: 'நிமிடங்கள் மொத்தம்',
    perQuestionShort: 'வினா',
    addMoreQuestionsBtn: 'மேலும் வினாக்களைச் சேர்',
    confirmDeleteQuiz: 'இந்தப் பரீட்சை / வினாவிடையையும் அதன் அனைத்து வினாக்களையும் நிச்சயமாக நீக்க விரும்புகிறீர்களா?',
    enterQuestionAlert: 'தயவுசெய்து வினாவை உள்ளிடவும்.',
    enterAll4OptionsAlert: 'பல்தேர்வு வினாவிற்கு 4 தெரிவுகளையும் உள்ளிடவும்.',
    addAtLeastOneAlert: 'சேமிப்பதற்கு முன் குறைந்தது ஒரு முழுமையான வினாவையாவது சேர்க்கவும்.',

    // Manual / Physical Exam Marks for LMS Students
    modeOnlineBuilder: 'இணைய வினாவிடை / பரீட்சை',
    modeManualMarks: 'நேரடி வினாத்தாள் புள்ளிகள் (Manual)',
    manualExamBuilderTitle: 'நேரடி வினாத்தாள் புள்ளிகளை உள்ளிடு (LMS மாணவர்கள்)',
    manualExamBuilderDesc: 'LMS மாணவர்கள் எழுதிய நேரடி வினாத்தாள்களின் (Physical Paper) புள்ளிகளை இங்கே உள்ளிடவும். இவை மாணவர்களின் முன்னேற்ற வரைபடம், WhatsApp அறிக்கை மற்றும் பெற்றோர் PDF அறிக்கையில் தானாகவே இணையும்.',
    manualPaperTitleLabel: 'வினாத்தாள் / பரீட்சைத் தலைப்பு',
    manualPaperTitlePlaceholder: 'உதா: தவணை 01 நேரடி வினாத்தாள் - பகுதி I',
    manualTotalMarksLabel: 'மொத்தப் புள்ளிகள்',
    manualStudentsEnteredCount: 'புள்ளிகள் உள்ளிடப்பட்ட மாணவர்கள்',
    manualStudentCol: 'மாணவர்',
    manualMarksCol: 'புள்ளிகள்',
    manualRemarkCol: 'ஆசிரியர் கருத்து (விரும்பினால்)',
    manualRemarkPlaceholder: 'உதா: நன்று!',
    saveManualExamBtn: 'பரீட்சைப் புள்ளிகளைச் சேமி & வெளியிடு',
    manualExamSavedAlert: (title: string, count: number) => `"${title}" பரீட்சைக்கான புள்ளிகள் ${count} மாணவர்களுக்குச் சேமிக்கப்பட்டு முன்னேற்ற அறிக்கையில் இணைக்கப்பட்டன!`,
    enterAtLeastOneStudentMarkAlert: 'சேமிப்பதற்கு முன் குறைந்தது ஒரு மாணவருக்காவது புள்ளிகளை உள்ளிடவும்.',
    manualExamBadge: 'நேரடி வினாத்தாள் (Manual)',
    addSingleManualMarkBtn: '+ நேரடி வினாத்தாள் புள்ளி சேர்',
    singleManualExamTitle: 'நேரடி வினாத்தாள் புள்ளியைச் சேர்',
    selectClassForManualLabel: 'வகுப்பைத் தேர்ந்தெடுக்கவும்',

    // Access Modal
    manageAccessTitle: 'மாணவர் அணுகல் & கட்டணங்களை நிர்வகி',
    opt1Title: '1. நேரடி கட்டண அனுமதி (மாணவர் பற்றுச்சீட்டு பதிவேற்றாமல்)',
    opt1Desc: 'மாணவர் WhatsApp மூலம் பற்றுச்சீட்டை அனுப்பியிருந்தால் அல்லது பணமாகச் செலுத்தியிருந்தால் குறிப்பிட்ட மாதத்தை நேரடியாக அனுமதிக்கவும்.',
    markMonthPaid: 'மாதக் கட்டணம் செலுத்தப்பட்டதாகக் குறி',
    opt2Title: '2. தற்காலிக அணுகல் நீட்டிப்பு (தனிப்பயன் இறுதித் திகதி)',
    opt2Desc: 'குறிப்பிட்ட திகதி வரை (உதா: மாதத்தின் 15 ஆம் திகதி வரை) தற்காலிக அணுகல் வழங்கவும். அத்திகதிக்குப் பிறகு அணுகல் தானாகவே பூட்டப்படும்.',
    until15th: '15 ஆம் திகதி வரை',
    clearBtn: 'அழி',
    opt3Title: '3. வகுப்பு கட்டண அட்டை வகை (முழு / அரை / இலவசம்)',
    opt3Desc: 'இந்த வகுப்பிற்கு மாணவர் முழுக் கட்டணம் (100%), அரை அட்டை (50%) அல்லது இலவச அட்டை (Free Card) பெறுகிறாரா என்பதைத் தேர்ந்தெடுக்கவும்.',
    saveAccessRules: 'அணுகல் விதிகளைச் சேமி',
    accessRulesUpdatedAlert: 'மாணவர் அணுகல் விதிகள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!',

    // Report Modal & PDF
    sendReportWhatsApp: 'WhatsApp-இல் அறிக்கை அனுப்பு',
    downloadPrintPdf: 'பெற்றோர் PDF அறிக்கையைப் பதிவிறக்கு / அச்சிடு',
    preparingReport: 'உத்தியோகபூர்வ முன்னேற்ற அறிக்கை தயாராகிறது...',
    examsQuizzesCard: 'பரீட்சைகள் & வினாவிடைகள்',
    overallAverageCard: 'மொத்த சராசரி',
    verifiedAttendanceCard: 'உறுதிப்படுத்தப்பட்ட வருகை',
    daysLabel: 'நாட்கள்',
    monthlyProgressTitle: 'மாதாந்த முன்னேற்றம்',
    classAttendanceLabel: 'வகுப்பு வருகை',
    daysImproved: 'நாட்கள் முன்னேற்றம்',
    daysLower: 'நாட்கள் குறைவு',
    consistentLabel: 'சீரானது',
    classesLabel: 'வகுப்புகள்',
    examQuizAverageLabel: 'பரீட்சை & வினாவிடை சராசரி',
    improvedLabel: 'முன்னேற்றம்',
    dropLabel: 'குறைவு',
    steadyLabel: 'நிலையானது',
    avgLabel: 'சராசரி',
    examScoreChartTitle: 'பரீட்சைப் புள்ளி முன்னேற்ற வரைபடம்',
    latestExams: 'சமீபத்திய',
    examsLabelShort: 'பரீட்சைகள்',
    noChartData: 'வரைபடம் வரைய இன்னும் பரீட்சை முடிவுகள் எதுவும் இல்லை.',
    distinctionLabel: '75%+ அதிவிசேட சித்தி',
    meritLabel: '50-74% திறமைச் சித்தி',
    needsFocusLabel: '<50% கவனம் தேவை',
    examMarksRemarksTitle: 'பரீட்சைப் புள்ளிகள், விடைகள் & ஆசிரியர் கருத்துக்கள்',
    noExamsAttempted: 'இந்த மாணவர் இதுவரை எந்தப் பரீட்சைகளிலும் அல்லது வினாவிடைகளிலும் பங்கேற்கவில்லை.',
    dateLabel: 'திகதி',
    tabSwitches: 'தாவல் மாற்றங்கள்',
    remarkLabel: 'கருத்து',
    scoreLabel: 'புள்ளி',
    reviewRemarkBtn: 'மதிப்பாய்வு & கருத்து',
    hideAnswersBtn: 'விடைகளை மறை',
    answersBreakdown: 'மாணவர் விடைகள் விபரம்',
    loadingQuestions: 'வினாக்கள் ஏற்றப்படுகின்றன...',
    studentAnswerLabel: 'மாணவரின் விடை',
    noAnswerSubmitted: '(விடை சமர்ப்பிக்கப்படவில்லை)',
    expectedAnswerLabel: 'எதிர்பார்க்கப்படும் விடை',
    studentSelectedLabel: 'மாணவர் தெரிவு செய்தது',
    timedOutUnanswered: '(நேரம் முடிந்தது / விடையளிக்கப்படவில்லை)',
    correctAnswerLabel: 'சரியான விடை',
    teacherRemarkReviewTitle: 'ஆசிரியர் கருத்து & புள்ளி மீளாய்வு:',
    finalMarksLabel: 'இறுதிப் புள்ளிகள்',
    teacherRemarkInputLabel: 'ஆசிரியர் கருத்து (பெற்றோர் PDF அறிக்கை மற்றும் மாணவர் பகுதியில் இடம்பெறும்)',
    teacherRemarkPlaceholder: 'உதா: நல்ல முன்னேற்றம்! அலகு 2 வினாக்களை நன்கு மீட்டல் செய்யவும்.',
    saveRemarkMarksBtn: 'கருத்து & புள்ளிகளைச் சேமி',
    remarkSavedAlert: 'இந்தப் பரீட்சைக்கான ஆசிரியர் கருத்து மற்றும் புள்ளிகள் சேமிக்கப்பட்டன!',
    zoomAttendanceHistory: 'Zoom வகுப்பு வருகை வரலாறு (வகுப்பு வாரியாக)',
    noAttendanceRecords: 'வருகைப் பதிவுகள் எதுவும் காணப்படவில்லை.',
    allowPopupsAlert: 'PDF அறிக்கையைப் பதிவிறக்க / அச்சிட உங்கள் உலாவியில் Pop-ups அனுமதிக்கவும்.',

    // Printable Parent PDF
    pdfSubtitle: 'உத்தியோகபூர்வ மாணவர் முன்னேற்ற அறிக்கை • கல்வி உலகை மாற்றும்',
    pdfIssuedDate: 'வெளியிடப்பட்ட திகதி:',
    pdfClass: 'வகுப்பு:',
    pdfStudentName: 'மாணவர் பெயர்',
    pdfIndexNumber: 'சுட்டெண் (INDEX NUMBER)',
    pdfContactWhatsapp: 'தொடர்பு / WHATSAPP',
    pdfVerifiedSessionsTitle: 'உறுதிப்படுத்தப்பட்ட வகுப்புகள்',
    pdfSessionsUnit: 'அமர்வுகள்',
    pdfExamsCompletedTitle: 'முடிக்கப்பட்ட பரீட்சைகள்',
    pdfAssessmentsUnit: 'மதிப்பீடுகள்',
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
    pdfChartTitle: 'பரீட்சை & வினாவிடை செயற்றிறன் வரைபடம்',
    pdfNoChartScores: 'வரைபடம் வரைய இன்னும் பரீட்சைப் புள்ளிகள் இல்லை.',
    pdfMarksTableTitle: 'பரீட்சைப் புள்ளிகள் & ஆசிரியர் கருத்துக்கள்',
    pdfColExamTitle: 'பரீட்சை / வினாவிடை',
    pdfColDate: 'திகதி',
    pdfColMarks: 'புள்ளிகள்',
    pdfColPct: 'சதவீதம்',
    pdfColRemark: 'ஆசிரியர் கருத்து',
    pdfNoExamsRow: 'இதுவரை பரீட்சைகள் எதுவும் எழுதப்படவில்லை.',
    pdfAttTableTitle: 'வகுப்பு வருகைப் பதிவு',
    pdfColClassName: 'வகுப்பின் பெயர்',
    pdfColDuration: 'உறுதிப்படுத்தப்பட்ட நேரம்',
    pdfColStatus: 'நிலை',
    pdfNoAttRow: 'இதுவரை வருகைப் பதிவுகள் எதுவும் இல்லை.',
    pdfMinsUnit: 'நிமிடங்கள்',
    pdfFooterPortal: 'Science Hub - Jaffna • உத்தியோகபூர்வ கற்றல் தளம்',
    pdfTeacherSig: 'வகுப்பு ஆசிரியர் கையொப்பம்'
  }
} as const;

function parseStudentDeviceDisplay(rawDeviceId: string | null | undefined): {
  isLinked: boolean;
  label: string;
  shortId: string;
} {
  if (!rawDeviceId || String(rawDeviceId).trim() === '') {
    return { isLinked: false, label: '', shortId: '' };
  }
  const parts = String(rawDeviceId).split('|');
  if (parts.length >= 2) {
    const token = parts[0]?.trim() || '';
    const label = parts[2]?.trim() || 'Registered Device';
    const shortId = token.replace(/^DEV-/, '').slice(0, 6).toUpperCase();
    return { isLinked: true, label, shortId };
  }
  const cleanLegacy = String(rawDeviceId).trim();
  const shortId = cleanLegacy.replace(/^DEV-/, '').slice(0, 6).toUpperCase();
  return {
    isLinked: true,
    label: 'Legacy Device',
    shortId
  };
}

function getColomboDateInfo() {
  const todayStr = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
  const currentMonth = todayStr.slice(0, 7);
  const dayOfMonth = Number(todayStr.slice(8, 10));
  return { todayStr, currentMonth, dayOfMonth };
}

function formatMonthLabel(ym: string, lang: Lang = 'en'): string {
  if (!ym || !ym.includes('-')) return ym;
  const [y, m] = ym.split('-').map(Number);
  const monthIndex = (m || 1) - 1;
  if (lang === 'ta') {
    return `${TAMIL_MONTHS[monthIndex] || ''} ${y}`;
  }
  const d = new Date(y, monthIndex, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function formatShortMonthLabel(date: Date, lang: Lang = 'en'): string {
  if (lang === 'ta') {
    return `${TAMIL_SHORT_MONTHS[date.getMonth()] || ''} ${date.getFullYear()}`;
  }
  return date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}

function getSelectableBillingMonths(baseYm: string): string[] {
  if (!baseYm || !baseYm.includes('-')) return [];
  const [y, m] = baseYm.split('-').map(Number);
  const offsets = [-1, 0, 1];
  return offsets.map((offset) => {
    const d = new Date(y, (m || 1) - 1 + offset, 1);
    const yr = d.getFullYear();
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    return `${yr}-${mo}`;
  });
}

export default function TeacherMasterDashboard() {
  const [lang, setLang] = useState<Lang>('en');
  const t = UI_TEXT[lang];

  const [dateInfo, setDateInfo] = useState({ todayStr: '', currentMonth: '', dayOfMonth: 1 });
  const { todayStr, currentMonth, dayOfMonth } = dateInfo;

  // Teacher Auth States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [teacherUser, setTeacherUser] = useState('');
  const [teacherPass, setTeacherPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Top Navigation View ('classes' | 'student_management' | 'zoom_config')
  const [mainView, setMainView] = useState<'classes' | 'student_management' | 'zoom_config'>('classes');
  const [studentMgmtSubTab, setStudentMgmtSubTab] = useState<'lms' | 'physical'>('lms');
  const [allGlobalStudents, setAllGlobalStudents] = useState<any[]>([]);
  const [globalStudentSearch, setGlobalStudentSearch] = useState('');
  const [classStudentSearch, setClassStudentSearch] = useState('');
  const [selectedPhysicalCourseId, setSelectedPhysicalCourseId] = useState<string>('');
  const [physicalCourseStudents, setPhysicalCourseStudents] = useState<any[]>([]);

  // Edit Student Modal States
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [editStudentName, setEditStudentName] = useState('');
  const [editStudentIndex, setEditStudentIndex] = useState('');
  const [editStudentPhone, setEditStudentPhone] = useState('');
  const [editStudentPassword, setEditStudentPassword] = useState('');
  const [isUpdatingStudent, setIsUpdatingStudent] = useState(false);

  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Zoom Credentials State
  const [zoomAccountId, setZoomAccountId] = useState('');
  const [zoomClientId, setZoomClientId] = useState('');
  const [zoomClientSecret, setZoomClientSecret] = useState('');
  const [isZoomConfigured, setIsZoomConfigured] = useState(false);
  const [isSavingZoom, setIsSavingZoom] = useState(false);

  // Create Course Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newGrade, setNewGrade] = useState('');
  const [newType, setNewType] = useState('Theory');
  const [newFee, setNewFee] = useState('');
  const [isSubmittingCourse, setIsSubmittingCourse] = useState(false);

  // Edit Course Modal
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editGrade, setEditGrade] = useState('');
  const [editType, setEditType] = useState('Theory');
  const [editFee, setEditFee] = useState('');
  const [isUpdatingCourse, setIsUpdatingCourse] = useState(false);

  // Selected Course Management State
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  // Prevent an older class request from overwriting the roster after switching classes.
  const courseDetailsLoadRequestRef = useRef(0);
  const [activeTab, setActiveTab] = useState<'zoom' | 'physical' | 'students' | 'recordings' | 'content' | 'quizzes' | 'pdf_exams' | 'essay_papers'>('zoom');

  // Bank Slip Status Filter Tab ('Pending' | 'Approved' | 'Rejected' | 'All')
  const [slipFilterTab, setSlipFilterTab] = useState<'Pending' | 'Approved' | 'Rejected' | 'All'>('Pending');

  // Student Flexible Payment & Access Override Modal States
  const [selectedStudentForAccess, setSelectedStudentForAccess] = useState<any | null>(null);
  const [manualPayMonth, setManualPayMonth] = useState<string>('');
  const [extensionDateInput, setExtensionDateInput] = useState<string>('');
  const [paymentTypeSelect, setPaymentTypeSelect] = useState<PaymentType>('full');
  const [isSavingAccessOverride, setIsSavingAccessOverride] = useState<boolean>(false);

  // Assign Additional Classes Modal States (For Existing Students)
  const [selectedStudentForClasses, setSelectedStudentForClasses] = useState<any | null>(null);
  const [existingEnrolledIds, setExistingEnrolledIds] = useState<Set<string>>(new Set());
  const [extraClassSelections, setExtraClassSelections] = useState<Record<string, PaymentType>>({});
  const [isAssigningClasses, setIsAssigningClasses] = useState(false);
  const [isRemovingClassId, setIsRemovingClassId] = useState<string | null>(null);

  // Student Performance Report Modal States
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<any | null>(null);
  const [studentQuizResults, setStudentQuizResults] = useState<any[]>([]);
  const [studentAttendanceLogs, setStudentAttendanceLogs] = useState<any[]>([]);
  const [loadingReport, setLoadingReport] = useState(false);

  // Detailed Submission Inspection & Teacher Remark States
  const [expandedSubmissionId, setExpandedSubmissionId] = useState<string | null>(null);
  const [submissionQuestionsMap, setSubmissionQuestionsMap] = useState<Record<string, any[]>>({});
  const [remarkInputs, setRemarkInputs] = useState<Record<string, string>>({});
  const [scoreInputs, setScoreInputs] = useState<Record<string, string>>({});
  const [savingFeedbackId, setSavingFeedbackId] = useState<string | null>(null);

  // Zoom Meeting Creator inside Course Hub (Multiple Scheduled Meetings Supported)
  const [meetingTopic, setMeetingTopic] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('08:30');
  const [meetingDescription, setMeetingDescription] = useState('');
  const [meetingDuration, setMeetingDuration] = useState('120');
  const [minAttendanceMins, setMinAttendanceMins] = useState('30');
  const [isCreatingMeeting, setIsCreatingMeeting] = useState(false);
  const [syncingMeetingId, setSyncingMeetingId] = useState<string | null>(null);
  const [deletingMeetingRowId, setDeletingMeetingRowId] = useState<string | null>(null);
  const [activeMeetings, setActiveMeetings] = useState<any[]>([]);

  // Course Specific Data
  const [students, setStudents] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [recordings, setRecordings] = useState<any[]>([]);
  const [slips, setSlips] = useState<any[]>([]);

  // Sub Forms (Multi-class enrollment)
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentIndex, setStudentIndex] = useState('');
  const [studentCustomPass, setStudentCustomPass] = useState('');
  const [enrollClassSelections, setEnrollClassSelections] = useState<Record<string, PaymentType>>({});
  const [isEnrollingStudent, setIsEnrollingStudent] = useState(false);

  // Generated Student Credentials Modal State (for instant WhatsApp redirect & Copy)
  const [generatedCredModal, setGeneratedCredModal] = useState<{
    studentName: string;
    whatsappNumber: string;
    indexNumber: string;
    password: string;
    courseNames: string;
    messageText: string;
    whatsappUrl: string;
  } | null>(null);

  const [materialTitle, setMaterialTitle] = useState('');
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [isUploadingMaterial, setIsUploadingMaterial] = useState(false);

  const [recordingTitle, setRecordingTitle] = useState('');
  const [recordingId, setRecordingId] = useState('');

  // Multi-Question Exam & Quiz Builder States
  const [editingExistingQuiz, setEditingExistingQuiz] = useState<any | null>(null);
  const [assessmentType, setAssessmentType] = useState<'Quiz' | 'Online Exam'>('Online Exam');
  const [timerMode, setTimerMode] = useState<'whole_exam' | 'per_question'>('whole_exam');
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDuration, setQuizDuration] = useState('30');
  const [perQuestionSeconds, setPerQuestionSeconds] = useState('60');

  const [quizQuestionsList, setQuizQuestionsList] = useState<DraftQuestion[]>([]);
  const [questionType, setQuestionType] = useState<'mcq' | 'free_answer'>('mcq');
  const [qText, setQText] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctOpt, setCorrectOpt] = useState('0');
  const [sampleAnswer, setSampleAnswer] = useState('');
  const [qMarks, setQMarks] = useState('10');
  const [isPublishingQuiz, setIsPublishingQuiz] = useState(false);

  // Manual / Physical Exam Marks States for LMS Students
  const [examBuilderMode, setExamBuilderMode] = useState<'online' | 'manual'>('online');
  const [manualExamTitle, setManualExamTitle] = useState('');
  const [manualExamTotalMarks, setManualExamTotalMarks] = useState('100');
  const [manualExamSearch, setManualExamSearch] = useState('');
  const [manualMarksMap, setManualMarksMap] = useState<Record<string, string>>({});
  const [manualRemarksMap, setManualRemarksMap] = useState<Record<string, string>>({});
  const [isSavingManualExam, setIsSavingManualExam] = useState(false);

  // Single Student Manual Exam Entry inside Report Modal
  const [showSingleManualForm, setShowSingleManualForm] = useState(false);
  const [singleManualCourseId, setSingleManualCourseId] = useState('');
  const [singleManualTitle, setSingleManualTitle] = useState('');
  const [singleManualScore, setSingleManualScore] = useState('');
  const [singleManualTotal, setSingleManualTotal] = useState('100');
  const [singleManualRemark, setSingleManualRemark] = useState('');
  const [isSavingSingleManual, setIsSavingSingleManual] = useState(false);

  const normalizeSriLankaWhatsAppNumber = (phone: string): string | null => {
    let digits = String(phone || '').replace(/\D/g, '');

    // Accept 0771234567, 771234567, +94771234567, and 0094771234567.
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('0') && digits.length === 10) {
      digits = `94${digits.slice(1)}`;
    } else if (digits.length === 9) {
      digits = `94${digits}`;
    }

    // Never open a generic WhatsApp chat when a student's number is missing/invalid.
    return /^94\d{9}$/.test(digits) ? digits : null;
  };

  const formatSriLankaWhatsAppUrl = (phone: string, text: string): string => {
    const digits = normalizeSriLankaWhatsAppNumber(phone);
    if (!digits) return '';
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  };

  const getInvalidWhatsAppNumberMessage = () =>
    lang === 'ta'
      ? 'இந்த மாணவரின் WhatsApp எண் சரியாக இல்லை. முதலில் Student Details-இல் சரியான எண்ணைப் புதுப்பிக்கவும்.'
      : 'This student has an invalid WhatsApp number. Update the correct number in Edit Student before sending.';

  const buildStudentWelcomeMessage = (
    stuName: string,
    indexNo: string,
    pass: string,
    courseNames: string
  ) => {
    const portalUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://sciencehubjaffna.com';
    if (lang === 'ta') {
      return (
        `🎓 *Science Hub - Jaffna | மாணவர் கற்றல் தளம் (LMS)*\n\n` +
        `வணக்கம் *${stuName}*,\n` +
        `*${courseNames}* வகுப்பிற்கான உங்கள் உத்தியோகபூர்வ LMS கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டுள்ளது.\n\n` +
        `✨ *இந்த LMS தளத்தின் ஊடாக நீங்கள் பெறக்கூடிய வசதிகள்:*\n` +
        `• நேரடி Zoom வகுப்புகளில் பாதுகாப்பாக இணைதல் (Live Classes)\n` +
        `• தவறவிட்ட பாடங்களின் வீடியோ பதிவுகளைப் பார்த்தல் (Recordings)\n` +
        `• பாடக் குறிப்புகள் மற்றும் பயிற்சித் தாள்களைப் பதிவிறக்குதல் (Tutes & PDFs)\n` +
        `• இணையவழிப் பரீட்சைகள் மற்றும் மாதாந்த முன்னேற்ற அறிக்கைகளைப் பார்த்தல்\n\n` +
        `🔐 *உங்கள் உள்நுழைவு விவரங்கள் (Login Credentials):*\n` +
        `🌐 *Student Portal:* ${portalUrl}\n` +
        `👤 *Username (Index No):* ${indexNo}\n` +
        `🔑 *Password:* ${pass}\n\n` +
        `📲 *உள்நுழையும் முறை (How to Login):*\n` +
        `1. மேலே உள்ள Student Portal இணைப்பை (Link) கிளிக் செய்யவும்.\n` +
        `2. உங்கள் Username மற்றும் Password-ஐ உள்ளிட்டு Sign In செய்யவும்.\n\n` +
        `⚠️ *முக்கிய குறிப்பு:* பாதுகாப்பிற்காக நீங்கள் முதலில் உள்நுழையும் சாதனத்துடன் (Phone / Laptop) மட்டுமே உங்கள் கணக்கு இணைக்கப்படும்.`
      );
    }

    return (
      `🎓 *Science Hub - Jaffna | Official Student LMS Portal*\n\n` +
      `Hello *${stuName}*,\n` +
      `Welcome! Your official Smart Learning Management System (LMS) account for *${courseNames}* has been activated.\n\n` +
      `✨ *What you can access inside the LMS:*\n` +
      `• Join protected Live Zoom Classes directly with 1-click\n` +
      `• Watch missed lesson recordings anytime (HD Video Vault)\n` +
      `• Download class Tutes, Study Notes & Past Papers (PDFs)\n` +
      `• Take Online Exams & view your Parent Progress Reports\n\n` +
      `🔐 *Your Login Credentials:*\n` +
      `🌐 *Student Portal:* ${portalUrl}\n` +
      `👤 *Username (Index No):* ${indexNo}\n` +
      `🔑 *Password:* ${pass}\n\n` +
      `📲 *How to Log In:*\n` +
      `1. Tap the Student Portal link above.\n` +
      `2. Enter your *Username (Index No)* and *Password*.\n` +
      `3. Click *Sign In* to enter your class dashboard.\n\n` +
      `⚠️ *Security Notice:* Your account is protected with 1-Device Lock and will automatically bind to the first phone or computer you log in from.`
    );
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('lms_teacher_lang');
    if (savedLang === 'ta' || savedLang === 'en') {
      setLang(savedLang);
    }

    const info = getColomboDateInfo();
    setDateInfo(info);
    setManualPayMonth(info.currentMonth);
    setMeetingDate(info.todayStr);

    const savedAuth = localStorage.getItem('lms_teacher_session');
    if (savedAuth === 'authenticated') {
      setIsAuthenticated(true);
      fetchCourses();
      fetchZoomSettings();
    }
    setAuthChecking(false);
  }, []);

  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('lms_teacher_lang', newLang);
  };

  const handleTeacherLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);

    try {
      const res = await fetch('/api/teacher-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: teacherUser,
          password: teacherPass
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        setIsLoggingIn(false);
        return;
      }

      localStorage.setItem('lms_teacher_session', 'authenticated');
      setIsAuthenticated(true);
      setTeacherUser('');
      setTeacherPass('');
      fetchCourses();
      fetchZoomSettings();
    } catch (err: any) {
      setAuthError('Login Error: ' + err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleTeacherLogout = () => {
    courseDetailsLoadRequestRef.current += 1;
    localStorage.removeItem('lms_teacher_session');
    setIsAuthenticated(false);
    setSelectedCourse(null);
    window.location.href = '/';
  };

  const fetchCourses = async () => {
    setLoading(true);
    const { data } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
    if (data) {
      setCourses(data);
      if (data.length > 0 && !selectedPhysicalCourseId) {
        setSelectedPhysicalCourseId(data[0].id);
      }
    }
    setLoading(false);
  };

  const loadGlobalStudentsDirectory = async (courseListParam?: any[]) => {
    const activeCoursesList = courseListParam || courses;
    const courseTitleMap = new Map(activeCoursesList.map((c: any) => [String(c.id), c.title]));

    const [{ data: allStus }, { data: allEnrs }] = await Promise.all([
      supabase.from('students').select('*').order('created_at', { ascending: false }),
      supabase.from('enrollments').select('*')
    ]);

    if (allStus) {
      const enrByStudent = new Map<string, any[]>();
      (allEnrs || []).forEach((e: any) => {
        if (e.is_active === false) return;
        const list = enrByStudent.get(String(e.student_id)) || [];
        list.push({
          ...e,
          course_title: courseTitleMap.get(String(e.course_id)) || 'Class'
        });
        enrByStudent.set(String(e.student_id), list);
      });

      const enriched = allStus.map((s: any) => ({
        ...s,
        enrollmentsList: enrByStudent.get(String(s.id)) || []
      }));

      setAllGlobalStudents(enriched);
    }
  };

  const loadPhysicalClassStudents = async (courseId: string) => {
    if (!courseId) {
      setPhysicalCourseStudents([]);
      return;
    }
    const activeMonth = currentMonth || getColomboDateInfo().currentMonth;

    const [{ data: rawEnr }, { data: slp }] = await Promise.all([
      supabase.from('enrollments').select('*').eq('course_id', courseId),
      supabase.from('slips').select('*').eq('course_id', courseId)
    ]);

    const activeRawEnr = (rawEnr || []).filter((e: any) => e.is_active !== false);

    if (activeRawEnr.length > 0) {
      const studentIds = activeRawEnr.map((e: any) => e.student_id).filter(Boolean);
      const { data: stuRows } = await supabase.from('students').select('*').in('id', studentIds);
      const stuMap = new Map((stuRows || []).map((s: any) => [s.id, s]));

      const approvedStudentIdsThisMonth = new Set(
        (slp || [])
          .filter((s: any) => s.status === 'Approved' && (s.billing_month || '') === activeMonth)
          .map((s: any) => s.student_id)
      );

      const merged = activeRawEnr
        .map((e: any) => {
          const stu = stuMap.get(e.student_id);
          if (!stu) return null;
          const pType: PaymentType =
            e.payment_type === 'free' || e.is_free_card
              ? 'free'
              : e.payment_type === 'half'
              ? 'half'
              : 'full';
          return {
            ...stu,
            is_active: e.is_active ?? true,
            is_free_card: pType === 'free',
            payment_type: pType,
            access_until: e.access_until || '',
            is_current_month_paid: approvedStudentIdsThisMonth.has(e.student_id)
          };
        })
        .filter(Boolean);

      setPhysicalCourseStudents(merged);
    } else {
      setPhysicalCourseStudents([]);
    }
  };

  const handleOpenTopStudentManagement = async () => {
    courseDetailsLoadRequestRef.current += 1;
    setMainView('student_management');
    setSelectedCourse(null);
    setEnrollClassSelections({});
    await loadGlobalStudentsDirectory();
    const targetPhysId = selectedPhysicalCourseId || courses[0]?.id || '';
    if (targetPhysId) {
      setSelectedPhysicalCourseId(targetPhysId);
      await loadPhysicalClassStudents(targetPhysId);
    }
  };

  const fetchZoomSettings = async () => {
    const { data } = await supabase.from('zoom_settings').select('*').order('updated_at', { ascending: false }).limit(1).maybeSingle();
    if (data && data.account_id && data.client_id) {
      setZoomAccountId(data.account_id);
      setZoomClientId(data.client_id);
      setZoomClientSecret(data.client_secret);
      setIsZoomConfigured(true);
    }
  };

  const handleSaveZoomSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingZoom(true);

    const { data: existing } = await supabase.from('zoom_settings').select('id').limit(1).maybeSingle();

    let err;
    if (existing) {
      const res = await supabase.from('zoom_settings').update({
        account_id: zoomAccountId.trim(),
        client_id: zoomClientId.trim(),
        client_secret: zoomClientSecret.trim(),
        updated_at: new Date().toISOString()
      }).eq('id', existing.id);
      err = res.error;
    } else {
      const res = await supabase.from('zoom_settings').insert([{
        account_id: zoomAccountId.trim(),
        client_id: zoomClientId.trim(),
        client_secret: zoomClientSecret.trim()
      }]);
      err = res.error;
    }

    if (!err) {
      setIsZoomConfigured(true);
      alert(t.zoomSavedAlert);
      setMainView('classes');
    } else {
      alert('Error: ' + err.message);
    }
    setIsSavingZoom(false);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsSubmittingCourse(true);
    const { error } = await supabase.from('courses').insert([{
      title: newTitle.trim(),
      grade: newGrade.trim() || 'Grade 10',
      class_type: newType.trim() || 'Theory',
      monthly_fee: Number(newFee) || 2500
    }]);

    if (!error) {
      alert(t.classCreatedAlert);
      setShowCreateModal(false);
      setNewTitle('');
      setNewGrade('');
      setNewType('Theory');
      setNewFee('');
      fetchCourses();
    } else {
      alert('Error: ' + error.message);
    }
    setIsSubmittingCourse(false);
  };

  const handleOpenEditCourse = (course: any) => {
    setEditingCourse(course);
    setEditTitle(course.title || '');
    setEditGrade(course.grade || '');
    setEditType(course.class_type || 'Theory');
    setEditFee(String(course.monthly_fee ?? 2500));
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse || !editTitle.trim()) return;
    setIsUpdatingCourse(true);

    const updatedFields = {
      title: editTitle.trim(),
      grade: editGrade.trim() || 'Grade 10',
      class_type: editType.trim() || 'Theory',
      monthly_fee: Number(editFee) || 0
    };

    const { error } = await supabase
      .from('courses')
      .update(updatedFields)
      .eq('id', editingCourse.id);

    if (!error) {
      if (selectedCourse && selectedCourse.id === editingCourse.id) {
        setSelectedCourse({ ...selectedCourse, ...updatedFields });
      }
      setEditingCourse(null);
      await fetchCourses();
      alert(t.classUpdatedAlert);
    } else {
      alert('Error updating class: ' + error.message);
    }
    setIsUpdatingCourse(false);
  };

  const handleDeleteCourse = async (courseId: string, courseTitle: string) => {
    if (!confirm(t.confirmDeleteClass(courseTitle))) return;
    const { error } = await supabase.from('courses').delete().eq('id', courseId);
    if (!error) {
      fetchCourses();
    } else {
      alert('Error deleting class: ' + error.message);
    }
  };

  const openCourseManager = async (course: any) => {
    if (selectedCourse?.id !== course.id) {
      setStudents([]);
      setSlips([]);
      setActiveMeetings([]);
      setMaterials([]);
      setRecordings([]);
      setQuizzes([]);
    }
    setSelectedCourse(course);
    setClassStudentSearch('');
    setMeetingTopic(course.title + ' - Live Class');
    setMeetingDescription('');
    setEnrollClassSelections({ [course.id]: 'full' });
    await loadCourseDetails(course.id);
  };

  const loadCourseDetails = async (courseId: string) => {
    const requestId = ++courseDetailsLoadRequestRef.current;
    const isLatestRequest = () => requestId === courseDetailsLoadRequestRef.current;
    const activeMonth = currentMonth || getColomboDateInfo().currentMonth;

    // Fetch ALL scheduled Zoom meetings for this class (ordered by scheduled_start / created_at)
    const { data: mtgs } = await supabase
      .from('zoom_meetings')
      .select('*')
      .eq('course_id', courseId)
      .order('scheduled_start', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false });
    if (!isLatestRequest()) return;
    setActiveMeetings(mtgs || []);

    const { data: slp } = await supabase
      .from('slips')
      .select('*, students(full_name, index_number, whatsapp_number)')
      .eq('course_id', courseId)
      .order('submitted_at', { ascending: false });
    if (!isLatestRequest()) return;
    if (slp) setSlips(slp);

    const { data: rawEnr, error: rawEnrErr } = await supabase
      .from('enrollments')
      .select('*')
      .eq('course_id', courseId);
    if (!isLatestRequest()) return;

    if (rawEnrErr) {
      console.error('Enrollments fetch error:', rawEnrErr.message);
    }

    const activeRawEnr = (rawEnr || []).filter((e: any) => e.is_active !== false);

    if (activeRawEnr.length > 0) {
      const studentIds = activeRawEnr.map((e: any) => e.student_id).filter(Boolean);
      const { data: stuRows } = await supabase
        .from('students')
        .select('*')
        .in('id', studentIds);
      if (!isLatestRequest()) return;

      const stuMap = new Map((stuRows || []).map((s: any) => [s.id, s]));

      const approvedStudentIdsThisMonth = new Set(
        (slp || [])
          .filter((s: any) => s.status === 'Approved' && (s.billing_month || '') === activeMonth)
          .map((s: any) => s.student_id)
      );

      const mergedStudents = activeRawEnr
        .map((e: any) => {
          const stu = stuMap.get(e.student_id);
          if (!stu) return null;
          const pType: PaymentType =
            e.payment_type === 'free' || e.is_free_card
              ? 'free'
              : e.payment_type === 'half'
              ? 'half'
              : 'full';
          return {
            ...stu,
            is_active: e.is_active ?? true,
            is_free_card: pType === 'free',
            payment_type: pType,
            access_until: e.access_until || '',
            is_current_month_paid: approvedStudentIdsThisMonth.has(e.student_id)
          };
        })
        .filter(Boolean);

      setStudents(mergedStudents);
    } else {
      setStudents([]);
    }

    const { data: mat } = await supabase
      .from('materials')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });
    if (!isLatestRequest()) return;
    if (mat) setMaterials(mat);

    const { data: rec } = await supabase
      .from('recordings')
      .select('*')
      .eq('course_id', courseId)
      .order('uploaded_at', { ascending: false });
    if (!isLatestRequest()) return;
    if (rec) setRecordings(rec);

    const { data: qz } = await supabase
      .from('quizzes')
      .select('*, quiz_questions(count)')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });
    if (!isLatestRequest()) return;
    if (qz) setQuizzes(qz);
  };

  const handleOpenEditStudent = (st: any) => {
    setEditingStudent(st);
    setEditStudentName(st.full_name || '');
    setEditStudentIndex(st.index_number || '');
    setEditStudentPhone(st.whatsapp_number || '');
    setEditStudentPassword(st.password || '');
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent || !editStudentName.trim() || !editStudentIndex.trim()) return;
    setIsUpdatingStudent(true);

    try {
      const { error } = await supabase
        .from('students')
        .update({
          full_name: editStudentName.trim(),
          index_number: editStudentIndex.trim(),
          whatsapp_number: editStudentPhone.trim() || '0770000000',
          password: editStudentPassword.trim() || editingStudent.password || '123456'
        })
        .eq('id', editingStudent.id);

      if (error) throw new Error(error.message);

      setEditingStudent(null);
      if (selectedCourse) {
        await loadCourseDetails(selectedCourse.id);
      }
      if (mainView === 'student_management') {
        await loadGlobalStudentsDirectory();
        if (selectedPhysicalCourseId) {
          await loadPhysicalClassStudents(selectedPhysicalCourseId);
        }
      }
      alert(lang === 'ta' ? 'மாணவர் விவரங்கள் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டன!' : 'Student details updated successfully!');
    } catch (err: any) {
      alert('Error updating student: ' + err.message);
    } finally {
      setIsUpdatingStudent(false);
    }
  };

  const handleDeleteStudent = async (st: any) => {
    const confirmMsg =
      lang === 'ta'
        ? `"${st.full_name}" (${st.index_number}) மாணவரை நிச்சயமாக நீக்க விரும்புகிறீர்களா?`
        : `Are you sure you want to delete student "${st.full_name}" (${st.index_number})?`;
    if (!confirm(confirmMsg)) return;

    try {
      await Promise.all([
        supabase.from('enrollments').delete().eq('student_id', st.id),
        supabase.from('slips').delete().eq('student_id', st.id),
        supabase.from('attendance').delete().eq('student_id', st.id),
        supabase.from('quiz_submissions').delete().eq('student_id', st.id)
      ]);

      const { error } = await supabase.from('students').delete().eq('id', st.id);
      if (error) throw new Error(error.message);

      if (selectedCourse) {
        await loadCourseDetails(selectedCourse.id);
      }
      if (mainView === 'student_management') {
        await loadGlobalStudentsDirectory();
        if (selectedPhysicalCourseId) {
          await loadPhysicalClassStudents(selectedPhysicalCourseId);
        }
      }
    } catch (err: any) {
      alert('Error deleting student: ' + err.message);
    }
  };

  const handleToggleEnrollClass = (cId: string) => {
    setEnrollClassSelections((prev) => {
      const next = { ...prev };
      if (next[cId]) {
        delete next[cId];
      } else {
        next[cId] = 'full';
      }
      return next;
    });
  };

  const handleChangeEnrollClassPaymentType = (cId: string, pType: PaymentType) => {
    setEnrollClassSelections((prev) => ({
      ...prev,
      [cId]: pType
    }));
  };

  const handleOpenAssignClassesModal = async (student: any) => {
    setSelectedStudentForClasses(student);
    setExtraClassSelections({});
    setIsRemovingClassId(null);

    const { data: currentEnrs, error } = await supabase
      .from('enrollments')
      .select('course_id, is_active')
      .eq('student_id', student.id);

    if (error) {
      alert('Unable to load the student class list: ' + error.message);
      setSelectedStudentForClasses(null);
      return;
    }

    // Legacy rows with NULL is_active remain active; only explicit false is inactive.
    const enrolledSet = new Set<string>(
      (currentEnrs || [])
        .filter((row: any) => row.is_active !== false)
        .map((row: any) => String(row.course_id))
    );
    setExistingEnrolledIds(enrolledSet);
  };

  const handleToggleExtraClass = (cId: string) => {
    if (existingEnrolledIds.has(cId)) return;
    setExtraClassSelections((prev) => {
      const next = { ...prev };
      if (next[cId]) {
        delete next[cId];
      } else {
        next[cId] = 'full';
      }
      return next;
    });
  };

  const handleRemoveAssignedClass = async (courseId: string, courseTitle: string) => {
    if (!selectedStudentForClasses || isAssigningClasses) return;

    const confirmMsg = t.removeClassConfirm(selectedStudentForClasses.full_name, courseTitle);
    if (!confirm(confirmMsg)) return;

    setIsAssigningClasses(true);
    setIsRemovingClassId(courseId);
    try {
      // Soft-remove the student's class membership. Payment and learning history stay in the database.
      const { data: updatedRows, error } = await supabase
        .from('enrollments')
        .update({ is_active: false })
        .eq('student_id', selectedStudentForClasses.id)
        .eq('course_id', courseId)
        .select('course_id');

      if (error) throw new Error(error.message);
      if (!updatedRows || updatedRows.length === 0) {
        throw new Error('The class enrollment could not be found. Please refresh and try again.');
      }

      setExistingEnrolledIds((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });

      setExtraClassSelections((prev) => {
        const next = { ...prev };
        delete next[courseId];
        return next;
      });

      if (selectedCourse) await loadCourseDetails(selectedCourse.id);
      if (mainView === 'student_management') await loadGlobalStudentsDirectory();
      if (selectedPhysicalCourseId) await loadPhysicalClassStudents(selectedPhysicalCourseId);

      alert(t.classRemovedAlert);
    } catch (err: any) {
      alert('Error removing class: ' + (err?.message || 'Please try again.'));
    } finally {
      setIsRemovingClassId(null);
      setIsAssigningClasses(false);
    }
  };

  const handleSaveAssignedClasses = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForClasses) return;

    const selectedEntries = Object.entries(extraClassSelections);
    if (selectedEntries.length === 0) {
      // Removing an existing class is saved immediately; nothing else needs saving.
      setSelectedStudentForClasses(null);
      return;
    }

    setIsAssigningClasses(true);
    try {
      const { data: existingRows, error: existingError } = await supabase
        .from('enrollments')
        .select('course_id, is_active')
        .eq('student_id', selectedStudentForClasses.id);

      if (existingError) throw new Error(existingError.message);

      const existingByCourse = new Map<string, any>();
      (existingRows || []).forEach((row: any) => {
        existingByCourse.set(String(row.course_id), row);
      });

      for (const [courseId, pType] of selectedEntries) {
        const existing = existingByCourse.get(String(courseId));
        const enrollmentValues = {
          is_active: true,
          payment_type: pType,
          is_free_card: pType === 'free'
        };

        if (existing) {
          // Reactivate an earlier removed enrollment instead of inserting a duplicate row.
          const { error } = await supabase
            .from('enrollments')
            .update(enrollmentValues)
            .eq('student_id', selectedStudentForClasses.id)
            .eq('course_id', courseId);
          if (error) throw new Error(error.message);
        } else {
          const { error } = await supabase.from('enrollments').insert({
            student_id: selectedStudentForClasses.id,
            course_id: courseId,
            ...enrollmentValues
          });
          if (error) throw new Error(error.message);
        }
      }

      if (selectedCourse) await loadCourseDetails(selectedCourse.id);
      if (mainView === 'student_management') await loadGlobalStudentsDirectory();
      if (selectedPhysicalCourseId) await loadPhysicalClassStudents(selectedPhysicalCourseId);

      setSelectedStudentForClasses(null);
      alert(t.classesAssignedAlert);
    } catch (err: any) {
      alert('Error saving class changes: ' + (err?.message || 'Please try again.'));
    } finally {
      setIsAssigningClasses(false);
    }
  };

  const handleOpenAccessModal = (student: any, fallbackCourseId?: string) => {
    const info = getColomboDateInfo();
    const defaultMonth = info.dayOfMonth >= 25 ? getSelectableBillingMonths(info.currentMonth)[2] || info.currentMonth : info.currentMonth;
    const targetCId = selectedCourse?.id || fallbackCourseId || student.enrollmentsList?.[0]?.course_id || '';
    const matchedEnr = student.enrollmentsList?.find((e: any) => String(e.course_id) === String(targetCId));

    setSelectedStudentForAccess({
      ...student,
      targetCourseId: targetCId
    });
    setManualPayMonth(defaultMonth);
    setExtensionDateInput(matchedEnr?.access_until ?? student.access_until ?? '');
    const rawType = matchedEnr?.payment_type ?? student.payment_type;
    const rawFree = matchedEnr?.is_free_card ?? student.is_free_card;
    const currentPType: PaymentType =
      rawType === 'free' || rawFree
        ? 'free'
        : rawType === 'half'
        ? 'half'
        : 'full';
    setPaymentTypeSelect(currentPType);
  };

  const handleSaveEnrollmentAccessRules = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCId = selectedCourse?.id || selectedStudentForAccess?.targetCourseId;
    if (!selectedStudentForAccess || !targetCId) return;
    setIsSavingAccessOverride(true);

    try {
      const { error } = await supabase
        .from('enrollments')
        .update({
          payment_type: paymentTypeSelect,
          is_free_card: paymentTypeSelect === 'free',
          access_until: extensionDateInput.trim() || null
        })
        .eq('student_id', selectedStudentForAccess.id)
        .eq('course_id', targetCId);

      if (error) throw new Error(error.message);

      if (selectedCourse) {
        await loadCourseDetails(selectedCourse.id);
      }
      if (mainView === 'student_management') {
        await loadGlobalStudentsDirectory();
      }
      setSelectedStudentForAccess(null);
      alert(t.accessRulesUpdatedAlert);
    } catch (err: any) {
      alert('Error updating access: ' + err.message);
    } finally {
      setIsSavingAccessOverride(false);
    }
  };

  const handleManualMarkMonthPaid = async () => {
    const targetMonth = manualPayMonth || getColomboDateInfo().currentMonth;
    const targetCId = selectedCourse?.id || selectedStudentForAccess?.targetCourseId;
    if (!selectedStudentForAccess || !targetCId || !targetMonth) return;
    setIsSavingAccessOverride(true);

    try {
      const { data: existingSlip } = await supabase
        .from('slips')
        .select('id')
        .eq('student_id', selectedStudentForAccess.id)
        .eq('course_id', targetCId)
        .eq('billing_month', targetMonth)
        .limit(1)
        .maybeSingle();

      if (existingSlip) {
        const { error } = await supabase
          .from('slips')
          .update({ status: 'Approved' })
          .eq('id', existingSlip.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from('slips').insert([
          {
            student_id: selectedStudentForAccess.id,
            course_id: targetCId,
            billing_month: targetMonth,
            slip_url: 'MANUAL_TEACHER_APPROVAL',
            status: 'Approved'
          }
        ]);
        if (error) throw new Error(error.message);
      }

      if (selectedCourse) {
        await loadCourseDetails(selectedCourse.id);
      }
      if (mainView === 'student_management') {
        await loadGlobalStudentsDirectory();
      }
      setSelectedStudentForAccess(null);
      const formattedM = formatMonthLabel(targetMonth, lang);
      alert(
        lang === 'ta'
          ? `${selectedStudentForAccess.full_name} அவர்களுக்கு ${formattedM} மாதக் கட்டணம் செலுத்தப்பட்டதாகப் பதிவு செய்யப்பட்டது!`
          : `${selectedStudentForAccess.full_name} marked as PAID for ${formattedM}!`
      );
    } catch (err: any) {
      alert('Error marking payment: ' + err.message);
    } finally {
      setIsSavingAccessOverride(false);
    }
  };

  const handleOpenStudentReport = async (student: any) => {
    setSelectedStudentForReport(student);
    setExpandedSubmissionId(null);
    setShowSingleManualForm(false);
    setSingleManualTitle('');
    setSingleManualScore('');
    setSingleManualTotal('100');
    setSingleManualRemark('');
    setSingleManualCourseId(
      selectedCourse?.id ||
      student.enrollmentsList?.[0]?.course_id ||
      courses[0]?.id ||
      ''
    );
    setLoadingReport(true);

    try {
      const { data: qSubs } = await supabase
        .from('quiz_submissions')
        .select('*, quizzes(title, duration_minutes, total_marks, assessment_type, timer_mode)')
        .eq('student_id', student.id)
        .order('submitted_at', { ascending: false });

      if (qSubs) {
        setStudentQuizResults(qSubs);
        const initialRemarks: Record<string, string> = {};
        const initialScores: Record<string, string> = {};
        qSubs.forEach((sub: any) => {
          initialRemarks[sub.id] = sub.teacher_feedback || '';
          initialScores[sub.id] = String(sub.score ?? 0);
        });
        setRemarkInputs(initialRemarks);
        setScoreInputs(initialScores);
      }

      const { data: attLogs } = await supabase
        .from('attendance')
        .select('*, courses(title)')
        .eq('student_id', student.id)
        .order('marked_at', { ascending: false });

      if (attLogs) setStudentAttendanceLogs(attLogs);
    } catch (err) {
      console.error('Report fetch error:', err);
    } finally {
      setLoadingReport(false);
    }
  };

  const handleSaveSingleStudentManualExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForReport || !singleManualTitle.trim() || singleManualScore.trim() === '') return;

    const targetCourseId =
      selectedCourse?.id ||
      singleManualCourseId ||
      selectedStudentForReport.enrollmentsList?.[0]?.course_id ||
      courses[0]?.id;

    if (!targetCourseId) return;

    setIsSavingSingleManual(true);
    try {
      const totalVal = Math.max(1, Number(singleManualTotal) || 100);
      const scoreVal = Math.max(0, Number(singleManualScore) || 0);

      const { data: qz, error: qzErr } = await supabase
        .from('quizzes')
        .insert([
          {
            course_id: targetCourseId,
            title: singleManualTitle.trim(),
            assessment_type: 'Manual Exam',
            timer_mode: 'whole_exam',
            duration_minutes: 0,
            per_question_seconds: 0,
            enable_watermark: false,
            total_marks: totalVal
          }
        ])
        .select()
        .single();

      if (qzErr || !qz) {
        throw new Error(qzErr?.message || 'Failed to create manual exam entry.');
      }

      const { error: subErr } = await supabase.from('quiz_submissions').insert([
        {
          quiz_id: qz.id,
          student_id: selectedStudentForReport.id,
          score: scoreVal,
          total_questions: 0,
          answers: {},
          tab_switches: 0,
          teacher_feedback: singleManualRemark.trim()
        }
      ]);

      if (subErr) throw new Error(subErr.message);

      setShowSingleManualForm(false);
      setSingleManualTitle('');
      setSingleManualScore('');
      setSingleManualRemark('');

      if (selectedCourse) {
        await loadCourseDetails(selectedCourse.id);
      }
      await handleOpenStudentReport(selectedStudentForReport);
      alert(t.manualExamSavedAlert(qz.title, 1));
    } catch (err: any) {
      alert('Error saving manual exam mark: ' + err.message);
    } finally {
      setIsSavingSingleManual(false);
    }
  };

  const getProgressAnalytics = () => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const lastMonthDate = new Date(thisYear, thisMonth - 1, 1);
    const lastMonth = lastMonthDate.getMonth();
    const lastMonthYear = lastMonthDate.getFullYear();

    const isSameMonthYear = (dateStr: string, m: number, y: number) => {
      const d = new Date(dateStr);
      return d.getMonth() === m && d.getFullYear() === y;
    };

    const verifiedAttendance = studentAttendanceLogs.filter(
      (a) => a.status === 'Present' || !String(a.status || '').startsWith('Joined')
    );

    const thisMonthAtt = verifiedAttendance.filter((a) => isSameMonthYear(a.marked_at, thisMonth, thisYear)).length;
    const lastMonthAtt = verifiedAttendance.filter((a) => isSameMonthYear(a.marked_at, lastMonth, lastMonthYear)).length;
    const attDiff = thisMonthAtt - lastMonthAtt;

    const calcPct = (sub: any) => {
      const total = Number(sub.quizzes?.total_marks || 100);
      return total > 0 ? Math.round((Number(sub.score || 0) / total) * 100) : 0;
    };

    const thisMonthQuizzes = studentQuizResults.filter((q) => isSameMonthYear(q.submitted_at, thisMonth, thisYear));
    const lastMonthQuizzes = studentQuizResults.filter((q) => isSameMonthYear(q.submitted_at, lastMonth, lastMonthYear));

    const thisMonthAvg =
      thisMonthQuizzes.length > 0
        ? Math.round(thisMonthQuizzes.reduce((acc, q) => acc + calcPct(q), 0) / thisMonthQuizzes.length)
        : 0;

    const lastMonthAvg =
      lastMonthQuizzes.length > 0
        ? Math.round(lastMonthQuizzes.reduce((acc, q) => acc + calcPct(q), 0) / lastMonthQuizzes.length)
        : 0;

    const scoreDiff = thisMonthAvg - lastMonthAvg;

    const overallAvg =
      studentQuizResults.length > 0
        ? Math.round(studentQuizResults.reduce((acc, q) => acc + calcPct(q), 0) / studentQuizResults.length)
        : 0;

    const thisMonthLabel = formatShortMonthLabel(now, lang);
    const lastMonthLabel = formatShortMonthLabel(lastMonthDate, lang);

    return {
      thisMonthLabel,
      lastMonthLabel,
      thisMonthAtt,
      lastMonthAtt,
      attDiff,
      thisMonthAvg,
      lastMonthAvg,
      scoreDiff,
      overallAvg,
      verifiedAttendanceCount: verifiedAttendance.length,
      chronologicalQuizzes: [...studentQuizResults].reverse().slice(-8)
    };
  };

  const handleSendReportWhatsApp = () => {
    if (!selectedStudentForReport || !reportAnalytics) return;
    const stu = selectedStudentForReport;
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://sciencehubjaffna.com';
    const reportUrl = `${origin}/report/${stu.id}?lang=${lang}`;
    const classTitle =
      selectedCourse?.title ||
      (stu.enrollmentsList?.map((e: any) => e.course_title).join(', ') || 'Science Class');

    const latestRemarkItem = studentQuizResults.find(
      (q) => q.teacher_feedback && String(q.teacher_feedback).trim() !== ''
    );

    const statusLineEn =
      reportAnalytics.overallAvg >= 75
        ? '🌟 Showing Great Academic Progress'
        : reportAnalytics.overallAvg >= 50
        ? '✅ Steady & Consistent Performance'
        : '📌 Needs Extra Focus & Revision';

    const statusLineTa =
      reportAnalytics.overallAvg >= 75
        ? '🌟 சிறந்த கல்வி முன்னேற்றம்'
        : reportAnalytics.overallAvg >= 50
        ? '✅ சீரான கல்வி நிலை'
        : '📌 மேலதிக கவனம் & மீட்டல் தேவை';

    const msg =
      lang === 'ta'
        ? `📊 *Science Hub - Jaffna | உத்தியோகபூர்வ மாணவர் முன்னேற்ற அறிக்கை*\n\n` +
          `👤 *மாணவர்:* ${stu.full_name} (${stu.index_number})\n` +
          `📚 *வகுப்பு:* ${classTitle}\n` +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `📅 *வகுப்பு வருகை:* ${reportAnalytics.verifiedAttendanceCount} நாட்கள்\n` +
          `📝 *முடித்த பரீட்சைகள்:* ${studentQuizResults.length}\n` +
          `🏆 *மொத்தப் பரீட்சை சராசரி:* ${reportAnalytics.overallAvg}%\n` +
          `📈 *நிலை:* ${statusLineTa}\n` +
          (latestRemarkItem
            ? `💬 *ஆசிரியர் கருத்து:* “${latestRemarkItem.teacher_feedback}”\n`
            : '') +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `🔗 *முழுமையான வரைபடங்கள் மற்றும் விபரங்களைப் பார்க்க கீழுள்ள இணைப்பை அழுத்தவும்:*\n` +
          `${reportUrl}\n\n` +
          `_Verified Digital Progress Report • Science Hub - Jaffna_`
        : `📊 *Science Hub - Jaffna | Official Student Progress Report*\n\n` +
          `👤 *Student:* ${stu.full_name} (${stu.index_number})\n` +
          `📚 *Class:* ${classTitle}\n` +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `📅 *Verified Attendance:* ${reportAnalytics.verifiedAttendanceCount} Days\n` +
          `📝 *Exams & Quizzes:* ${studentQuizResults.length} Completed\n` +
          `🏆 *Overall Exam Average:* ${reportAnalytics.overallAvg}%\n` +
          `📈 *Academic Status:* ${statusLineEn}\n` +
          (latestRemarkItem
            ? `💬 *Teacher Remark:* “${latestRemarkItem.teacher_feedback}”\n`
            : '') +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `🔗 *Tap the link below to view the full visual report & charts:*\n` +
          `${reportUrl}\n\n` +
          `_Verified Digital Progress Report • Science Hub - Jaffna_`;

    const waUrl = formatSriLankaWhatsAppUrl(stu.whatsapp_number, msg);
    if (!waUrl) {
      alert(getInvalidWhatsAppNumberMessage());
      return;
    }
    navigator.clipboard?.writeText(msg).catch(() => {});
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handlePrintParentReport = () => {
    if (!selectedStudentForReport) return;
    const analytics = getProgressAnalytics();
    const stu = selectedStudentForReport;
    const courseTitle = selectedCourse?.title || (lang === 'ta' ? 'அறிவியல் வகுப்பு' : 'Science Class');
    const logoUrl = `${window.location.origin}/logo.jpg`;
    const reportDate = new Date().toLocaleDateString(lang === 'ta' ? 'ta-LK' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const examRowsHtml =
      studentQuizResults.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:14px;">${t.pdfNoExamsRow}</td></tr>`
        : studentQuizResults
            .map((res) => {
              const total = Number(res.quizzes?.total_marks || 100);
              const pct = total > 0 ? Math.round((Number(res.score || 0) / total) * 100) : 0;
              return `
                <tr>
                  <td><strong>${res.quizzes?.title || 'Online Exam'}</strong><br/><span style="font-size:10px;color:#64748b;">${res.quizzes?.assessment_type || 'Quiz'}</span></td>
                  <td>${new Date(res.submitted_at).toLocaleDateString()}</td>
                  <td><strong>${res.score} / ${total}</strong></td>
                  <td><span class="badge ${pct >= 75 ? 'badge-green' : pct >= 50 ? 'badge-blue' : 'badge-amber'}">${pct}%</span></td>
                  <td>${res.teacher_feedback || '-'}</td>
                </tr>
              `;
            })
            .join('');

    const attRowsHtml =
      studentAttendanceLogs.length === 0
        ? `<tr><td colspan="4" style="text-align:center;color:#64748b;padding:14px;">${t.pdfNoAttRow}</td></tr>`
        : studentAttendanceLogs
            .map(
              (att) => `
              <tr>
                <td><strong>${att.courses?.title || courseTitle}</strong></td>
                <td>${new Date(att.marked_at).toLocaleDateString()}</td>
                <td>${att.verified_minutes || att.duration_minutes || 0} ${t.pdfMinsUnit}</td>
                <td><span class="badge ${att.status === 'Present' ? 'badge-green' : 'badge-amber'}">${att.status}</span></td>
              </tr>
            `
            )
            .join('');

    const chartBarsHtml =
      analytics.chronologicalQuizzes.length === 0
        ? `<p style="font-size:11px;color:#64748b;text-align:center;padding:16px;">${t.pdfNoChartScores}</p>`
        : analytics.chronologicalQuizzes
            .map((q) => {
              const total = Number(q.quizzes?.total_marks || 100);
              const pct = total > 0 ? Math.min(100, Math.round((Number(q.score || 0) / total) * 100)) : 0;
              const barColor = pct >= 75 ? '#10b981' : pct >= 50 ? '#6366f1' : '#f59e0b';
              const shortTitle = (q.quizzes?.title || 'Exam').slice(0, 14);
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
      alert(t.allowPopupsAlert);
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Science Hub - Jaffna | ${lang === 'ta' ? 'முன்னேற்ற அறிக்கை' : 'Progress Report'} - ${stu.full_name} (${stu.index_number})</title>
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
              <img src="${logoUrl}" alt="Science Hub - Jaffna" />
              <div>
                <h1 class="title">SCIENCE HUB - JAFFNA</h1>
                <p class="subtitle">${t.pdfSubtitle}</p>
              </div>
            </div>
            <div style="text-align:right;font-size:11px;color:#475569;">
              <strong>${t.pdfIssuedDate}</strong> ${reportDate}<br/>
              <strong>${t.pdfClass}</strong> ${courseTitle}
            </div>
          </div>

          <div class="student-box">
            <div>
              <div style="color:#64748b;font-size:10px;font-weight:700;">${t.pdfStudentName}</div>
              <div style="font-size:15px;font-weight:800;color:#0f172a;">${stu.full_name}</div>
            </div>
            <div>
              <div style="color:#64748b;font-size:10px;font-weight:700;">${t.pdfIndexNumber}</div>
              <div style="font-size:14px;font-weight:700;color:#059669;">${stu.index_number}</div>
            </div>
            <div>
              <div style="color:#64748b;font-size:10px;font-weight:700;">${t.pdfContactWhatsapp}</div>
              <div style="font-size:13px;font-weight:600;">${stu.whatsapp_number}</div>
            </div>
          </div>

          <div class="grid-3">
            <div class="card">
              <div class="card-label">${t.pdfVerifiedSessionsTitle}</div>
              <div class="card-val">${analytics.verifiedAttendanceCount} ${t.pdfSessionsUnit}</div>
            </div>
            <div class="card">
              <div class="card-label">${t.pdfExamsCompletedTitle}</div>
              <div class="card-val">${studentQuizResults.length} ${t.pdfAssessmentsUnit}</div>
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
                <th>${t.pdfColClassName}</th>
                <th>${t.pdfColDate}</th>
                <th>${t.pdfColDuration}</th>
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

  const handleToggleSubmissionDetails = async (submission: any) => {
    if (expandedSubmissionId === submission.id) {
      setExpandedSubmissionId(null);
      return;
    }

    setExpandedSubmissionId(submission.id);

    if (!submissionQuestionsMap[submission.quiz_id]) {
      const { data: qList } = await supabase
        .from('quiz_questions')
        .select('*')
        .eq('quiz_id', submission.quiz_id)
        .order('id', { ascending: true });

      if (qList) {
        setSubmissionQuestionsMap((prev) => ({
          ...prev,
          [submission.quiz_id]: qList
        }));
      }
    }
  };

  const handleSaveSubmissionFeedback = async (submissionId: string) => {
    setSavingFeedbackId(submissionId);
    try {
      const updatedFeedback = remarkInputs[submissionId] ?? '';
      const updatedScore = Number(scoreInputs[submissionId]);

      const { error } = await supabase
        .from('quiz_submissions')
        .update({
          teacher_feedback: updatedFeedback,
          score: isNaN(updatedScore) ? 0 : updatedScore
        })
        .eq('id', submissionId);

      if (error) throw new Error(error.message);

      setStudentQuizResults((prev) =>
        prev.map((item) =>
          item.id === submissionId
            ? { ...item, teacher_feedback: updatedFeedback, score: isNaN(updatedScore) ? item.score : updatedScore }
            : item
        )
      );

      alert(t.remarkSavedAlert);
    } catch (err: any) {
      alert('Error saving feedback: ' + err.message);
    } finally {
      setSavingFeedbackId(null);
    }
  };

  const handleCreateZoomMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;

    if (!isZoomConfigured) {
      alert(t.configureZoomFirstAlert);
      setMainView('zoom_config');
      return;
    }

    setIsCreatingMeeting(true);
    try {
      // Prevent overlapping Zoom meetings across all classes
      if (meetingDate && meetingTime) {
        const newStart = new Date(`${meetingDate}T${meetingTime}:00+05:30`).getTime();
        const newDurationMs = (Number(meetingDuration) || 120) * 60 * 1000;
        const newEnd = newStart + newDurationMs;

        const { data: allScheduled } = await supabase
          .from('zoom_meetings')
          .select('id, topic, scheduled_start, duration_minutes');

        if (allScheduled && allScheduled.length > 0) {
          const conflict = allScheduled.find((m: any) => {
            if (!m.scheduled_start) return false;
            const mStart = new Date(m.scheduled_start).getTime();
            const mEnd = mStart + (Number(m.duration_minutes) || 120) * 60 * 1000;
            return newStart < mEnd && newEnd > mStart;
          });

          if (conflict) {
            const cDate = new Date(conflict.scheduled_start).toLocaleDateString('en-GB', {
              timeZone: 'Asia/Colombo',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            });
            const cTime = new Date(conflict.scheduled_start).toLocaleTimeString('en-US', {
              timeZone: 'Asia/Colombo',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            });
            alert(
              lang === 'ta'
                ? `இந்த நேரத்தில் ஏற்கனவே மற்றொரு Zoom வகுப்பு திட்டமிடப்பட்டுள்ளது:\n"${conflict.topic}"\n(${cDate} • ${cTime})\n\nதயவுசெய்து வேறு நேரத்தைத் தேர்ந்தெடுக்கவும்.`
                : `Time conflict detected! Another Zoom class is already scheduled during this time:\n"${conflict.topic}"\n(${cDate} • ${cTime})\n\nPlease choose a different time to prevent overlapping meetings.`
            );
            setIsCreatingMeeting(false);
            return;
          }
        }
      }

      const res = await fetch('/api/zoom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: meetingTopic || selectedCourse.title,
          duration: Number(meetingDuration) || 120,
          minAttendanceMinutes: Number(minAttendanceMins) || 30,
          scheduledDate: meetingDate,
          scheduledTime: meetingTime,
          description: meetingDescription.trim(),
          courseId: selectedCourse.id
        })
      });

      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || 'Failed to create meeting');

      setMeetingDescription('');
      await loadCourseDetails(selectedCourse.id);
      alert(t.zoomCreatedAlert);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsCreatingMeeting(false);
    }
  };

  const handleDeleteZoomSchedule = async (meetingRow: any) => {
    if (!selectedCourse || !meetingRow?.id) return;
    if (!confirm(t.confirmDeleteSchedule(meetingRow.topic || selectedCourse.title))) return;

    setDeletingMeetingRowId(meetingRow.id);
    try {
      const { error } = await supabase.from('zoom_meetings').delete().eq('id', meetingRow.id);
      if (error) throw new Error(error.message);

      await loadCourseDetails(selectedCourse.id);
      alert(t.scheduleDeletedAlert);
    } catch (err: any) {
      alert('Delete Error: ' + err.message);
    } finally {
      setDeletingMeetingRowId(null);
    }
  };

  const handleSyncZoomAttendance = async (meetingItem: any) => {
    if (!selectedCourse || !meetingItem?.meeting_id) {
      alert(t.noMeetingIdSyncAlert);
      return;
    }

    setSyncingMeetingId(meetingItem.meeting_id);
    try {
      const res = await fetch('/api/zoom/attendance', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: selectedCourse.id,
          meetingId: meetingItem.meeting_id
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to sync Zoom attendance');

      alert(
        lang === 'ta'
          ? `Zoom வருகை ஒத்திசைக்கப்பட்டது!\n\nகண்டறியப்பட்ட மொத்த பங்கேற்பாளர்கள்: ${data.totalParticipantsFound}\nஉறுதிப்படுத்தப்பட்ட மாணவர்கள்: ${data.syncedCount}`
          : `Zoom Attendance Synced!\n\nTotal Zoom Participants Found: ${data.totalParticipantsFound}\nEnrolled Students Verified: ${data.syncedCount}`
      );
    } catch (err: any) {
      alert('Sync Notice: ' + err.message);
    } finally {
      setSyncingMeetingId(null);
    }
  };

  const handleCopyWhatsAppText = (meetingItem: any) => {
    if (!meetingItem || !selectedCourse) return;
    const portalUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://sciencehubjaffna.com';

    let scheduleLinesEn = '';
    let scheduleLinesTa = '';
    if (meetingItem.scheduled_start) {
      const dateStr = new Date(meetingItem.scheduled_start).toLocaleDateString('en-GB', {
        timeZone: 'Asia/Colombo',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      const timeStr = new Date(meetingItem.scheduled_start).toLocaleTimeString('en-US', {
        timeZone: 'Asia/Colombo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      scheduleLinesEn = `📅 Date: ${dateStr}\n⏰ Time: ${timeStr} (SL Time)\n`;
      scheduleLinesTa = `📅 திகதி: ${dateStr}\n⏰ நேரம்: ${timeStr} (SL Time)\n`;
    }

    const noteLineEn = meetingItem.description ? `📝 Note: ${meetingItem.description}\n` : '';
    const noteLineTa = meetingItem.description ? `📝 குறிப்பு: ${meetingItem.description}\n` : '';

    const msg = lang === 'ta'
      ? `📢 *Science Hub - Jaffna | ${selectedCourse.title} - நேரடி Zoom வகுப்பு*\n\n` +
        `📌 தலைப்பு: ${meetingItem.topic}\n` +
        scheduleLinesTa +
        `⏱️ கால அளவு: ${meetingItem.duration_minutes} நிமிடங்கள்\n` +
        noteLineTa +
        `\n🔐 *பாதுகாக்கப்பட்ட LMS வகுப்பு நுழைவு:*\n` +
        `உங்கள் மாணவர் தளத்தில் உள்நுழைந்து *"Join Live Class"* என்பதைக் கிளிக் செய்து இணையவும்:\n${portalUrl}\n\n` +
        `⚠️ குறிப்பு: பாதுகாப்பிற்காக நேரடி இணைப்புகள் முடக்கப்பட்டுள்ளன. வருகை பதிவு செய்ய குறைந்தது ${meetingItem.min_attendance_minutes || 30} நிமிடங்கள் வகுப்பில் இருக்க வேண்டும்.`
      : `📢 *Science Hub - Jaffna | ${selectedCourse.title} - Live Zoom Class*\n\n` +
        `📌 Topic: ${meetingItem.topic}\n` +
        scheduleLinesEn +
        `⏱️ Duration: ${meetingItem.duration_minutes} Minutes\n` +
        noteLineEn +
        `\n🔐 *Protected LMS Class Entry:*\n` +
        `Log in to your Student Portal and click *"Join Live Class"* to enter:\n${portalUrl}\n\n` +
        `⚠️ Note: Direct links are disabled for security. You must stay at least ${meetingItem.min_attendance_minutes || 30} mins for attendance to be marked.`;

    navigator.clipboard.writeText(msg);
    alert(t.noticeCopiedAlert);
  };

  const handleAddStudent = async (e: React.FormEvent, forcedCourseId?: string) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    const cleanPhone = studentPhone.trim();
    if (!cleanName) return;

    const normalizedInputPhone = normalizeSriLankaWhatsAppNumber(cleanPhone);
    if (!normalizedInputPhone) {
      alert('Please enter a valid Sri Lankan WhatsApp number, for example 0771234567 or +94771234567.');
      return;
    }

    const chosenClassEntries = Object.entries(enrollClassSelections) as [string, PaymentType][];
    const targetEnrollments: [string, PaymentType][] =
      chosenClassEntries.length > 0
        ? chosenClassEntries
        : forcedCourseId
        ? [[forcedCourseId, 'full']]
        : selectedCourse
        ? [[selectedCourse.id, 'full']]
        : [];

    if (targetEnrollments.length === 0) {
      alert(t.selectAtLeastOneClassAlert);
      return;
    }

    const primaryCourseObj = courses.find((c) => c.id === targetEnrollments[0][0]) || selectedCourse || courses[0];
    const cleanIndex = studentIndex.trim();

    // Keep index lookup exact in practice: wildcard characters could make ILIKE
    // match a different student's record.
    if (cleanIndex.includes('%') || cleanIndex.includes('_')) {
      alert('Please remove % and _ characters from the Index Number and try again.');
      return;
    }

    const normalizeStudentName = (value: unknown) =>
      String(value || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();

    setIsEnrollingStudent(true);
    try {
      let targetStudent: any = null;
      let autoIndex = cleanIndex;

      if (cleanIndex) {
        const { data: matchingStudents, error: lookupError } = await supabase
          .from('students')
          .select('id, full_name, index_number, whatsapp_number, password')
          .ilike('index_number', cleanIndex)
          .limit(2);

        if (lookupError) throw new Error(`Index lookup failed: ${lookupError.message}`);
        if ((matchingStudents || []).length > 1) {
          throw new Error(`More than one student record uses Index Number "${cleanIndex}". Please ask an administrator to resolve the duplicate before sending credentials.`);
        }

        const existingByIndex = matchingStudents?.[0] || null;
        if (existingByIndex) {
          const sameName = normalizeStudentName(existingByIndex.full_name) === normalizeStudentName(cleanName);
          const existingPhone = normalizeSriLankaWhatsAppNumber(existingByIndex.whatsapp_number || '');
          const samePhone = Boolean(existingPhone) && existingPhone === normalizedInputPhone;

          // Previously, an existing index silently selected an old student's row.
          // If the entered identity differs, stop before enrollment or WhatsApp.
          if (!sameName || !samePhone) {
            alert(
              `Registration stopped: Index Number "${cleanIndex}" already belongs to ${existingByIndex.full_name || 'another student'}. ` +
              'The name and WhatsApp number you entered do not match that student. Check the Index Number, or use Edit Student to update the existing record. No WhatsApp message was opened.'
            );
            return;
          }
          targetStudent = existingByIndex;
        }
      } else {
        // Generate an unused automatic index instead of risking a random collision.
        for (let attempt = 0; attempt < 20; attempt += 1) {
          const candidate = `ST-${Math.floor(1000 + Math.random() * 9000)}`;
          const { data: matches, error: candidateError } = await supabase
            .from('students')
            .select('id')
            .ilike('index_number', candidate)
            .limit(1);
          if (candidateError) throw new Error(`Could not generate Index Number: ${candidateError.message}`);
          if (!matches || matches.length === 0) {
            autoIndex = candidate;
            break;
          }
        }
        if (!autoIndex) {
          throw new Error('Could not generate a unique Index Number. Please enter one manually.');
        }
      }

      const autoPassword = studentCustomPass.trim() || Math.floor(100000 + Math.random() * 900000).toString();

      if (!targetStudent) {
        const { data: newStu, error: insertError } = await supabase
          .from('students')
          .insert([
            {
              index_number: autoIndex,
              full_name: cleanName,
              whatsapp_number: cleanPhone,
              grade: primaryCourseObj?.grade || 'Grade 10',
              password: autoPassword
            }
          ])
          .select('id, full_name, index_number, whatsapp_number, password')
          .single();

        if (insertError || !newStu) {
          throw new Error(insertError?.message || 'Could not create student record');
        }
        targetStudent = newStu;
      }

      // Read existing memberships including inactive rows. If a previously removed
      // class is selected again, reactivate its row rather than silently skipping it.
      const { data: alreadyEnrolled, error: enrollmentLookupError } = await supabase
        .from('enrollments')
        .select('id, course_id, is_active')
        .eq('student_id', targetStudent.id);

      if (enrollmentLookupError) {
        throw new Error(`Could not check existing class enrollments: ${enrollmentLookupError.message}`);
      }

      const rowsByCourse = new Map<string, any[]>();
      (alreadyEnrolled || []).forEach((row: any) => {
        const key = String(row.course_id);
        const rows = rowsByCourse.get(key) || [];
        rows.push(row);
        rowsByCourse.set(key, rows);
      });

      const rowsToInsert: any[] = [];
      const rowsToReactivate: Array<{ id: string; paymentType: PaymentType }> = [];

      targetEnrollments.forEach(([courseId, paymentType]) => {
        const matchingRows = rowsByCourse.get(String(courseId)) || [];
        const activeRow = matchingRows.find((row: any) => row.is_active !== false);
        if (activeRow) return;

        const inactiveRow = matchingRows.find((row: any) => row.is_active === false);
        if (inactiveRow) {
          rowsToReactivate.push({ id: inactiveRow.id, paymentType });
        } else {
          rowsToInsert.push({
            student_id: targetStudent.id,
            course_id: courseId,
            is_active: true,
            payment_type: paymentType,
            is_free_card: paymentType === 'free'
          });
        }
      });

      for (const row of rowsToReactivate) {
        const { error: reactivateError } = await supabase
          .from('enrollments')
          .update({
            is_active: true,
            payment_type: row.paymentType,
            is_free_card: row.paymentType === 'free'
          })
          .eq('id', row.id);
        if (reactivateError) throw new Error(`Could not reactivate class enrollment: ${reactivateError.message}`);
      }

      if (rowsToInsert.length > 0) {
        const { error: insertEnrollmentError } = await supabase.from('enrollments').insert(rowsToInsert);
        if (insertEnrollmentError) throw new Error(insertEnrollmentError.message);
      }

      const enrolledCourseNames = targetEnrollments
        .map(([courseId]) => courses.find((course) => course.id === courseId)?.title || primaryCourseObj?.title || 'Class')
        .join(', ');

      // The Student Login API uses password || whatsapp_number || '123456'.
      // Use the exact same fallback in the WhatsApp message for existing records.
      const finalPass = targetStudent.password || targetStudent.whatsapp_number || '123456';
      const waUrl = formatSriLankaWhatsAppUrl(targetStudent.whatsapp_number, '');
      if (!waUrl) {
        throw new Error('The saved Student record does not contain a valid WhatsApp number. Update the Student details before sending credentials.');
      }

      const credText = buildStudentWelcomeMessage(
        targetStudent.full_name,
        targetStudent.index_number,
        finalPass,
        enrolledCourseNames
      );
      const finalWhatsAppUrl = formatSriLankaWhatsAppUrl(targetStudent.whatsapp_number, credText);
      if (!finalWhatsAppUrl) {
        throw new Error('The Student WhatsApp number is invalid. No message was opened.');
      }

      setStudentName('');
      setStudentPhone('');
      setStudentIndex('');
      setStudentCustomPass('');
      setEnrollClassSelections(selectedCourse ? { [selectedCourse.id]: 'full' } : forcedCourseId ? { [forcedCourseId]: 'full' } : {});

      if (selectedCourse) {
        await loadCourseDetails(selectedCourse.id);
      }
      if (mainView === 'student_management') {
        await loadGlobalStudentsDirectory();
        if (selectedPhysicalCourseId) {
          await loadPhysicalClassStudents(selectedPhysicalCourseId);
        }
      }

      navigator.clipboard?.writeText(credText).catch(() => {});
      setGeneratedCredModal({
        studentName: targetStudent.full_name,
        whatsappNumber: targetStudent.whatsapp_number,
        indexNumber: targetStudent.index_number,
        password: finalPass,
        courseNames: enrolledCourseNames,
        messageText: credText,
        whatsappUrl: finalWhatsAppUrl
      });

      window.open(finalWhatsAppUrl, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      alert('Enrollment Error: ' + (err?.message || 'An error occurred'));
    } finally {
      setIsEnrollingStudent(false);
    }
  };

  const handleCopyStudentLogin = (st: any, customTitle?: string) => {
    if (!st?.id || !st?.full_name || !st?.index_number) {
      alert('Student details are incomplete. Refresh the student list and try again.');
      return;
    }

    const waUrl = formatSriLankaWhatsAppUrl(st.whatsapp_number, '');
    if (!waUrl) {
      alert(getInvalidWhatsAppNumberMessage());
      return;
    }

    const titleLabel =
      customTitle ||
      selectedCourse?.title ||
      (st.enrollmentsList?.map((e: any) => e.course_title).join(', ') || 'Science Hub - Jaffna');
    const finalPass = st.password || st.whatsapp_number || '123456';
    const credText = buildStudentWelcomeMessage(
      st.full_name,
      st.index_number,
      finalPass,
      titleLabel
    );
    const finalWhatsAppUrl = formatSriLankaWhatsAppUrl(st.whatsapp_number, credText);
    if (!finalWhatsAppUrl) {
      alert(getInvalidWhatsAppNumberMessage());
      return;
    }

    navigator.clipboard?.writeText(credText).catch(() => {});
    setGeneratedCredModal({
      studentName: st.full_name,
      whatsappNumber: st.whatsapp_number,
      indexNumber: st.index_number,
      password: finalPass,
      courseNames: titleLabel,
      messageText: credText,
      whatsappUrl: finalWhatsAppUrl
    });

    window.open(finalWhatsAppUrl, '_blank', 'noopener,noreferrer');
  };

  const handleUnlockDevice = async (studentId: string) => {
    const { error } = await supabase.from('students').update({ device_id: null }).eq('id', studentId);
    if (!error) {
      alert(t.deviceUnlockedAlert);
      if (selectedCourse) {
        loadCourseDetails(selectedCourse.id);
      }
      if (mainView === 'student_management') {
        loadGlobalStudentsDirectory();
      }
    } else {
      alert('Unlock Error: ' + error.message);
    }
  };

  const handleAddRecording = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordingTitle || !recordingId || !selectedCourse) return;
    
    const trimmed = recordingId.trim();
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|live|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = trimmed.match(regExp);
    const cleanId = match ? match[1] : trimmed;

    const { error } = await supabase.from('recordings').insert([{
      course_id: selectedCourse.id,
      title: recordingTitle,
      youtube_video_id: cleanId
    }]);

    if (!error) {
      setRecordingTitle('');
      setRecordingId('');
      loadCourseDetails(selectedCourse.id);
      alert(t.recordingAddedAlert);
    }
  };

  const handleDeleteRecording = async (recId: string) => {
    if (!confirm(t.confirmDeleteRec)) return;
    await supabase.from('recordings').delete().eq('id', recId);
    loadCourseDetails(selectedCourse.id);
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialTitle || !materialFile || !selectedCourse) return;
    setIsUploadingMaterial(true);

    try {
      const fileExt = materialFile.name.split('.').pop() || 'pdf';
      const filePath = `tutes/${selectedCourse.id}_${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('lms-files')
        .upload(filePath, materialFile, { upsert: true });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: urlData } = supabase.storage
        .from('lms-files')
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase.from('materials').insert([{
        course_id: selectedCourse.id,
        title: materialTitle,
        file_url: urlData.publicUrl,
        tute_type: fileExt.toUpperCase()
      }]);

      if (dbError) {
        throw new Error(dbError.message);
      }

      setMaterialTitle('');
      setMaterialFile(null);
      loadCourseDetails(selectedCourse.id);
      alert(t.tuteUploadedAlert);
    } catch (err: any) {
      alert('Upload Error: ' + err.message);
    } finally {
      setIsUploadingMaterial(false);
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!confirm(t.confirmDeleteTute)) return;
    await supabase.from('materials').delete().eq('id', materialId);
    if (selectedCourse) loadCourseDetails(selectedCourse.id);
  };

  const handleAddQuestionToList = () => {
    if (!qText.trim()) {
      alert(t.enterQuestionAlert);
      return;
    }

    if (questionType === 'mcq') {
      if (!opt0.trim() || !opt1.trim() || !opt2.trim() || !opt3.trim()) {
        alert(t.enterAll4OptionsAlert);
        return;
      }
    }

    const newQuestion: DraftQuestion = {
      question_type: questionType,
      question_text: qText.trim(),
      options: questionType === 'mcq' ? [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()] : [],
      correct_option: questionType === 'mcq' ? Number(correctOpt) : 0,
      sample_answer: questionType === 'free_answer' ? sampleAnswer.trim() : '',
      marks: Number(qMarks) || 10
    };

    setQuizQuestionsList((prev) => [...prev, newQuestion]);
    setQText('');
    setOpt0('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setSampleAnswer('');
    setCorrectOpt('0');
  };

  const handleRemoveDraftQuestion = (indexToRemove: number) => {
    setQuizQuestionsList((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleStartAddingMoreQuestions = (quiz: any) => {
    setExamBuilderMode('online');
    setEditingExistingQuiz(quiz);
    setQuizTitle(quiz.title);
    setAssessmentType(quiz.assessment_type || 'Online Exam');
    setTimerMode(quiz.timer_mode || 'whole_exam');
    setQuizDuration(String(quiz.duration_minutes || 30));
    setPerQuestionSeconds(String(quiz.per_question_seconds || 60));
    setQuizQuestionsList([]);
  };

  const handleCancelEditingQuiz = () => {
    setEditingExistingQuiz(null);
    setQuizTitle('');
    setQuizQuestionsList([]);
    setQText('');
    setOpt0('');
    setOpt1('');
    setOpt2('');
    setOpt3('');
    setSampleAnswer('');
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    if (!editingExistingQuiz && !quizTitle.trim()) return;

    const finalQuestions: DraftQuestion[] = [...quizQuestionsList];

    if (qText.trim()) {
      if (questionType === 'mcq' && opt0.trim() && opt1.trim() && opt2.trim() && opt3.trim()) {
        finalQuestions.push({
          question_type: 'mcq',
          question_text: qText.trim(),
          options: [opt0.trim(), opt1.trim(), opt2.trim(), opt3.trim()],
          correct_option: Number(correctOpt),
          sample_answer: '',
          marks: Number(qMarks) || 10
        });
      } else if (questionType === 'free_answer') {
        finalQuestions.push({
          question_type: 'free_answer',
          question_text: qText.trim(),
          options: [],
          correct_option: 0,
          sample_answer: sampleAnswer.trim(),
          marks: Number(qMarks) || 10
        });
      }
    }

    if (finalQuestions.length === 0) {
      alert(t.addAtLeastOneAlert);
      return;
    }

    setIsPublishingQuiz(true);
    try {
      const addedMarks = finalQuestions.reduce((sum, item) => sum + (item.marks || 10), 0);

      if (editingExistingQuiz) {
        const questionRows = finalQuestions.map((item) => ({
          quiz_id: editingExistingQuiz.id,
          question_type: item.question_type,
          question_text: item.question_text,
          options: item.options,
          correct_option: item.correct_option,
          sample_answer: item.sample_answer,
          marks: item.marks
        }));

        const { error: qInsertErr } = await supabase.from('quiz_questions').insert(questionRows);
        if (qInsertErr) throw new Error(qInsertErr.message);

        const newTotalMarks = Number(editingExistingQuiz.total_marks || 0) + addedMarks;
        await supabase
          .from('quizzes')
          .update({ total_marks: newTotalMarks })
          .eq('id', editingExistingQuiz.id);

        const existingTitle = editingExistingQuiz.title;
        handleCancelEditingQuiz();
        await loadCourseDetails(selectedCourse.id);
        alert(
          lang === 'ta'
            ? `"${existingTitle}" இல் ${finalQuestions.length} கூடுதல் வினா(க்கள்) சேர்க்கப்பட்டன!`
            : `${finalQuestions.length} additional question(s) added to "${existingTitle}"!`
        );
      } else {
        const { data: qz, error: qzErr } = await supabase.from('quizzes').insert([{
          course_id: selectedCourse.id,
          title: quizTitle.trim(),
          assessment_type: assessmentType,
          timer_mode: timerMode,
          duration_minutes: timerMode === 'whole_exam' ? (Number(quizDuration) || 30) : Math.max(1, Math.ceil((finalQuestions.length * (Number(perQuestionSeconds) || 60)) / 60)),
          per_question_seconds: Number(perQuestionSeconds) || 60,
          enable_watermark: true,
          total_marks: addedMarks
        }]).select().single();

        if (qzErr || !qz) {
          throw new Error(qzErr?.message || 'Failed to create exam/quiz.');
        }

        const questionRows = finalQuestions.map((item) => ({
          quiz_id: qz.id,
          question_type: item.question_type,
          question_text: item.question_text,
          options: item.options,
          correct_option: item.correct_option,
          sample_answer: item.sample_answer,
          marks: item.marks
        }));

        const { error: qInsertErr } = await supabase.from('quiz_questions').insert(questionRows);
        if (qInsertErr) {
          throw new Error(qInsertErr.message);
        }

        handleCancelEditingQuiz();
        await loadCourseDetails(selectedCourse.id);
        alert(
          lang === 'ta'
            ? `"${qz.title}" ${finalQuestions.length} வினா(க்களுடன்) வெற்றிகரமாக வெளியிடப்பட்டது!`
            : `${assessmentType} "${qz.title}" published successfully with ${finalQuestions.length} question(s)!`
        );
      }
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setIsPublishingQuiz(false);
    }
  };

  const handleSaveManualExamMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !manualExamTitle.trim()) return;

    const validStudentEntries = students.filter(
      (st) =>
        manualMarksMap[st.id] !== undefined &&
        String(manualMarksMap[st.id]).trim() !== '' &&
        !isNaN(Number(manualMarksMap[st.id]))
    );

    if (validStudentEntries.length === 0) {
      alert(t.enterAtLeastOneStudentMarkAlert);
      return;
    }

    setIsSavingManualExam(true);
    try {
      const totalMarksNum = Math.max(1, Number(manualExamTotalMarks) || 100);

      const { data: qz, error: qzErr } = await supabase
        .from('quizzes')
        .insert([
          {
            course_id: selectedCourse.id,
            title: manualExamTitle.trim(),
            assessment_type: 'Manual Exam',
            timer_mode: 'whole_exam',
            duration_minutes: 0,
            per_question_seconds: 0,
            enable_watermark: false,
            total_marks: totalMarksNum
          }
        ])
        .select()
        .single();

      if (qzErr || !qz) {
        throw new Error(qzErr?.message || 'Failed to create manual exam.');
      }

      const submissionRows = validStudentEntries.map((st) => ({
        quiz_id: qz.id,
        student_id: st.id,
        score: Math.max(0, Number(manualMarksMap[st.id])),
        total_questions: 0,
        answers: {},
        tab_switches: 0,
        teacher_feedback: (manualRemarksMap[st.id] || '').trim()
      }));

      const { error: subErr } = await supabase.from('quiz_submissions').insert(submissionRows);
      if (subErr) {
        throw new Error(subErr.message);
      }

      const savedTitle = qz.title;
      setManualExamTitle('');
      setManualExamTotalMarks('100');
      setManualMarksMap({});
      setManualRemarksMap({});
      await loadCourseDetails(selectedCourse.id);
      alert(t.manualExamSavedAlert(savedTitle, validStudentEntries.length));
    } catch (err: any) {
      alert('Error saving manual exam marks: ' + err.message);
    } finally {
      setIsSavingManualExam(false);
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    if (!confirm(t.confirmDeleteQuiz)) return;
    await supabase.from('quiz_questions').delete().eq('quiz_id', quizId);
    await supabase.from('quiz_submissions').delete().eq('quiz_id', quizId);
    await supabase.from('quizzes').delete().eq('id', quizId);
    if (editingExistingQuiz?.id === quizId) handleCancelEditingQuiz();
    if (selectedCourse) loadCourseDetails(selectedCourse.id);
  };

  const handleUpdateSlipStatus = async (slipId: string, status: 'Approved' | 'Rejected') => {
    await supabase.from('slips').update({ status }).eq('id', slipId);
    if (selectedCourse) loadCourseDetails(selectedCourse.id);
  };

  // ================= AUTH LOADING =================
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center text-slate-400 space-y-3">
        <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-mono">{t.checkingSession}</p>
      </div>
    );
  }

  // ================= TEACHER LOGIN VIEW =================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col justify-center items-center p-6 text-white font-sans selection:bg-purple-500 selection:text-white">
        <div className="w-full max-w-md bg-[#0c1322] border border-slate-800/90 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition">
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 bg-[#070b14] border border-slate-700 rounded-xl px-2.5 py-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <select
                  value={lang}
                  onChange={(e) => handleLanguageChange(e.target.value as Lang)}
                  aria-label="Select Language"
                  className="bg-transparent text-xs font-bold text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="en" className="bg-[#0c1322] text-white">English</option>
                  <option value="ta" className="bg-[#0c1322] text-white">தமிழ்</option>
                </select>
              </div>

              <span className="text-[11px] font-mono text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
                {t.adminAccessOnly}
              </span>
            </div>
          </div>

          <div className="text-center space-y-2">
            <img
              src="/logo.jpg"
              alt="Science Hub - Jaffna"
              className="w-16 h-16 rounded-full object-cover bg-white p-0.5 mx-auto shadow-lg shadow-emerald-500/20 ring-2 ring-emerald-400/50"
            />
            <h2 className="text-xl font-black text-white">Science Hub - Jaffna</h2>
            <p className="text-xs text-slate-400">{t.portalTagline}</p>
          </div>

          {authError && (
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span className="leading-relaxed">{authError}</span>
            </div>
          )}

          <form onSubmit={handleTeacherLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t.adminUsername}</label>
              <input
                type="text"
                placeholder={t.enterUsername}
                value={teacherUser}
                onChange={(e) => setTeacherUser(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t.password}</label>
              <input
                type="password"
                placeholder="••••••••"
                value={teacherPass}
                onChange={(e) => setTeacherPass(e.target.value)}
                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isLoggingIn ? t.authenticating : t.signInBtn}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const reportAnalytics = selectedStudentForReport ? getProgressAnalytics() : null;
  const selectableMonths = getSelectableBillingMonths(currentMonth);

  const filteredGlobalStudents = allGlobalStudents.filter((st) => {
    const q = globalStudentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(st.full_name || '').toLowerCase().includes(q) ||
      String(st.index_number || '').toLowerCase().includes(q) ||
      String(st.whatsapp_number || '').toLowerCase().includes(q)
    );
  });

  const filteredClassStudents = students.filter((st) => {
    const q = classStudentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(st.full_name || '').toLowerCase().includes(q) ||
      String(st.index_number || '').toLowerCase().includes(q) ||
      String(st.whatsapp_number || '').toLowerCase().includes(q)
    );
  });

  const filteredManualExamStudents = students.filter((st) => {
    const q = manualExamSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(st.full_name || '').toLowerCase().includes(q) ||
      String(st.index_number || '').toLowerCase().includes(q)
    );
  });

  const enteredManualMarksCount = students.filter(
    (st) =>
      manualMarksMap[st.id] !== undefined &&
      String(manualMarksMap[st.id]).trim() !== '' &&
      !isNaN(Number(manualMarksMap[st.id]))
  ).length;

  const activePhysicalCourseObj = courses.find((c) => String(c.id) === String(selectedPhysicalCourseId)) || courses[0] || null;

  const pendingSlipsCount = slips.filter((s) => !s.status || s.status === 'Pending').length;
  const approvedSlipsCount = slips.filter((s) => s.status === 'Approved').length;
  const rejectedSlipsCount = slips.filter((s) => s.status === 'Rejected').length;

  const filteredSlips = slips.filter((slp) => {
    if (slipFilterTab === 'All') return true;
    if (slipFilterTab === 'Pending') return !slp.status || slp.status === 'Pending';
    return slp.status === slipFilterTab;
  });

  // ================= AUTHENTICATED TEACHER DASHBOARD =================
  return (
    <div className="min-h-screen bg-[#070b14] text-white font-sans selection:bg-purple-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800/80 px-4 md:px-6 py-4 bg-[#0c1322] sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <img
            src="/logo.jpg"
            alt="Science Hub - Jaffna"
            className="w-10 h-10 rounded-full object-cover bg-white p-0.5 shadow-md ring-2 ring-emerald-400/40"
          />
          <div>
            <h1 className="font-bold text-sm tracking-wide">Science Hub - Jaffna</h1>
            <p className="text-[10px] text-emerald-400 font-mono">{t.teacherMasterPanel}</p>
          </div>
        </div>

        {/* Center Main Nav: Classes Hub | Student Management | Zoom Account */}
        <div className="flex items-center bg-[#070b14] p-1 rounded-2xl border border-slate-800 overflow-x-auto">
          <button
            onClick={() => { courseDetailsLoadRequestRef.current += 1; setMainView('classes'); setSelectedCourse(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              mainView === 'classes' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> {t.classesHub}
          </button>

          <button
            onClick={handleOpenTopStudentManagement}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              mainView === 'student_management' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> {t.studentManagementNav}
          </button>

          <button
            onClick={() => setMainView('zoom_config')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
              mainView === 'zoom_config' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> {t.zoomAccount}
            {isZoomConfigured ? (
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
            ) : (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping inline-block"></span>
            )}
          </button>
        </div>

        {/* Right Controls: Language Switcher + Student View + Logout */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-[#070b14] border border-slate-700 hover:border-emerald-500/50 rounded-xl px-3 py-2 transition">
            <Globe className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <select
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value as Lang)}
              aria-label="Select Language"
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              <option value="en" className="bg-[#0c1322] text-white">English</option>
              <option value="ta" className="bg-[#0c1322] text-white">தமிழ்</option>
            </select>
          </div>

          <Link href="/" target="_blank" className="hidden lg:flex px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-slate-300 transition items-center gap-2">
            <span>{t.studentView}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleTeacherLogout}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-red-600 hover:text-white text-slate-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t.logout}</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">

        {/* TOP STUDENT MANAGEMENT VIEW (LMS REGISTRATION & PHYSICAL CLASS REGISTRATION) */}
        {mainView === 'student_management' && (
          <div className="space-y-6">
            {/* Sub-Tabs: Learning Management System | Physical Class */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0c1322] p-4 rounded-3xl border border-slate-800/80 shadow-xl">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStudentMgmtSubTab('lms')}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    studentMgmtSubTab === 'lms'
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                      : 'bg-[#070b14] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{t.subTabLms}</span>
                </button>

                <button
                  onClick={async () => {
                    setStudentMgmtSubTab('physical');
                    const targetId = selectedPhysicalCourseId || courses[0]?.id || '';
                    if (targetId) {
                      setSelectedPhysicalCourseId(targetId);
                      await loadPhysicalClassStudents(targetId);
                    }
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    studentMgmtSubTab === 'physical'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                      : 'bg-[#070b14] text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>{t.subTabPhysical}</span>
                </button>
              </div>

              {studentMgmtSubTab === 'physical' && courses.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-400">{t.selectPhysicalClassLabel}</span>
                  <select
                    value={selectedPhysicalCourseId}
                    onChange={async (e) => {
                      const newId = e.target.value;
                      setSelectedPhysicalCourseId(newId);
                      setEnrollClassSelections({ [newId]: 'full' });
                      await loadPhysicalClassStudents(newId);
                    }}
                    className="bg-[#070b14] border border-emerald-500/40 rounded-xl px-3.5 py-2 text-xs font-bold text-white focus:outline-none cursor-pointer"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.grade})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* SUB-TAB 1: LEARNING MANAGEMENT SYSTEM (CENTRAL REGISTRATION + MASTER LIST) */}
            {studentMgmtSubTab === 'lms' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Central Student Registration Form */}
                <form onSubmit={(e) => handleAddStudent(e)} className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl h-fit">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-purple-400" /> {t.enrollNewStudent}
                  </h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {t.enrollDesc}
                  </p>

                  <div>
                    <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.fullName}</label>
                    <input
                      type="text" placeholder={t.fullNamePlaceholder} value={studentName} onChange={(e) => setStudentName(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.whatsappNumber}</label>
                    <input
                      type="text" placeholder="0771234567" value={studentPhone} onChange={(e) => setStudentPhone(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] text-slate-400 font-semibold mb-1 block">{t.indexOptional}</label>
                      <input
                        type="text" placeholder="Auto" value={studentIndex} onChange={(e) => setStudentIndex(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 font-semibold mb-1 block">{t.customPassOptional}</label>
                      <input
                        type="text" placeholder="6-digit PIN" value={studentCustomPass} onChange={(e) => setStudentCustomPass(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700/60 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {/* Select Classes & Fee Card Type */}
                  <div className="space-y-2 pt-1">
                    <label className="text-[11px] text-purple-300 font-bold block">
                      {t.selectClassesToEnroll} ({Object.keys(enrollClassSelections).length})
                    </label>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1 bg-[#070b14] p-2.5 rounded-2xl border border-slate-800">
                      {courses.map((c) => {
                        const isChecked = Boolean(enrollClassSelections[c.id]);
                        const pType = enrollClassSelections[c.id] || 'full';

                        return (
                          <div
                            key={c.id}
                            className={`p-2 rounded-xl border transition flex items-center justify-between gap-2 ${
                              isChecked
                                ? 'bg-[#131c31] border-purple-500/40'
                                : 'bg-[#0c1322]/60 border-slate-800/80'
                            }`}
                          >
                            <label className="flex items-center gap-2 cursor-pointer min-w-0 flex-1">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleEnrollClass(c.id)}
                                className="w-3.5 h-3.5 accent-purple-500 cursor-pointer flex-shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-[11px] font-bold text-white truncate">{c.title}</p>
                                <span className="text-[9px] text-slate-400 font-mono">Rs. {c.monthly_fee}</span>
                              </div>
                            </label>

                            {isChecked && (
                              <select
                                value={pType}
                                onChange={(e) => handleChangeEnrollClassPaymentType(c.id, e.target.value as PaymentType)}
                                className="bg-[#070b14] border border-slate-700 rounded-lg px-2 py-1 text-[10px] font-bold text-emerald-300 focus:outline-none cursor-pointer flex-shrink-0"
                              >
                                <option value="full">{t.payFullLabel}</option>
                                <option value="half">{t.payHalfLabel}</option>
                                <option value="free">{t.payFreeLabel}</option>
                              </select>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isEnrollingStudent}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-purple-600/30 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isEnrollingStudent && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{t.enrollGenerateBtn}</span>
                  </button>
                </form>

                {/* All Registered LMS Students List */}
                <div className="lg:col-span-2 bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-400" /> {t.allRegisteredStudentsTitle} ({filteredGlobalStudents.length})
                      </h3>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder={t.searchStudentsPlaceholder}
                        value={globalStudentSearch}
                        onChange={(e) => setGlobalStudentSearch(e.target.value)}
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  {filteredGlobalStudents.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">{t.noStudentsYet}</p>
                  ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                      {filteredGlobalStudents.map((st) => {
                        const devInfo = parseStudentDeviceDisplay(st.device_id);

                        return (
                          <div key={st.id} className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-bold text-sm text-white">{st.full_name}</h4>
                                {devInfo.isLinked ? (
                                  <span
                                    title={`Device ID: ${st.device_id}`}
                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1"
                                  >
                                    <Smartphone className="w-3 h-3 text-cyan-400" />
                                    <span>{devInfo.label}</span>
                                    {devInfo.shortId && (
                                      <span className="font-mono text-[9px] text-cyan-200/80">(#{devInfo.shortId})</span>
                                    )}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700 flex items-center gap-1">
                                    <Smartphone className="w-3 h-3 text-slate-500" />
                                    <span>{t.deviceNotLinked}</span>
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                                <span className="bg-[#070b14] px-2.5 py-1 rounded-lg border border-slate-700 text-purple-400">
                                  {t.userLabel}: <strong>{st.index_number}</strong>
                                </span>
                                <span className="bg-[#070b14] px-2.5 py-1 rounded-lg border border-slate-700 text-emerald-400 flex items-center gap-1">
                                  <Key className="w-3 h-3" /> {t.passShortLabel}: <strong>{st.password || st.whatsapp_number || '123456'}</strong>
                                </span>
                                <span className="text-slate-400 text-[11px]">
                                  📱 {st.whatsapp_number}
                                </span>
                              </div>

                              {st.enrollmentsList && st.enrollmentsList.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  {st.enrollmentsList.map((enr: any) => (
                                    <span
                                      key={enr.id || enr.course_id}
                                      className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30"
                                    >
                                      {enr.course_title} ({String(enr.payment_type || 'full').toUpperCase()})
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                              {st.enrollmentsList?.[0]?.course_id && (
                                <button
                                  onClick={() => handleOpenAccessModal(st, st.enrollmentsList[0].course_id)}
                                  className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>{t.btnAccess}</span>
                                </button>
                              )}

                              <button
                                onClick={() => handleOpenAssignClassesModal(st)}
                                className="px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <FolderPlus className="w-3.5 h-3.5" />
                                <span>{t.btnAddClass}</span>
                              </button>

                              <button
                                onClick={() => handleOpenStudentReport(st)}
                                className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-blue-600/30"
                              >
                                <BarChart3 className="w-3.5 h-3.5" />
                                <span>{t.btnReport}</span>
                              </button>

                              <button
                                onClick={() => handleCopyStudentLogin(st)}
                                className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span>{t.btnLogin}</span>
                              </button>

                              <button
                                onClick={() => handleUnlockDevice(st.id)}
                                className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500 hover:text-slate-900 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                <span>{t.btnUnlock}</span>
                              </button>

                              <button
                                onClick={() => handleOpenEditStudent(st)}
                                title="Edit Student"
                                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white border border-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>

                              <button
                                onClick={() => handleDeleteStudent(st)}
                                title="Delete Student"
                                className="px-3 py-2 rounded-xl bg-red-600/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUB-TAB 2: PHYSICAL CLASS REGISTRATION, STUDENT LIST & MANUAL REPORTS (FULL WIDTH) */}
            {studentMgmtSubTab === 'physical' && activePhysicalCourseObj && (
              <div className="w-full">
                <PhysicalClassTab
                  key={activePhysicalCourseObj.id}
                  course={activePhysicalCourseObj}
                  students={physicalCourseStudents}
                  lang={lang}
                  onRefreshCourse={() => loadPhysicalClassStudents(activePhysicalCourseObj.id)}
                />
              </div>
            )}
          </div>
        )}

        {/* ZOOM CONFIG VIEW */}
        {mainView === 'zoom_config' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-[#0c1322] border border-slate-800/80 p-8 rounded-3xl shadow-xl space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-400 flex items-center justify-center flex-shrink-0">
                  <KeyRound className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">{t.zoomCredsTitle}</h2>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">
                    {t.zoomCredsDesc}
                  </p>
                </div>
              </div>

              {isZoomConfigured && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{t.zoomConnected}</span>
                </div>
              )}

              <form onSubmit={handleSaveZoomSettings} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t.zoomAccountId}</label>
                  <input
                    type="text" value={zoomAccountId} onChange={(e) => setZoomAccountId(e.target.value)}
                    placeholder="kH9bXyZ..." className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white" required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t.clientId}</label>
                  <input
                    type="text" value={zoomClientId} onChange={(e) => setZoomClientId(e.target.value)}
                    placeholder="7abcDefGhi..." className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white" required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">{t.clientSecret}</label>
                  <input
                    type="password" value={zoomClientSecret} onChange={(e) => setZoomClientSecret(e.target.value)}
                    placeholder="••••••••••••••••••••••••" className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white" required
                  />
                </div>
                <button
                  type="submit" disabled={isSavingZoom}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  {isSavingZoom ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{t.saveZoomCreds}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ALL CLASSES LIST */}
        {mainView === 'classes' && !selectedCourse && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{t.hubClassesTitle}</h2>
                <p className="text-xs text-slate-400">{t.hubClassesDesc}</p>
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-2xl transition flex items-center gap-2 shadow-lg shadow-purple-600/30 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> {t.createNewClass}
              </button>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> {t.loadingClasses}
              </div>
            ) : courses.length === 0 ? (
              <div className="border border-dashed border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-xs">
                {t.noClassesYet}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((c) => (
                  <div key={c.id} className="bg-[#0c1322] border border-slate-800/80 rounded-3xl p-6 space-y-4 shadow-xl">
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
                        {c.grade} • {c.class_type}
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-400">Rs. {c.monthly_fee}/-</span>
                    </div>
                    <h3 className="text-base font-bold text-white line-clamp-1">{c.title}</h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openCourseManager(c)}
                        className="flex-1 py-2.5 bg-slate-800/80 hover:bg-purple-600 hover:text-white text-slate-300 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" /> {t.manageClassHub}
                      </button>
                      <button
                        onClick={() => handleOpenEditCourse(c)}
                        title={t.editClassTitle}
                        className="p-2.5 bg-slate-800/80 hover:bg-blue-600/20 text-slate-400 hover:text-blue-400 rounded-xl transition cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(c.id, c.title)}
                        title={t.deleteClassTitle}
                        className="p-2.5 bg-slate-800/80 hover:bg-red-600/20 text-slate-400 hover:text-red-400 rounded-xl transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SINGLE CLASS HUB */}
        {mainView === 'classes' && selectedCourse && (
          <div className="space-y-6">
            <div className="bg-[#0c1322] p-6 rounded-3xl border border-slate-800/80 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <button onClick={() => setSelectedCourse(null)} className="text-xs text-purple-400 hover:underline mb-1 flex items-center gap-1 cursor-pointer">
                  {t.backToAllClasses}
                </button>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-black text-white">{selectedCourse.title}</h2>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20">
                    Rs. {selectedCourse.monthly_fee}/-
                  </span>
                </div>
                <span className="text-xs text-slate-400">{selectedCourse.grade} • {selectedCourse.class_type}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenEditCourse(selectedCourse)}
                  className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/30 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t.editClassBtn}</span>
                </button>

                {activeMeetings.length > 0 && (
                  <span className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                    <Radio className="w-3.5 h-3.5 animate-pulse" /> {t.liveMeetingActive} ({activeMeetings.length})
                  </span>
                )}
              </div>
            </div>

            {/* CLASS TABS */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('zoom')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'zoom' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Video className="w-4 h-4" /> {t.tabZoom} ({activeMeetings.length})
              </button>

              <button
                onClick={() => setActiveTab('physical')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'physical' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <QrCode className="w-4 h-4" /> {t.tabPhysical}
              </button>

              <button
                onClick={() => setActiveTab('students')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'students' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" /> {t.tabStudents} ({students.length})
              </button>

              <button
                onClick={() => setActiveTab('recordings')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'recordings' ? 'bg-red-600 text-white shadow-lg shadow-red-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <PlaySquare className="w-4 h-4" /> {t.tabRecordings} ({recordings.length})
              </button>

              <button
                onClick={() => setActiveTab('content')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'content' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4" /> {t.tabContent} ({materials.length})
              </button>

              <button
                onClick={() => setActiveTab('quizzes')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'quizzes' ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <HelpCircle className="w-4 h-4" /> {t.tabQuizzes} ({quizzes.length})
              </button>

              <button
                onClick={() => setActiveTab('pdf_exams')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'pdf_exams' ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" /> {t.tabPdfExams}
              </button>

              {/* NEW: SECURE STRUCTURED & ESSAY PAPERS TAB */}
              <button
                type="button"
                onClick={() => setActiveTab('essay_papers')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'essay_papers'
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" /> {t.tabEssayPapers}
              </button>
            </div>

            {/* TAB 1: ZOOM (MULTIPLE SCHEDULES + DELETE OPTION) */}
            {activeTab === 'zoom' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form onSubmit={handleCreateZoomMeeting} className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl h-fit">
                  <div className="flex items-center gap-2">
                    <Video className="w-5 h-5 text-blue-400" />
                    <h3 className="font-bold text-sm text-white">{t.createZoomMeetingTitle}</h3>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.classTopic}</label>
                      <input
                        type="text" value={meetingTopic} onChange={(e) => setMeetingTopic(e.target.value)}
                        placeholder={t.classTopicPlaceholder} className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.classDateLabel}</label>
                        <input
                          type="date"
                          value={meetingDate}
                          onChange={(e) => setMeetingDate(e.target.value)}
                          className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.startTimeLabel}</label>
                        <input
                          type="time"
                          value={meetingTime}
                          onChange={(e) => setMeetingTime(e.target.value)}
                          className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.totalDurationMins}</label>
                        <input
                          type="number" min="10" value={meetingDuration} onChange={(e) => setMeetingDuration(e.target.value)}
                          placeholder="120" className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-emerald-400 font-semibold mb-1 block">{t.minAttendanceStay}</label>
                        <input
                          type="number" min="1" value={minAttendanceMins} onChange={(e) => setMinAttendanceMins(e.target.value)}
                          placeholder="30" className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-4 py-2.5 text-xs text-white" required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.classNoteLabel}</label>
                      <input
                        type="text"
                        value={meetingDescription}
                        onChange={(e) => setMeetingDescription(e.target.value)}
                        placeholder={t.classNotePlaceholder}
                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                      />
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {t.zoomSecurityNote(minAttendanceMins)}
                    </p>
                  </div>

                  <button
                    type="submit" disabled={isCreatingMeeting}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/30 disabled:opacity-50"
                  >
                    {isCreatingMeeting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
                    <span>{isCreatingMeeting ? t.creatingMeeting : t.generateZoomMeeting}</span>
                  </button>
                </form>

                {/* ALL SCHEDULED MEETINGS LIST */}
                <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-white flex items-center gap-2">
                      <Radio className="w-4 h-4 text-emerald-400" /> {t.activeZoomDetails} ({activeMeetings.length})
                    </h3>
                  </div>

                  {activeMeetings.length > 0 ? (
                    <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1">
                      {activeMeetings.map((mtg) => {
                        const isThisSyncing = syncingMeetingId === mtg.meeting_id;
                        const isThisDeleting = deletingMeetingRowId === mtg.id;

                        return (
                          <div key={mtg.id} className="p-4 rounded-2xl bg-[#131c31] border border-slate-700/60 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">{t.topicLabel}</span>
                                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                    {t.minStayBadge}: {mtg.min_attendance_minutes || 30}m
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400 bg-[#070b14] px-2 py-0.5 rounded border border-slate-800">
                                    {mtg.duration_minutes} mins
                                  </span>
                                </div>
                                <h4 className="text-sm font-bold text-white">{mtg.topic}</h4>
                              </div>

                              <button
                                type="button"
                                disabled={isThisDeleting}
                                onClick={() => handleDeleteZoomSchedule(mtg)}
                                title={t.deleteScheduleTitle}
                                className="p-2 rounded-xl bg-slate-800/90 hover:bg-red-600 text-slate-400 hover:text-white transition cursor-pointer disabled:opacity-50 flex-shrink-0"
                              >
                                {isThisDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                              </button>
                            </div>

                            {mtg.scheduled_start && (
                              <p className="text-xs font-semibold text-amber-300">
                                📅{' '}
                                {new Date(mtg.scheduled_start).toLocaleDateString('en-GB', {
                                  timeZone: 'Asia/Colombo',
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}{' '}
                                • ⏰{' '}
                                {new Date(mtg.scheduled_start).toLocaleTimeString('en-US', {
                                  timeZone: 'Asia/Colombo',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: true
                                })}{' '}
                                (SL Time)
                              </p>
                            )}

                            {mtg.description && (
                              <p className="text-[11px] text-slate-300 bg-[#070b14]/80 px-3 py-2 rounded-xl border border-slate-800">
                                📝 {mtg.description}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-4 font-mono text-xs text-slate-300">
                              <span>ID: <strong className="text-white">{mtg.meeting_id || 'N/A'}</strong></span>
                              <span>{t.passLabel}: <strong className="text-emerald-400">{mtg.password || 'None'}</strong></span>
                            </div>

                            <div className="pt-1 space-y-2">
                              <a
                                href={mtg.start_url} target="_blank" rel="noreferrer"
                                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> {t.startClassAsHost}
                              </a>

                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleCopyWhatsAppText(mtg)}
                                  className="py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/40 text-emerald-400 hover:text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                  <Share2 className="w-3.5 h-3.5" /> {t.copyProtectedNotice}
                                </button>
                                <button
                                  type="button"
                                  disabled={isThisSyncing}
                                  onClick={() => handleSyncZoomAttendance(mtg)}
                                  className="py-2 rounded-xl bg-slate-800 hover:bg-blue-600/20 border border-slate-700 hover:border-blue-500/40 text-slate-300 hover:text-blue-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                                >
                                  <RefreshCw className={`w-3.5 h-3.5 ${isThisSyncing ? 'animate-spin' : ''}`} />
                                  <span>{isThisSyncing ? t.syncingZoomLogs : t.syncZoomLogs}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-12 text-center text-slate-500 text-xs">
                      <p>{t.noZoomMeetingYet}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: PHYSICAL CLASS (QR ATTENDANCE & CARD MARKING FOR THIS CLASS) */}
            {activeTab === 'physical' && (
              <PhysicalClassTab
                key={selectedCourse.id}
                course={selectedCourse}
                students={students}
                lang={lang}
                onRefreshCourse={() => loadCourseDetails(selectedCourse.id)}
              />
            )}

            {/* TAB 2: ENROLLED STUDENTS & PARENT REPORTS + BANK SLIPS FOR THIS CLASS */}
            {activeTab === 'students' && (
              <div className="space-y-6">
                {/* Enrolled Students & Parent Reports */}
                <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold text-sm text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-400" /> {t.enrolledStudentsTitle}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder={t.searchStudentsPlaceholder}
                          value={classStudentSearch}
                          onChange={(e) => setClassStudentSearch(e.target.value)}
                          className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <span className="text-xs text-slate-400">
                        {filteredClassStudents.length} / {students.length} {t.totalLabel} {currentMonth ? `• ${formatMonthLabel(currentMonth, lang)}` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenTopStudentManagement}
                        className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> {t.enrollNewStudent}
                      </button>
                    </div>
                  </div>

                  {filteredClassStudents.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">{t.noStudentsYet}</p>
                  ) : (
                    <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                      {filteredClassStudents.map((st) => {
                        const hasExt = Boolean(todayStr && st.access_until && todayStr <= st.access_until);
                        const inGrace = Boolean(todayStr) && dayOfMonth <= 5;
                        const isAdvanceWindow = Boolean(todayStr) && dayOfMonth >= 25;
                        const isHalfCard = st.payment_type === 'half';
                        const devInfo = parseStudentDeviceDisplay(st.device_id);

                        return (
                          <div key={st.id} className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-bold text-sm text-white">{st.full_name}</h4>

                                {devInfo.isLinked ? (
                                  <span
                                    title={`Device ID: ${st.device_id}`}
                                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1"
                                  >
                                    <Smartphone className="w-3 h-3 text-cyan-400" />
                                    <span>{devInfo.label}</span>
                                    {devInfo.shortId && (
                                      <span className="font-mono text-[9px] text-cyan-200/80">(#{devInfo.shortId})</span>
                                    )}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700 flex items-center gap-1">
                                    <Smartphone className="w-3 h-3 text-slate-500" />
                                    <span>{t.deviceNotLinked}</span>
                                  </span>
                                )}

                                {isHalfCard && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                    {t.halfCardBadge}
                                  </span>
                                )}

                                {st.is_free_card ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                    {t.freeCardBadge}
                                  </span>
                                ) : st.is_current_month_paid ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                    {t.paidBadge} ({currentMonth}) {isAdvanceWindow ? `• ${t.nextMonthOpen}` : ''}
                                  </span>
                                ) : hasExt ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                                    {t.extendedUntil} {st.access_until}
                                  </span>
                                ) : inGrace ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                    {t.gracePeriodBadge}
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30">
                                    {t.paymentDueLocked}
                                  </span>
                                )}
                              </div>
                              
                              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                                <span className="bg-[#070b14] px-2.5 py-1 rounded-lg border border-slate-700 text-purple-400">
                                  {t.userLabel}: <strong>{st.index_number}</strong>
                                </span>
                                <span className="bg-[#070b14] px-2.5 py-1 rounded-lg border border-slate-700 text-emerald-400 flex items-center gap-1">
                                  <Key className="w-3 h-3" /> {t.passShortLabel}: <strong>{st.password || st.whatsapp_number || '123456'}</strong>
                                </span>
                                <span className="text-slate-400 text-[11px]">
                                  📱 {st.whatsapp_number}
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                onClick={() => handleOpenAccessModal(st)}
                                className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                <span>{t.btnAccess}</span>
                              </button>

                              <button
                                onClick={() => handleOpenAssignClassesModal(st)}
                                className="px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <FolderPlus className="w-3.5 h-3.5" />
                                <span>{t.btnAddClass}</span>
                              </button>

                              <button
                                onClick={() => handleOpenStudentReport(st)}
                                className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-blue-600/30"
                              >
                                <BarChart3 className="w-3.5 h-3.5" />
                                <span>{t.btnReport}</span>
                              </button>

                              <button
                                onClick={() => handleCopyStudentLogin(st)}
                                className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                <span>{t.btnLogin}</span>
                              </button>

                              <button
                                onClick={() => handleUnlockDevice(st.id)}
                                className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500 hover:text-slate-900 border border-amber-500/30 text-amber-400 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                <span>{t.btnUnlock}</span>
                              </button>

                              <button
                                onClick={() => handleOpenEditStudent(st)}
                                title="Edit Student"
                                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white border border-slate-700 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>

                              <button
                                onClick={() => handleDeleteStudent(st)}
                                title="Delete Student"
                                className="px-3 py-2 rounded-xl bg-red-600/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bank Slips & Payment Approvals Section */}
                <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-white flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-400" /> {t.slipsSectionTitle}
                      </h3>
                      <p className="text-xs text-slate-400">{t.slipsSectionDesc}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-400">{slips.length} {t.slipsRecorded}</span>
                  </div>

                  {/* Status Filter Tabs: Pending | Approved | Rejected | All */}
                  <div className="flex flex-wrap items-center gap-2 bg-[#070b14] p-1.5 rounded-2xl border border-slate-800 w-fit">
                    <button
                      type="button"
                      onClick={() => setSlipFilterTab('Pending')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        slipFilterTab === 'Pending'
                          ? 'bg-amber-500 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{t.statusPending}</span>
                      <span className="text-[10px] font-mono opacity-80">({pendingSlipsCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSlipFilterTab('Approved')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        slipFilterTab === 'Approved'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{t.statusApproved}</span>
                      <span className="text-[10px] font-mono opacity-80">({approvedSlipsCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSlipFilterTab('Rejected')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        slipFilterTab === 'Rejected'
                          ? 'bg-red-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{t.statusRejected}</span>
                      <span className="text-[10px] font-mono opacity-80">({rejectedSlipsCount})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSlipFilterTab('All')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        slipFilterTab === 'All'
                          ? 'bg-purple-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{t.statusAll}</span>
                      <span className="text-[10px] font-mono opacity-80">({slips.length})</span>
                    </button>
                  </div>

                  {filteredSlips.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">{t.noSlipsYet}</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredSlips.map((slp) => {
                        const isManualEntry = slp.slip_url === 'MANUAL_TEACHER_APPROVAL';
                        const matchedStudent = students.find((s) => s.id === slp.student_id);
                        const isHalf = matchedStudent?.payment_type === 'half';
                        const statusLabel =
                          slp.status === 'Approved'
                            ? t.statusApproved
                            : slp.status === 'Rejected'
                            ? t.statusRejected
                            : t.statusPending;

                        return (
                          <div key={slp.id} className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="font-bold text-xs text-white">{slp.students?.full_name}</h4>
                                  {isHalf && (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                      50% Half
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] text-slate-400 font-mono">ID: {slp.students?.index_number}</span>
                                  {slp.billing_month && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                                      {formatMonthLabel(slp.billing_month, lang)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex-shrink-0 ${
                                slp.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                                slp.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              }`}>
                                {statusLabel}
                              </span>
                            </div>

                            <div className="pt-1">
                              {isManualEntry ? (
                                <div className="text-xs text-emerald-300 flex items-center gap-1.5 p-2 rounded-xl bg-slate-900 border border-slate-800">
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                  <span className="truncate">{t.manualTeacherApproval}</span>
                                </div>
                              ) : (
                                <a
                                  href={slp.slip_url} target="_blank" rel="noreferrer"
                                  className="text-xs text-blue-400 hover:underline flex items-center gap-1.5 p-2 rounded-xl bg-slate-900 border border-slate-800"
                                >
                                  <FileText className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate">{t.viewUploadedSlip}</span>
                                </a>
                              )}
                            </div>

                            {slp.status !== 'Approved' && (
                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  onClick={() => handleUpdateSlipStatus(slp.id, 'Approved')}
                                  className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                                >
                                  {t.approveBtn}
                                </button>
                                <button
                                  onClick={() => handleUpdateSlipStatus(slp.id, 'Rejected')}
                                  className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold text-xs rounded-xl transition cursor-pointer"
                                >
                                  {t.rejectBtn}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: LESSON RECORDINGS */}
            {activeTab === 'recordings' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleAddRecording} className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl h-fit">
                  <div className="flex items-center gap-2">
                    <PlaySquare className="w-5 h-5 text-red-400" />
                    <h3 className="font-bold text-sm text-white">{t.addRecordingTitle}</h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    {t.addRecordingDesc}
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.lessonTitle}</label>
                      <input
                        type="text" placeholder={t.lessonTitlePlaceholder} value={recordingTitle}
                        onChange={(e) => setRecordingTitle(e.target.value)} className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.youtubeIdLabel}</label>
                      <input
                        type="text" placeholder="e.g. https://youtu.be/dQw4w9WgXcQ" value={recordingId}
                        onChange={(e) => setRecordingId(e.target.value)} className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-red-600/30">
                    {t.addRecordingBtn}
                  </button>
                </form>

                <div className="lg:col-span-2 bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <PlaySquare className="w-4 h-4 text-red-400" /> {t.uploadedRecordings} ({recordings.length})
                  </h3>

                  {recordings.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">{t.noRecordingsYet}</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recordings.map((rec) => (
                        <div key={rec.id} className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl space-y-3">
                          <h4 className="font-bold text-xs text-white line-clamp-1">{rec.title}</h4>
                          <div className="text-[11px] text-slate-400 font-mono">ID: {rec.youtube_video_id}</div>
                          <div className="flex items-center justify-between pt-1">
                            <a
                              href={`https://youtube.com/watch?v=${rec.youtube_video_id}`} target="_blank" rel="noreferrer"
                              className="text-xs text-red-400 hover:underline flex items-center gap-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> {t.watchOnYoutube}
                            </a>
                            <button
                              onClick={() => handleDeleteRecording(rec.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: TUTES */}
            {activeTab === 'content' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <form onSubmit={handleAddMaterial} className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl h-fit">
                  <h3 className="font-bold text-sm text-white">{t.uploadNewTute}</h3>
                  <div>
                    <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.tuteTitle}</label>
                    <input
                      type="text" placeholder={t.tuteTitlePlaceholder} value={materialTitle} onChange={(e) => setMaterialTitle(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white" required
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.selectPdfFile}</label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,image/*"
                      onChange={(e) => setMaterialFile(e.target.files?.[0] || null)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-600/20 file:text-emerald-400 hover:file:bg-emerald-600/30 cursor-pointer"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isUploadingMaterial || !materialFile}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isUploadingMaterial ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{isUploadingMaterial ? t.uploadingTute : t.uploadPdfMaterial}</span>
                  </button>
                </form>

                <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-3 shadow-xl">
                  <h3 className="font-bold text-sm text-white">{t.activeTutes} ({materials.length})</h3>
                  {materials.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">{t.noTutesYet}</p>
                  ) : (
                    materials.map(m => (
                      <div key={m.id} className="p-3 bg-[#131c31] border border-slate-700/50 rounded-xl flex items-center justify-between gap-3">
                        <span className="text-xs text-white font-medium truncate">{m.title}</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <a href={m.file_url} target="_blank" rel="noreferrer" className="text-xs text-emerald-400 hover:underline">{t.downloadArrow}</a>
                          <button
                            onClick={() => handleDeleteMaterial(m.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: EXAMS & QUIZZES (ONLINE BUILDER + MANUAL/PHYSICAL PAPER MARKS FOR LMS STUDENTS) */}
            {activeTab === 'quizzes' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  {/* Mode Switcher: Online Exam/Quiz vs Manual/Physical Exam Marks */}
                  <div className="flex items-center gap-2 bg-[#0c1322] p-1.5 rounded-2xl border border-slate-800 w-fit">
                    <button
                      type="button"
                      onClick={() => setExamBuilderMode('online')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                        examBuilderMode === 'online'
                          ? 'bg-amber-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{t.modeOnlineBuilder}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleCancelEditingQuiz();
                        setExamBuilderMode('manual');
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                        examBuilderMode === 'manual'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{t.modeManualMarks}</span>
                    </button>
                  </div>

                  {examBuilderMode === 'online' ? (
                    <form onSubmit={handleCreateQuiz} className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-5 shadow-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <HelpCircle className="w-5 h-5 text-amber-400" />
                          <h3 className="font-bold text-sm text-white">
                            {editingExistingQuiz ? `${t.addMoreQuestionsTo} ${editingExistingQuiz.title}` : t.createExamOrQuiz}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                            {quizQuestionsList.length} {t.questionsQueued}
                          </span>
                          {editingExistingQuiz && (
                            <button
                              type="button"
                              onClick={handleCancelEditingQuiz}
                              className="text-[11px] font-bold text-slate-400 hover:text-white bg-slate-800 px-2.5 py-1 rounded-lg cursor-pointer"
                            >
                              {t.cancelAdd}
                            </button>
                          )}
                        </div>
                      </div>

                      {!editingExistingQuiz && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] text-slate-300 font-semibold mb-1.5 block">{t.assessmentMode}</label>
                              <div className="grid grid-cols-2 gap-1.5 bg-[#070b14] p-1 rounded-xl border border-slate-800">
                                <button
                                  type="button"
                                  onClick={() => setAssessmentType('Online Exam')}
                                  className={`py-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                    assessmentType === 'Online Exam' ? 'bg-red-600 text-white shadow' : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {t.strictOnlineExam}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAssessmentType('Quiz')}
                                  className={`py-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                    assessmentType === 'Quiz' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {t.practiceQuiz}
                                </button>
                              </div>
                            </div>

                            <div>
                              <label className="text-[11px] text-slate-300 font-semibold mb-1.5 block">{t.timerRule}</label>
                              <div className="grid grid-cols-2 gap-1.5 bg-[#070b14] p-1 rounded-xl border border-slate-800">
                                <button
                                  type="button"
                                  onClick={() => setTimerMode('whole_exam')}
                                  className={`py-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                    timerMode === 'whole_exam' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {t.wholeExamTime}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setTimerMode('per_question')}
                                  className={`py-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                    timerMode === 'per_question' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                                  }`}
                                >
                                  {t.perQuestionTime}
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                              <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.examQuizTitle}</label>
                              <input
                                type="text"
                                placeholder={t.examTitlePlaceholder}
                                value={quizTitle}
                                onChange={(e) => setQuizTitle(e.target.value)}
                                className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                                required
                              />
                            </div>

                            {timerMode === 'whole_exam' ? (
                              <div>
                                <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.totalTimeMins}</label>
                                <input
                                  type="number"
                                  min="1"
                                  placeholder="30"
                                  value={quizDuration}
                                  onChange={(e) => setQuizDuration(e.target.value)}
                                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                                  required
                                />
                              </div>
                            ) : (
                              <div>
                                <label className="text-[11px] text-blue-400 font-semibold mb-1 block">{t.secondsPerQuestion}</label>
                                <input
                                  type="number"
                                  min="10"
                                  placeholder="60"
                                  value={perQuestionSeconds}
                                  onChange={(e) => setPerQuestionSeconds(e.target.value)}
                                  className="w-full bg-[#070b14] border border-blue-500/40 rounded-xl px-4 py-2.5 text-xs text-white"
                                  required
                                />
                              </div>
                            )}
                          </div>

                          {assessmentType === 'Online Exam' && (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-[11px] text-red-300 flex items-center gap-2">
                              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
                              <span>{t.antiCheatNote}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-200">{t.questionNum} #{quizQuestionsList.length + 1}</span>
                            <div className="flex items-center bg-[#0c1322] p-0.5 rounded-lg border border-slate-700">
                              <button
                                type="button"
                                onClick={() => setQuestionType('mcq')}
                                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${
                                  questionType === 'mcq' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                {t.mcq4Options}
                              </button>
                              <button
                                type="button"
                                onClick={() => setQuestionType('free_answer')}
                                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${
                                  questionType === 'free_answer' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                                }`}
                              >
                                {t.freeAnswer}
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-400">{t.marksLabel}</span>
                            <input
                              type="number"
                              min="1"
                              value={qMarks}
                              onChange={(e) => setQMarks(e.target.value)}
                              className="w-16 bg-[#0c1322] border border-slate-700 rounded-lg px-2 py-1 text-xs text-white text-center"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder={t.enterQuestionText}
                          value={qText}
                          onChange={(e) => setQText(e.target.value)}
                          className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                        />

                        {questionType === 'mcq' ? (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                placeholder={`${t.optionLabel} 1`}
                                value={opt0}
                                onChange={(e) => setOpt0(e.target.value)}
                                className="bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                              />
                              <input
                                type="text"
                                placeholder={`${t.optionLabel} 2`}
                                value={opt1}
                                onChange={(e) => setOpt1(e.target.value)}
                                className="bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                              />
                              <input
                                type="text"
                                placeholder={`${t.optionLabel} 3`}
                                value={opt2}
                                onChange={(e) => setOpt2(e.target.value)}
                                className="bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                              />
                              <input
                                type="text"
                                placeholder={`${t.optionLabel} 4`}
                                value={opt3}
                                onChange={(e) => setOpt3(e.target.value)}
                                className="bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                              />
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                              <div className="flex items-center gap-2">
                                <label className="text-[11px] font-semibold text-emerald-400">{t.correctAnswer}</label>
                                <select
                                  value={correctOpt}
                                  onChange={(e) => setCorrectOpt(e.target.value)}
                                  className="bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                                >
                                  <option value="0">{t.optionLabel} 1</option>
                                  <option value="1">{t.optionLabel} 2</option>
                                  <option value="2">{t.optionLabel} 3</option>
                                  <option value="3">{t.optionLabel} 4</option>
                                </select>
                              </div>

                              <button
                                type="button"
                                onClick={handleAddQuestionToList}
                                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-purple-600 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" /> {t.addQuestionToQueue}
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="space-y-3">
                            <input
                              type="text"
                              placeholder={t.expectedAnswerPlaceholder}
                              value={sampleAnswer}
                              onChange={(e) => setSampleAnswer(e.target.value)}
                              className="w-full bg-[#0c1322] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                            />
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={handleAddQuestionToList}
                                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" /> {t.addFreeAnswerQuestion}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {quizQuestionsList.length > 0 && (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          <span className="text-[11px] font-bold text-slate-400 block">{t.questionsQueueLabel} ({quizQuestionsList.length}):</span>
                          {quizQuestionsList.map((item, idx) => (
                            <div key={idx} className="p-3 rounded-xl bg-[#131c31] border border-slate-700/60 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">
                                  {idx + 1}. {item.question_text}
                                </p>
                                <span className="text-[10px] text-emerald-400 font-mono">
                                  {item.question_type === 'mcq'
                                    ? `MCQ • ${t.correctAnswer} ${t.optionLabel} ${item.correct_option + 1} (${item.options[item.correct_option]})`
                                    : `${t.freeAnswer}${item.sample_answer ? ` • ${t.expectedAnswerLabel}: ${item.sample_answer}` : ''}`}{' '}
                                  - {item.marks} {t.marksShort}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveDraftQuestion(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 transition cursor-pointer flex-shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isPublishingQuiz}
                        className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-amber-600/30 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isPublishingQuiz ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        <span>
                          {isPublishingQuiz
                            ? t.saving
                            : editingExistingQuiz
                            ? `${t.saveAppendBtn} "${editingExistingQuiz.title}"`
                            : `${t.publishBtn} ${assessmentType === 'Online Exam' ? t.strictOnlineExam : t.practiceQuiz}`}
                        </span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleSaveManualExamMarks} className="bg-[#0c1322] border border-emerald-500/30 p-6 rounded-3xl space-y-5 shadow-xl">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-sm text-white flex items-center gap-2">
                            <Award className="w-5 h-5 text-emerald-400" />
                            <span>{t.manualExamBuilderTitle}</span>
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                            {t.manualExamBuilderDesc}
                          </p>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 flex-shrink-0">
                          {enteredManualMarksCount} / {students.length} {t.manualStudentsEnteredCount}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="text-[11px] text-slate-300 font-semibold mb-1 block">{t.manualPaperTitleLabel}</label>
                          <input
                            type="text"
                            placeholder={t.manualPaperTitlePlaceholder}
                            value={manualExamTitle}
                            onChange={(e) => setManualExamTitle(e.target.value)}
                            className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white"
                            required
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-emerald-400 font-semibold mb-1 block">{t.manualTotalMarksLabel}</label>
                          <input
                            type="number"
                            min="1"
                            value={manualExamTotalMarks}
                            onChange={(e) => setManualExamTotalMarks(e.target.value)}
                            className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-4 py-2.5 text-xs text-white font-mono"
                            required
                          />
                        </div>
                      </div>

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder={t.searchStudentsPlaceholder}
                          value={manualExamSearch}
                          onChange={(e) => setManualExamSearch(e.target.value)}
                          className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      {filteredManualExamStudents.length === 0 ? (
                        <p className="text-xs text-slate-500 py-6 text-center">{t.noStudentsYet}</p>
                      ) : (
                        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                          {filteredManualExamStudents.map((st) => {
                            const hasScore =
                              manualMarksMap[st.id] !== undefined &&
                              String(manualMarksMap[st.id]).trim() !== '';

                            return (
                              <div
                                key={st.id}
                                className={`p-3 rounded-2xl border transition grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center ${
                                  hasScore
                                    ? 'bg-[#131c31] border-emerald-500/40'
                                    : 'bg-[#070b14] border-slate-800'
                                }`}
                              >
                                <div className="sm:col-span-5 min-w-0">
                                  <p className="text-xs font-bold text-white truncate">{st.full_name}</p>
                                  <span className="text-[10px] font-mono text-purple-400">{st.index_number}</span>
                                </div>

                                <div className="sm:col-span-3">
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="number"
                                      min="0"
                                      max={Number(manualExamTotalMarks) || 1000}
                                      step="any"
                                      placeholder={t.manualMarksCol}
                                      value={manualMarksMap[st.id] ?? ''}
                                      onChange={(e) =>
                                        setManualMarksMap((prev) => ({
                                          ...prev,
                                          [st.id]: e.target.value
                                        }))
                                      }
                                      className="w-full bg-[#0c1322] border border-slate-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none"
                                    />
                                    <span className="text-[10px] font-mono text-slate-500 flex-shrink-0">
                                      /{manualExamTotalMarks || 100}
                                    </span>
                                  </div>
                                </div>

                                <div className="sm:col-span-4">
                                  <input
                                    type="text"
                                    placeholder={t.manualRemarkPlaceholder}
                                    value={manualRemarksMap[st.id] ?? ''}
                                    onChange={(e) =>
                                      setManualRemarksMap((prev) => ({
                                        ...prev,
                                        [st.id]: e.target.value
                                      }))
                                    }
                                    className="w-full bg-[#0c1322] border border-slate-700 focus:border-purple-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSavingManualExam || enteredManualMarksCount === 0}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-lg shadow-emerald-600/30 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isSavingManualExam ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        <span>{isSavingManualExam ? t.saving : t.saveManualExamBtn}</span>
                      </button>
                    </form>
                  )}
                </div>

                <div className="bg-[#0c1322] border border-slate-800/80 p-6 rounded-3xl space-y-4 shadow-xl h-fit">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" /> {t.publishedExamsQuizzes} ({quizzes.length})
                  </h3>

                  {quizzes.length === 0 ? (
                    <p className="text-xs text-slate-500 py-8 text-center">{t.noExamsYet}</p>
                  ) : (
                    <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                      {quizzes.map((qz) => {
                        const qCount = qz.quiz_questions?.[0]?.count ?? 0;
                        const isExam = qz.assessment_type === 'Online Exam';
                        const isManualExam = qz.assessment_type === 'Manual Exam';
                        const isPerQ = qz.timer_mode === 'per_question';

                        return (
                          <div key={qz.id} className="p-4 bg-[#131c31] border border-slate-700/60 rounded-2xl space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1">
                                <span
                                  className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                                    isManualExam
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                      : isExam
                                      ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                  }`}
                                >
                                  {isManualExam ? t.manualExamBadge : isExam ? t.strictOnlineExam : t.practiceQuiz}
                                </span>
                                <h4 className="font-bold text-xs text-white line-clamp-2 pt-0.5">{qz.title}</h4>
                              </div>
                              <button
                                onClick={() => handleDeleteQuiz(qz.id)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 transition cursor-pointer flex-shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                              {!isManualExam && (
                                <>
                                  <span className="flex items-center gap-1 bg-[#070b14] px-2 py-0.5 rounded border border-slate-800">
                                    <Clock className="w-3 h-3 text-amber-400" />
                                    {isPerQ ? `${qz.per_question_seconds || 60}s / ${t.perQuestionShort}` : `${qz.duration_minutes} ${t.minsTotal}`}
                                  </span>
                                  <span className="text-purple-400 bg-[#070b14] px-2 py-0.5 rounded border border-slate-800">
                                    {qCount} {t.questionsCount}
                                  </span>
                                </>
                              )}
                              <span className="text-emerald-400 bg-[#070b14] px-2 py-0.5 rounded border border-slate-800">
                                {qz.total_marks || 100} {t.marksShort}
                              </span>
                            </div>

                            {!isManualExam && (
                              <button
                                type="button"
                                onClick={() => handleStartAddingMoreQuestions(qz)}
                                className="w-full py-1.5 rounded-xl bg-slate-800 hover:bg-purple-600 text-slate-300 hover:text-white text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" /> {t.addMoreQuestionsBtn}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: LIVE TIMED PDF EXAMS & ASSIGNMENTS */}
            {activeTab === 'pdf_exams' && (
              <PdfExamsTeacherTab
                course={selectedCourse}
                students={students}
              />
            )}


            {/* NEW: STRUCTURED ESSAY / ASSIGNMENT MANAGEMENT */}
            {activeTab === 'essay_papers' && selectedCourse && (
              <TeacherEssayPapers
                courseId={selectedCourse.id}
                courseTitle={selectedCourse.title || 'Online Class'}
              />
            )}

          </div>
        )}
      </main>

      {/* ================= MODAL: GENERATED STUDENT CREDENTIALS & WHATSAPP REDIRECT ================= */}
      {generatedCredModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="bg-[#0c1322] border border-emerald-500/40 rounded-3xl w-full max-w-lg p-6 md:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>
                    {lang === 'ta'
                      ? 'மாணவர் கணக்கு தயாராக உள்ளது!'
                      : 'Student Login Credentials Ready!'}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {generatedCredModal.studentName} • 📱 {generatedCredModal.whatsappNumber}
                </p>
              </div>
              <button
                onClick={() => setGeneratedCredModal(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-[#070b14] p-3.5 rounded-2xl border border-slate-800 font-mono text-xs">
              <div>
                <span className="text-[10px] text-slate-500 block">USERNAME (INDEX)</span>
                <strong className="text-purple-400 text-sm">{generatedCredModal.indexNumber}</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block">PASSWORD</span>
                <strong className="text-emerald-400 text-sm">{generatedCredModal.password}</strong>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                {lang === 'ta' ? 'WhatsApp செய்தி முன்னோட்டம்:' : 'WhatsApp Welcome Message Preview:'}
              </label>
              <textarea
                readOnly
                rows={7}
                value={generatedCredModal.messageText}
                className="w-full bg-[#070b14] border border-slate-800 rounded-2xl p-3.5 text-[11px] text-slate-300 leading-relaxed focus:outline-none resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(generatedCredModal.messageText);
                  alert(lang === 'ta' ? 'செய்தி நகலெடுக்கப்பட்டது!' : 'Welcome message copied to clipboard!');
                }}
                className="w-full sm:w-auto px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{lang === 'ta' ? 'நகலெடு' : 'Copy Text'}</span>
              </button>

              <a
                href={generatedCredModal.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-600/30 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>
                  {lang === 'ta'
                    ? 'WhatsApp-இல் அனுப்பு (Open Chat)'
                    : 'Send on WhatsApp (Open Chat)'}
                </span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT STUDENT ================= */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleUpdateStudent} className="bg-[#0c1322] border border-slate-700 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-blue-400" />
                  <span>{lang === 'ta' ? 'மாணவர் விவரங்களைத் திருத்து' : 'Edit Student Details'}</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{editingStudent.full_name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">{t.fullName}</label>
                <input
                  type="text"
                  value={editStudentName}
                  onChange={(e) => setEditStudentName(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Index Number</label>
                <input
                  type="text"
                  value={editStudentIndex}
                  onChange={(e) => setEditStudentIndex(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">{t.whatsappNumber}</label>
                <input
                  type="text"
                  value={editStudentPhone}
                  onChange={(e) => setEditStudentPhone(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">{t.password}</label>
                <input
                  type="text"
                  value={editStudentPassword}
                  onChange={(e) => setEditStudentPassword(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={isUpdatingStudent}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isUpdatingStudent ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{t.saveClassChangesBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL: ASSIGN ADDITIONAL CLASSES TO EXISTING STUDENT ================= */}
      {selectedStudentForClasses && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleSaveAssignedClasses} className="bg-[#0c1322] border border-slate-700 rounded-3xl w-full max-w-lg p-6 md:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FolderPlus className="w-5 h-5 text-indigo-400" /> {t.addClassesModalTitle}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedStudentForClasses.full_name} ({selectedStudentForClasses.index_number})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentForClasses(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">{t.addClassesModalDesc}</p>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {courses.map((c) => {
                const alreadyIn = existingEnrolledIds.has(c.id);
                const isChecked = Boolean(extraClassSelections[c.id]);
                const pType = extraClassSelections[c.id] || 'full';

                return (
                  <div
                    key={c.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                      alreadyIn
                        ? 'bg-slate-900/60 border-slate-800 opacity-60'
                        : isChecked
                        ? 'bg-[#131c31] border-indigo-500/50'
                        : 'bg-[#070b14] border-slate-800'
                    }`}
                  >
                    <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={isAssigningClasses}
                        checked={alreadyIn || isChecked}
                        onChange={() =>
                          alreadyIn
                            ? handleRemoveAssignedClass(c.id, c.title)
                            : handleToggleExtraClass(c.id)
                        }
                        className="w-4 h-4 accent-indigo-500"
                        title={alreadyIn ? t.removeClassBtn : undefined}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{c.title}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{c.grade} • Rs. {c.monthly_fee}</p>
                      </div>
                    </label>

                    {alreadyIn ? (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {t.alreadyEnrolledTag}
                        </span>
                        <button
                          type="button"
                          disabled={isAssigningClasses}
                          onClick={() => handleRemoveAssignedClass(c.id, c.title)}
                          className="px-2 py-1 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/20 text-[10px] font-bold flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                        >
                          {isRemovingClassId === c.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                          {t.removeClassBtn}
                        </button>
                      </div>
                    ) : isChecked ? (
                      <select
                        value={pType}
                        onChange={(e) =>
                          setExtraClassSelections((prev) => ({
                            ...prev,
                            [c.id]: e.target.value as PaymentType
                          }))
                        }
                        className="bg-[#070b14] border border-slate-700 rounded-lg px-2 py-1 text-[10px] font-bold text-emerald-300 focus:outline-none cursor-pointer flex-shrink-0"
                      >
                        <option value="full">{t.payFullLabel}</option>
                        <option value="half">{t.payHalfLabel}</option>
                        <option value="free">{t.payFreeLabel}</option>
                      </select>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedStudentForClasses(null)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={isAssigningClasses}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isAssigningClasses ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{t.saveAssignedClassesBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL: FLEXIBLE PAYMENT, HALF CARD & FREE CARD CONTROL ================= */}
      {selectedStudentForAccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0c1322] border border-slate-700 rounded-3xl w-full max-w-lg p-6 md:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" /> {t.manageAccessTitle}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedStudentForAccess.full_name} ({selectedStudentForAccess.index_number})
                </p>
              </div>
              <button
                onClick={() => setSelectedStudentForAccess(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-3">
              <label className="text-xs font-bold text-emerald-400 block">
                {t.opt1Title}
              </label>
              <p className="text-[11px] text-slate-400">
                {t.opt1Desc}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={manualPayMonth}
                  onChange={(e) => setManualPayMonth(e.target.value)}
                  className="flex-1 bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {selectableMonths.map((ym) => (
                    <option key={ym} value={ym}>{formatMonthLabel(ym, lang)}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={isSavingAccessOverride}
                  onClick={handleManualMarkMonthPaid}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  {t.markMonthPaid}
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveEnrollmentAccessRules} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-2.5">
                <label className="text-xs font-bold text-blue-400 block">
                  {t.opt2Title}
                </label>
                <p className="text-[11px] text-slate-400">
                  {t.opt2Desc}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={extensionDateInput}
                    onChange={(e) => setExtensionDateInput(e.target.value)}
                    className="flex-1 bg-[#0c1322] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setExtensionDateInput(`${currentMonth}-15`)}
                    className="px-3 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-[11px] font-bold cursor-pointer"
                  >
                    {t.until15th}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExtensionDateInput('')}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold cursor-pointer"
                  >
                    {t.clearBtn}
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-2.5">
                <p className="text-xs font-bold text-purple-300">
                  {t.opt3Title}
                </p>
                <p className="text-[11px] text-slate-400">
                  {t.opt3Desc}
                </p>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPaymentTypeSelect('full')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      paymentTypeSelect === 'full'
                        ? 'bg-purple-600 text-white border-purple-500 shadow'
                        : 'bg-[#0c1322] text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {t.payFullLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentTypeSelect('half')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      paymentTypeSelect === 'half'
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow'
                        : 'bg-[#0c1322] text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {t.payHalfLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentTypeSelect('free')}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      paymentTypeSelect === 'free'
                        ? 'bg-emerald-600 text-white border-emerald-500 shadow'
                        : 'bg-[#0c1322] text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {t.payFreeLabel}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForAccess(null)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSavingAccessOverride}
                  className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSavingAccessOverride ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{t.saveAccessRules}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= STUDENT PERFORMANCE REPORT MODAL (WITH VISUAL GRAPHS, WHATSAPP & PARENT PDF) ================= */}
      {selectedStudentForReport && reportAnalytics && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#0c1322] border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-y-auto p-6 md:p-8 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-400" />
                  <span>{selectedStudentForReport.full_name}</span>
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Index: {selectedStudentForReport.index_number} • 📱 {selectedStudentForReport.whatsapp_number}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSingleManualForm((prev) => !prev)}
                  className="px-3.5 py-2 rounded-xl bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.addSingleManualMarkBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendReportWhatsApp}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/25"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{t.sendReportWhatsApp}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintParentReport}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t.downloadPrintPdf}</span>
                </button>

                <button
                  onClick={() => setSelectedStudentForReport(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {showSingleManualForm && (
              <form
                onSubmit={handleSaveSingleStudentManualExam}
                className="p-4 rounded-2xl bg-[#131c31] border border-emerald-500/40 space-y-3"
              >
                <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                  <Award className="w-4 h-4" /> {t.singleManualExamTitle}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {!selectedCourse && (
                    <select
                      value={singleManualCourseId}
                      onChange={(e) => setSingleManualCourseId(e.target.value)}
                      className="bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                      required
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  )}

                  <input
                    type="text"
                    placeholder={t.manualPaperTitlePlaceholder}
                    value={singleManualTitle}
                    onChange={(e) => setSingleManualTitle(e.target.value)}
                    className={`bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white ${
                      selectedCourse ? 'sm:col-span-2' : 'sm:col-span-1'
                    }`}
                    required
                  />

                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder={t.manualMarksCol}
                    value={singleManualScore}
                    onChange={(e) => setSingleManualScore(e.target.value)}
                    className="bg-[#070b14] border border-emerald-500/40 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    required
                  />

                  <input
                    type="number"
                    min="1"
                    placeholder={t.manualTotalMarksLabel}
                    value={singleManualTotal}
                    onChange={(e) => setSingleManualTotal(e.target.value)}
                    className="bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                    required
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder={t.manualRemarkPlaceholder}
                    value={singleManualRemark}
                    onChange={(e) => setSingleManualRemark(e.target.value)}
                    className="flex-1 bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    disabled={isSavingSingleManual}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isSavingSingleManual ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{t.saveManualExamBtn}</span>
                  </button>
                </div>
              </form>
            )}

            {loadingReport ? (
              <div className="py-12 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                <span>{t.preparingReport}</span>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#131c31] border border-slate-700/50 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">{t.examsQuizzesCard}</p>
                      <h4 className="text-lg font-bold text-white">{studentQuizResults.length}</h4>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#131c31] border border-slate-700/50 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">{t.overallAverageCard}</p>
                      <h4 className="text-lg font-bold text-emerald-400">{reportAnalytics.overallAvg}%</h4>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#131c31] border border-slate-700/50 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">{t.verifiedAttendanceCard}</p>
                      <h4 className="text-lg font-bold text-white">{reportAnalytics.verifiedAttendanceCount} {t.daysLabel}</h4>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t.monthlyProgressTitle} ({reportAnalytics.lastMonthLabel} vs {reportAnalytics.thisMonthLabel})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">{t.classAttendanceLabel}</span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          reportAnalytics.attDiff > 0 ? 'bg-emerald-500/15 text-emerald-400' :
                          reportAnalytics.attDiff < 0 ? 'bg-amber-500/15 text-amber-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {reportAnalytics.attDiff > 0 ? <TrendingUp className="w-3 h-3" /> : reportAnalytics.attDiff < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                          {reportAnalytics.attDiff > 0 ? `+${reportAnalytics.attDiff} ${t.daysImproved}` : reportAnalytics.attDiff < 0 ? `${reportAnalytics.attDiff} ${t.daysLower}` : t.consistentLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#0c1322] border border-slate-800">
                          <span className="text-[10px] text-slate-500 block">{reportAnalytics.lastMonthLabel}</span>
                          <strong className="text-slate-200 text-sm">{reportAnalytics.lastMonthAtt} {t.classesLabel}</strong>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#0c1322] border border-slate-800">
                          <span className="text-[10px] text-blue-400 block">{reportAnalytics.thisMonthLabel}</span>
                          <strong className="text-white text-sm">{reportAnalytics.thisMonthAtt} {t.classesLabel}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#070b14] border border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200">{t.examQuizAverageLabel}</span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          reportAnalytics.scoreDiff > 0 ? 'bg-emerald-500/15 text-emerald-400' :
                          reportAnalytics.scoreDiff < 0 ? 'bg-red-500/15 text-red-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {reportAnalytics.scoreDiff > 0 ? <TrendingUp className="w-3 h-3" /> : reportAnalytics.scoreDiff < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                          {reportAnalytics.scoreDiff > 0 ? `+${reportAnalytics.scoreDiff}% ${t.improvedLabel}` : reportAnalytics.scoreDiff < 0 ? `${reportAnalytics.scoreDiff}% ${t.dropLabel}` : t.steadyLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-xl bg-[#0c1322] border border-slate-800">
                          <span className="text-[10px] text-slate-500 block">{reportAnalytics.lastMonthLabel}</span>
                          <strong className="text-slate-200 text-sm">{reportAnalytics.lastMonthAvg}% {t.avgLabel}</strong>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#0c1322] border border-slate-800">
                          <span className="text-[10px] text-emerald-400 block">{reportAnalytics.thisMonthLabel}</span>
                          <strong className="text-white text-sm">{reportAnalytics.thisMonthAvg}% {t.avgLabel}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#070b14] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">{t.examScoreChartTitle}</h3>
                    <span className="text-[10px] text-slate-500 font-mono">{t.latestExams} {reportAnalytics.chronologicalQuizzes.length} {t.examsLabelShort}</span>
                  </div>

                  {reportAnalytics.chronologicalQuizzes.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-6">{t.noChartData}</p>
                  ) : (
                    <div className="flex items-end gap-3 h-40 pt-4 px-2">
                      {reportAnalytics.chronologicalQuizzes.map((item) => {
                        const total = Number(item.quizzes?.total_marks || 100);
                        const pct = total > 0 ? Math.min(100, Math.round((Number(item.score || 0) / total) * 100)) : 0;
                        const barClass =
                          pct >= 75 ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' :
                          pct >= 50 ? 'bg-gradient-to-t from-indigo-600 to-blue-400' :
                          'bg-gradient-to-t from-amber-600 to-amber-400';

                        return (
                          <div key={item.id} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
                            <span className="text-[10px] font-mono font-bold text-slate-200">{pct}%</span>
                            <div className="w-full max-w-[44px] h-24 bg-slate-900 rounded-lg border border-slate-800 flex items-end overflow-hidden">
                              <div
                                style={{ height: `${Math.max(4, pct)}%` }}
                                className={`w-full rounded-t-md transition-all duration-500 ${barClass}`}
                              ></div>
                            </div>
                            <span className="text-[9px] text-slate-400 truncate w-full text-center" title={item.quizzes?.title || 'Exam'}>
                              {(item.quizzes?.title || 'Exam').slice(0, 10)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span> {t.distinctionLabel}</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500 inline-block"></span> {t.meritLabel}</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block"></span> {t.needsFocusLabel}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.examMarksRemarksTitle}</h3>
                  {studentQuizResults.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 bg-[#070b14] rounded-xl text-center">{t.noExamsAttempted}</p>
                  ) : (
                    <div className="space-y-3">
                      {studentQuizResults.map((res) => {
                        const isExpanded = expandedSubmissionId === res.id;
                        const qList = submissionQuestionsMap[res.quiz_id] || [];
                        const studentAnswers = res.answers || {};
                        const isManualExam = res.quizzes?.assessment_type === 'Manual Exam';
                        const totalMarks = res.quizzes?.total_marks || 100;

                        return (
                          <div key={res.id} className="bg-[#070b14] border border-slate-800 rounded-2xl overflow-hidden">
                            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border ${
                                    isManualExam
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                      : res.quizzes?.assessment_type === 'Online Exam'
                                      ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                  }`}>
                                    {isManualExam ? t.manualExamBadge : res.quizzes?.assessment_type === 'Online Exam' ? t.strictOnlineExam : t.practiceQuiz}
                                  </span>
                                  <h4 className="font-bold text-xs text-white">{res.quizzes?.title || 'Online Exam'}</h4>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400 font-mono">
                                  <span>{t.dateLabel}: {new Date(res.submitted_at).toLocaleDateString()}</span>
                                  {!isManualExam && res.tab_switches > 0 && (
                                    <span className="text-red-400 font-bold">⚠️ {t.tabSwitches}: {res.tab_switches}</span>
                                  )}
                                  {res.teacher_feedback && (
                                    <span className="text-emerald-400">💬 {t.remarkLabel}: {res.teacher_feedback}</span>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  <span className="text-xs font-mono font-bold text-emerald-400 block">
                                    {res.score} / {totalMarks}
                                  </span>
                                  <span className="text-[10px] text-slate-500">{t.scoreLabel}</span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleToggleSubmissionDetails(res)}
                                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition cursor-pointer"
                                >
                                  <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                                  <span>{isExpanded ? t.hideAnswersBtn : t.reviewRemarkBtn}</span>
                                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="p-4 border-t border-slate-800 bg-[#0c1322]/60 space-y-4">
                                {!isManualExam && (
                                  <div className="space-y-2.5">
                                    <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">{t.answersBreakdown}</h5>
                                    {qList.length === 0 ? (
                                      <p className="text-xs text-slate-500">{t.loadingQuestions}</p>
                                    ) : (
                                      qList.map((qItem, idx) => {
                                        const given = studentAnswers[qItem.id];
                                        const isFree = qItem.question_type === 'free_answer';
                                        const isCorrectMcq = !isFree && given !== undefined && Number(given) === Number(qItem.correct_option);

                                        return (
                                          <div key={qItem.id} className="p-3 rounded-xl bg-[#070b14] border border-slate-800 space-y-1.5">
                                            <div className="flex items-start justify-between gap-2">
                                              <p className="text-xs font-semibold text-white">
                                                {idx + 1}. {qItem.question_text}
                                              </p>
                                              <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">{qItem.marks || 10} {t.marksShort}</span>
                                            </div>

                                            {isFree ? (
                                              <div className="text-xs space-y-1 pt-1">
                                                <p className="text-slate-300">
                                                  <strong className="text-purple-400">{t.studentAnswerLabel}:</strong> {given ? String(given) : <em className="text-slate-500">{t.noAnswerSubmitted}</em>}
                                                </p>
                                                {qItem.sample_answer && (
                                                  <p className="text-slate-400">
                                                    <strong className="text-emerald-400">{t.expectedAnswerLabel}:</strong> {qItem.sample_answer}
                                                  </p>
                                                )}
                                              </div>
                                            ) : (
                                              <div className="text-xs space-y-1 pt-1">
                                                <p className={isCorrectMcq ? 'text-emerald-400' : 'text-red-400'}>
                                                  <strong>{t.studentSelectedLabel}:</strong>{' '}
                                                  {given !== undefined && qItem.options?.[Number(given)]
                                                    ? `${qItem.options[Number(given)]} ${isCorrectMcq ? '✓' : '✗'}`
                                                    : t.timedOutUnanswered}
                                                </p>
                                                {!isCorrectMcq && (
                                                  <p className="text-slate-400">
                                                    <strong className="text-emerald-400">{t.correctAnswerLabel}:</strong> {qItem.options?.[Number(qItem.correct_option)]}
                                                  </p>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                )}

                                <div className="p-4 rounded-2xl bg-[#131c31] border border-purple-500/30 space-y-3">
                                  <h5 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                                    <Edit3 className="w-3.5 h-3.5" /> {t.teacherRemarkReviewTitle} {selectedStudentForReport.full_name}
                                  </h5>

                                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                                    <div>
                                      <label className="text-[10px] text-slate-400 block mb-1">{t.finalMarksLabel} (/ {totalMarks})</label>
                                      <input
                                        type="number"
                                        min="0"
                                        max={totalMarks}
                                        value={scoreInputs[res.id] ?? res.score}
                                        onChange={(e) => setScoreInputs((prev) => ({ ...prev, [res.id]: e.target.value }))}
                                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
                                      />
                                    </div>
                                    <div className="sm:col-span-3">
                                      <label className="text-[10px] text-slate-400 block mb-1">{t.teacherRemarkInputLabel}</label>
                                      <input
                                        type="text"
                                        placeholder={t.teacherRemarkPlaceholder}
                                        value={remarkInputs[res.id] ?? ''}
                                        onChange={(e) => setRemarkInputs((prev) => ({ ...prev, [res.id]: e.target.value }))}
                                        className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                                      />
                                    </div>
                                  </div>

                                  <div className="flex justify-end">
                                    <button
                                      type="button"
                                      disabled={savingFeedbackId === res.id}
                                      onClick={() => handleSaveSubmissionFeedback(res.id)}
                                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                                    >
                                      {savingFeedbackId === res.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                                      <span>{t.saveRemarkMarksBtn}</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.zoomAttendanceHistory}</h3>
                  {studentAttendanceLogs.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 bg-[#070b14] rounded-xl text-center">{t.noAttendanceRecords}</p>
                  ) : (
                    <div className="space-y-2">
                      {studentAttendanceLogs.map((att) => (
                        <div key={att.id} className="p-3 bg-[#070b14] border border-slate-800 rounded-xl flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-xs text-white">{att.courses?.title || 'Live Class'}</h4>
                            <p className="text-[10px] text-slate-500 font-mono">
                              {new Date(att.marked_at).toLocaleString()} {att.verified_minutes ? `• ${att.verified_minutes} ${t.pdfMinsUnit}` : ''}
                            </p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            att.status === 'Present'
                              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                              : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                          }`}>
                            {att.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE COURSE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleCreateCourse} className="bg-[#0c1322] border border-slate-800 p-8 rounded-3xl w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold">{t.createNewClass}</h3>
            <input type="text" placeholder={t.classNamePlaceholder} value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white" required />
            <input type="text" placeholder={t.gradePlaceholder} value={newGrade} onChange={(e) => setNewGrade(e.target.value)} className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white" required />
            <input type="number" placeholder={t.monthlyFeePlaceholder} value={newFee} onChange={(e) => setNewFee(e.target.value)} className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white" required />
            <div className="flex items-center gap-2 pt-2">
              <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition cursor-pointer">{t.cancel}</button>
              <button type="submit" disabled={isSubmittingCourse} className="flex-1 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl text-xs font-bold transition cursor-pointer">{t.createClassBtn}</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT COURSE MODAL */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <form onSubmit={handleUpdateCourse} className="bg-[#0c1322] border border-slate-800 p-8 rounded-3xl w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-400" /> {t.editClassTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">{t.classNamePlaceholder}</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">{t.gradePlaceholder}</label>
                <input
                  type="text"
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">{t.classTypeLabel}</label>
                <input
                  type="text"
                  value={editType}
                  onChange={(e) => setEditType(e.target.value)}
                  placeholder="Theory / Revision / Paper"
                  className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-emerald-400 block mb-1">{t.monthlyFeePlaceholder}</label>
                <input
                  type="number"
                  min="0"
                  value={editFee}
                  onChange={(e) => setEditFee(e.target.value)}
                  className="w-full bg-[#070b14] border border-emerald-500/40 rounded-xl px-4 py-3 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={isUpdatingCourse}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isUpdatingCourse ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{t.saveClassChangesBtn}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}