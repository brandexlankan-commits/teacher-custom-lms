'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  GraduationCap,
  Users,
  ArrowRight,
  Globe,
  KeyRound,
  AlertCircle,
  Smartphone,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2
} from 'lucide-react';

type Lang = 'en' | 'ta';
type LoginRole = 'student' | 'teacher';

const HOME_UI_TEXT = {
  en: {
    tagline: 'Education changes the world',
    officialPortalBadge: 'Official Learning Portal',
    heroPill: 'Live Zoom Classes • Timed Exams • Tutes • Progress Reports',
    heroHighlight: 'Smart Online Learning Portal',
    heroDesc:
      'Official digital classroom of Science Hub - Jaffna featuring automated attendance tracking, anti-cheat timed online exams, PDF study tutes, and 1-click official progress reports.',
    loginBoxTitle: 'Portal Sign In',
    loginBoxSubtitle: 'Enter your Student Index / WhatsApp or Teacher credentials',
    studentTab: 'Student Login',
    teacherTab: 'Teacher Login',
    studentIdLabel: 'Student Index Number or WhatsApp',
    studentIdPlaceholder: 'e.g. ST-1001 or 0771234567',
    teacherUserLabel: 'Teacher Admin Username',
    teacherUserPlaceholder: 'Enter admin username',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    studentPassHint: '* First-time students can use their registered WhatsApp number if no custom PIN was set.',
    signInStudentBtn: 'Sign In to Student Portal',
    signInTeacherBtn: 'Sign In to Control Panel',
    verifyingBtn: 'Verifying Credentials...',
    deviceSecurityNote: 'Hardware 1-Device Security Active for Students',
    activeSessionBanner: 'You already have an active session:',
    continueDashboardBtn: 'Continue to Dashboard →',
    feature1Title: '1-Click Live Zoom',
    feature1Desc: 'Protected attendance-verified live classes',
    feature2Title: 'Anti-Cheat Exams',
    feature2Desc: 'Timed MCQ & structured assessments',
    feature3Title: 'Tutes & Recordings',
    feature3Desc: 'HD lesson vault & downloadable PDFs',
    footerTagline: 'Education changes the world',
    invalidCredentialsError: 'Invalid username/index or password. Please check and try again.'
  },
  ta: {
    tagline: 'கல்வி உலகை மாற்றும்',
    officialPortalBadge: 'உத்தியோகபூர்வ கற்றல் தளம்',
    heroPill: 'நேரடி Zoom வகுப்புகள் • நேரப் பரீட்சைகள் • பயிற்சித் தாள்கள் • முன்னேற்ற அறிக்கைகள்',
    heroHighlight: 'நவீன இணையக் கற்றல் தளம்',
    heroDesc:
      'தானியங்கி வருகைப் பதிவு, மோசடித் தடுப்பு கொண்ட நேர இணையப் பரீட்சைகள், PDF கற்றல் குறிப்புகள் மற்றும் உடனடி உத்தியோகபூர்வ முன்னேற்ற அறிக்கைகளை உள்ளடக்கிய Science Hub - Jaffna இன் உத்தியோகபூர்வ டிஜிட்டல் வகுப்பறை.',
    loginBoxTitle: 'தளத்தில் உள்நுழையவும்',
    loginBoxSubtitle: 'மாணவர் சுட்டெண் / WhatsApp அல்லது ஆசிரியர் விவரங்களை உள்ளிடவும்',
    studentTab: 'மாணவர் உள்நுழைவு',
    teacherTab: 'ஆசிரியர் உள்நுழைவு',
    studentIdLabel: 'மாணவர் சுட்டெண் (Index No) அல்லது WhatsApp',
    studentIdPlaceholder: 'உதா: ST-1001 அல்லது 0771234567',
    teacherUserLabel: 'ஆசிரியர் நிர்வாகப் பயனர்பெயர்',
    teacherUserPlaceholder: 'நிர்வாகப் பயனர்பெயரை உள்ளிடவும்',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: '••••••••',
    studentPassHint: '* கடவுச்சொல் தெரியாவிட்டால் உங்கள் பதிவு செய்யப்பட்ட WhatsApp எண்ணை உள்ளிடவும்.',
    signInStudentBtn: 'மாணவர் தளத்தில் உள்நுழையவும்',
    signInTeacherBtn: 'கட்டுப்பாட்டுப் பலகத்தில் உள்நுழையவும்',
    verifyingBtn: 'சரிபார்க்கப்படுகிறது...',
    deviceSecurityNote: 'மாணவர்களுக்கு 1-சாதன வன்பொருள் பாதுகாப்பு செயலில் உள்ளது',
    activeSessionBanner: 'நீங்கள் ஏற்கனவே உள்நுழைந்துள்ளீர்கள்:',
    continueDashboardBtn: 'டாஷ்போர்டுக்குச் செல்லவும் →',
    feature1Title: 'நேரடி Zoom வகுப்புகள்',
    feature1Desc: 'வருகை உறுதிப்படுத்தப்பட்ட பாதுகாப்பான வகுப்புகள்',
    feature2Title: 'மோசடித் தடுப்பு பரீட்சைகள்',
    feature2Desc: 'நேர வரம்புள்ள இணையப் பரீட்சைகள்',
    feature3Title: 'குறிப்புகள் & பதிவுகள்',
    feature3Desc: 'பாடப் பதிவுகள் மற்றும் PDF பயிற்சித் தாள்கள்',
    footerTagline: 'கல்வி உலகை மாற்றும்',
    invalidCredentialsError: 'பயனர்பெயர் / சுட்டெண் அல்லது கடவுச்சொல் தவறானது. மீண்டும் சரிபார்க்கவும்.'
  }
} as const;

// Deterministic Hardware + Browser Fingerprint Generator (Matches /student portal)
function generateHardwareFingerprint(): string {
  if (typeof window === 'undefined') return 'DEV-SSR';

  try {
    const components: string[] = [
      navigator.userAgent || '',
      navigator.language || '',
      `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}`,
      Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      String(navigator.hardwareConcurrency || 0),
      String((navigator as any).deviceMemory || 0),
      navigator.platform || ''
    ];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      canvas.width = 240;
      canvas.height = 40;
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#6b21a8';
      ctx.fillRect(10, 5, 80, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('SmartTuitionLMS-Sec', 14, 8);
      components.push(canvas.toDataURL());
    }

    const raw = components.join('||');
    let hash1 = 5381;
    let hash2 = 52711;
    for (let i = 0; i < raw.length; i++) {
      const char = raw.charCodeAt(i);
      hash1 = (hash1 * 33) ^ char;
      hash2 = (hash2 * 33) ^ char;
    }

    const fingerprint =
      'DEV-' +
      (hash1 >>> 0).toString(16).toUpperCase().padStart(8, '0') +
      '-' +
      (hash2 >>> 0).toString(16).toUpperCase().padStart(8, '0');

    localStorage.setItem('lms_device_token', fingerprint);
    return fingerprint;
  } catch {
    let fallback = localStorage.getItem('lms_device_token');
    if (!fallback) {
      fallback = 'DEV-' + Math.random().toString(36).substring(2, 10).toUpperCase();
      localStorage.setItem('lms_device_token', fallback);
    }
    return fallback;
  }
}

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>('en');
  const [currentYear, setCurrentYear] = useState('2026');
  const t = HOME_UI_TEXT[lang];

  // Unified Login States
  const [role, setRole] = useState<LoginRole>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Existing Active Session Banner
  const [existingSession, setExistingSession] = useState<{
    role: LoginRole;
    label: string;
    href: string;
  } | null>(null);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
    const savedLang =
      localStorage.getItem('lms_portal_lang') ||
      localStorage.getItem('lms_student_lang') ||
      localStorage.getItem('lms_teacher_lang');
    if (savedLang === 'ta' || savedLang === 'en') {
      setLang(savedLang);
    }

    // Check if Student or Teacher is already logged in
    const teacherAuth = localStorage.getItem('lms_teacher_session');
    if (teacherAuth === 'authenticated') {
      setExistingSession({
        role: 'teacher',
        label: 'Teacher Master Control Panel',
        href: '/teacher'
      });
      return;
    }

    const studentSessionRaw = localStorage.getItem('lms_student_session');
    if (studentSessionRaw) {
      try {
        const parsed = JSON.parse(studentSessionRaw);
        if (parsed?.id) {
          setExistingSession({
            role: 'student',
            label: `${parsed.full_name || 'Student'} (${parsed.index_number || ''})`,
            href: '/student'
          });
        }
      } catch {
        // Ignore invalid JSON
      }
    }
  }, []);

  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('lms_portal_lang', newLang);
    localStorage.setItem('lms_student_lang', newLang);
    localStorage.setItem('lms_teacher_lang', newLang);
  };

  const attemptStudentLogin = async (cleanId: string, cleanPass: string) => {
    const deviceFingerprint = generateHardwareFingerprint();
    const res = await fetch('/api/student-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: cleanId,
        password: cleanPass,
        deviceFingerprint
      })
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  };

  const attemptTeacherLogin = async (cleanUser: string, cleanPass: string) => {
    const res = await fetch('/api/teacher-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: cleanUser,
        password: cleanPass
      })
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  };

  const handleUnifiedLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanId = identifier.trim();
    const cleanPass = password.trim();
    if (!cleanId || !cleanPass) return;

    setIsSubmitting(true);

    try {
      if (role === 'student') {
        const stuRes = await attemptStudentLogin(cleanId, cleanPass);
        if (stuRes.ok && stuRes.data?.student) {
          localStorage.setItem('lms_student_session', JSON.stringify(stuRes.data.student));
          router.push('/student');
          return;
        }

        // If device-locked error (403), show exact device lock message immediately
        if (stuRes.status === 403) {
          setErrorMsg(stuRes.data?.error || t.invalidCredentialsError);
          setIsSubmitting(false);
          return;
        }

        // Smart fallback: if teacher typed admin username while on Student tab, auto-check Teacher Auth
        const teaRes = await attemptTeacherLogin(cleanId, cleanPass);
        if (teaRes.ok) {
          localStorage.setItem('lms_teacher_session', 'authenticated');
          router.push('/teacher');
          return;
        }

        setErrorMsg(stuRes.data?.error || t.invalidCredentialsError);
      } else {
        const teaRes = await attemptTeacherLogin(cleanId, cleanPass);
        if (teaRes.ok) {
          localStorage.setItem('lms_teacher_session', 'authenticated');
          router.push('/teacher');
          return;
        }

        // Smart fallback: if student typed Index No while on Teacher tab, auto-check Student Auth
        const stuRes = await attemptStudentLogin(cleanId, cleanPass);
        if (stuRes.ok && stuRes.data?.student) {
          localStorage.setItem('lms_student_session', JSON.stringify(stuRes.data.student));
          router.push('/student');
          return;
        }

        setErrorMsg(teaRes.data?.error || t.invalidCredentialsError);
      }
    } catch (err: any) {
      setErrorMsg('Connection Error: ' + (err?.message || 'Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-white flex flex-col justify-between selection:bg-purple-500 selection:text-white font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 px-4 md:px-6 py-4 bg-[#0c1322] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Science Hub - Jaffna"
            className="w-10 h-10 rounded-full object-cover bg-white p-0.5 shadow-md ring-2 ring-emerald-400/40"
          />
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">Science Hub - Jaffna</h1>
            <span className="text-[10px] text-emerald-400 uppercase tracking-widest font-semibold">
              {t.tagline}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Language Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#070b14] border border-slate-700 hover:border-emerald-500/50 rounded-xl px-3 py-1.5 transition">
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

          <span className="hidden sm:inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300">
            {t.officialPortalBadge}
          </span>
        </div>
      </header>

      {/* Main Split Hero + Unified Login Portal */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-12">
        {/* Active Session Quick Resume Banner */}
        {existingSession && (
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                {t.activeSessionBanner} <strong className="text-white">{existingSession.label}</strong>
              </span>
            </div>
            <Link
              href={existingSession.href}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition"
            >
              {t.continueDashboardBtn}
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Branding & Features Column */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <div className="flex flex-col lg:flex-row items-center gap-4">
              <img
                src="/logo.jpg"
                alt="Science Hub - Jaffna Logo"
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover bg-white p-1 shadow-2xl shadow-emerald-500/20 ring-2 ring-emerald-400/50 flex-shrink-0"
              />

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-purple-400 flex-shrink-0" />
                <span>{t.heroPill}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Science Hub - Jaffna <br />
                <span className="bg-gradient-to-r from-emerald-400 via-purple-400 to-indigo-300 bg-clip-text text-transparent">
                  {t.heroHighlight}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {t.heroDesc}
              </p>
            </div>

            {/* 3 Key Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
              <div className="p-4 rounded-2xl bg-[#0c1322] border border-slate-800/80 space-y-1">
                <h3 className="text-xs font-bold text-emerald-400">{t.feature1Title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{t.feature1Desc}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0c1322] border border-slate-800/80 space-y-1">
                <h3 className="text-xs font-bold text-purple-400">{t.feature2Title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{t.feature2Desc}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0c1322] border border-slate-800/80 space-y-1">
                <h3 className="text-xs font-bold text-indigo-400">{t.feature3Title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{t.feature3Desc}</p>
              </div>
            </div>
          </div>

          {/* Right Unified Login Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#0c1322] border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="space-y-1 text-center">
                <h3 className="text-xl font-black text-white">{t.loginBoxTitle}</h3>
                <p className="text-xs text-slate-400">{t.loginBoxSubtitle}</p>
              </div>

              {/* Role Switcher Tabs (Student / Teacher) */}
              <div className="grid grid-cols-2 gap-1.5 bg-[#070b14] p-1.5 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setRole('student');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'student'
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{t.studentTab}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole('teacher');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'teacher'
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>{t.teacherTab}</span>
                </button>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleUnifiedLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    {role === 'student' ? t.studentIdLabel : t.teacherUserLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      role === 'student' ? t.studentIdPlaceholder : t.teacherUserPlaceholder
                    }
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    {t.passwordLabel}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t.passwordPlaceholder}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Toggle Password Visibility"
                      className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {role === 'student' && (
                    <span className="text-[10px] text-slate-500 mt-1.5 block leading-relaxed">
                      {t.studentPassHint}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3.5 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-50 ${
                    role === 'student'
                      ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
                      : 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30'
                  }`}
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  <span>
                    {isSubmitting
                      ? t.verifyingBtn
                      : role === 'student'
                      ? t.signInStudentBtn
                      : t.signInTeacherBtn}
                  </span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              {role === 'student' && (
                <div className="pt-2 text-center border-t border-slate-800/80">
                  <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t.deviceSecurityNote}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-500 bg-[#0c1322]">
        © {currentYear} Science Hub - Jaffna • {t.footerTagline}
      </footer>
    </div>
  );
}
