'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldCheck,
  GraduationCap,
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

const HOME_UI_TEXT = {
  en: {
    tagline: 'Education changes the world',
    officialPortalBadge: 'Official Student Portal',
    heroPill: 'Live Zoom Classes • Timed Exams • Tutes • Progress Reports',
    heroHighlight: 'Smart Online Learning Portal',
    heroDesc:
      'Official digital classroom of Science Hub - Jaffna featuring automated attendance tracking, anti-cheat timed online exams, PDF study tutes, and 1-click official progress reports.',
    loginBoxTitle: 'Student Sign In',
    loginBoxSubtitle: 'Enter your Student Index Number / WhatsApp and Password',
    studentIdLabel: 'Student Index Number or WhatsApp',
    studentIdPlaceholder: 'e.g. ST-1001 or 0771234567',
    passwordLabel: 'Password',
    passwordPlaceholder: '••••••••',
    studentPassHint: '* First-time students can use their registered WhatsApp number if no custom PIN was set.',
    signInStudentBtn: 'Sign In to Student Portal',
    verifyingBtn: 'Verifying Credentials...',
    deviceSecurityNote: 'Hardware 1-Device Security Active',
    activeSessionBanner: 'You already have an active student session:',
    continueDashboardBtn: 'Continue to Classroom →',
    feature1Title: '1-Click Live Zoom',
    feature1Desc: 'Protected attendance-verified live classes',
    feature2Title: 'Anti-Cheat Exams',
    feature2Desc: 'Timed MCQ & structured assessments',
    feature3Title: 'Tutes & Recordings',
    feature3Desc: 'HD lesson vault & downloadable PDFs',
    footerTagline: 'Education changes the world',
    invalidCredentialsError: 'Invalid student index/WhatsApp or password. Please check and try again.'
  },
  ta: {
    tagline: 'கல்வி உலகை மாற்றும்',
    officialPortalBadge: 'உத்தியோகபூர்வ மாணவர் தளம்',
    heroPill: 'நேரடி Zoom வகுப்புகள் • நேரப் பரீட்சைகள் • பயிற்சித் தாள்கள் • முன்னேற்ற அறிக்கைகள்',
    heroHighlight: 'நவீன இணையக் கற்றல் தளம்',
    heroDesc:
      'தானியங்கி வருகைப் பதிவு, மோசடித் தடுப்பு கொண்ட நேர இணையப் பரீட்சைகள், PDF கற்றல் குறிப்புகள் மற்றும் உடனடி உத்தியோகபூர்வ முன்னேற்ற அறிக்கைகளை உள்ளடக்கிய Science Hub - Jaffna இன் உத்தியோகபூர்வ டிஜிட்டல் வகுப்பறை.',
    loginBoxTitle: 'மாணவர் உள்நுழைவு',
    loginBoxSubtitle: 'உங்கள் மாணவர் சுட்டெண் / WhatsApp மற்றும் கடவுச்சொல்லை உள்ளிடவும்',
    studentIdLabel: 'மாணவர் சுட்டெண் (Index No) அல்லது WhatsApp',
    studentIdPlaceholder: 'உதா: ST-1001 அல்லது 0771234567',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: '••••••••',
    studentPassHint: '* கடவுச்சொல் தெரியாவிட்டால் உங்கள் பதிவு செய்யப்பட்ட WhatsApp எண்ணை உள்ளிடவும்.',
    signInStudentBtn: 'மாணவர் தளத்தில் உள்நுழையவும்',
    verifyingBtn: 'சரிபார்க்கப்படுகிறது...',
    deviceSecurityNote: '1-சாதன வன்பொருள் பாதுகாப்பு செயலில் உள்ளது',
    activeSessionBanner: 'நீங்கள் ஏற்கனவே உள்நுழைந்துள்ளீர்கள்:',
    continueDashboardBtn: 'வகுப்பறைக்குச் செல்லவும் →',
    feature1Title: 'நேரடி Zoom வகுப்புகள்',
    feature1Desc: 'வருகை உறுதிப்படுத்தப்பட்ட பாதுகாப்பான வகுப்புகள்',
    feature2Title: 'மோசடித் தடுப்பு பரீட்சைகள்',
    feature2Desc: 'நேர வரம்புள்ள இணையப் பரீட்சைகள்',
    feature3Title: 'குறிப்புகள் & பதிவுகள்',
    feature3Desc: 'பாடப் பதிவுகள் மற்றும் PDF பயிற்சித் தாள்கள்',
    footerTagline: 'கல்வி உலகை மாற்றும்',
    invalidCredentialsError: 'மாணவர் சுட்டெண் / WhatsApp அல்லது கடவுச்சொல் தவறானது. மீண்டும் சரிபார்க்கவும்.'
  }
} as const;

// Helper: Read/Write persistent cookie so device ID survives storage quirks
function getDeviceCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function setDeviceCookie(name: string, value: string): void {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 365 * 5; // 5 years
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

// Helper: Human-readable device label for Teacher Dashboard
function detectDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Unknown Device';
  const ua = navigator.userAgent || '';

  let os = 'Desktop';
  if (/iPad/i.test(ua)) os = 'iPad';
  else if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows PC';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'Mac';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = 'Opera';
  else if (/CriOS|Chrome/i.test(ua)) browser = 'Chrome';
  else if (/FxiOS|Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  return `${os} (${browser})`;
}

// Stable Hardware Signature (Immune to browser version updates & zoom changes)
function computeStableHardwareSignature(): string {
  if (typeof window === 'undefined') return 'HW-SSR';
  try {
    const shortDim = Math.min(window.screen.width || 0, window.screen.height || 0);
    const longDim = Math.max(window.screen.width || 0, window.screen.height || 0);
    const components: string[] = [
      `${shortDim}x${longDim}`,
      String(window.screen.colorDepth || 24),
      Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      String(navigator.hardwareConcurrency || 0),
      String(navigator.maxTouchPoints || 0),
      navigator.platform || ''
    ];

    const raw = components.join('||');
    let hash1 = 5381;
    let hash2 = 52711;
    for (let i = 0; i < raw.length; i++) {
      const char = raw.charCodeAt(i);
      hash1 = (hash1 * 33) ^ char;
      hash2 = (hash2 * 33) ^ char;
    }

    return (
      'HW-' +
      (hash1 >>> 0).toString(16).toUpperCase().padStart(8, '0') +
      '-' +
      (hash2 >>> 0).toString(16).toUpperCase().padStart(8, '0')
    );
  } catch {
    return 'HW-FALLBACK';
  }
}

// Primary Persistent Device ID Generator (Never changes on same browser/device)
function getOrCreateDeviceIdentity(): {
  deviceFingerprint: string;
  hardwareSignature: string;
  deviceLabel: string;
} {
  if (typeof window === 'undefined') {
    return {
      deviceFingerprint: 'DEV-SSR',
      hardwareSignature: 'HW-SSR',
      deviceLabel: 'Unknown Device'
    };
  }

  const hardwareSignature = computeStableHardwareSignature();
  const deviceLabel = detectDeviceLabel();

  try {
    // 1. Check existing persistent token from localStorage OR Cookie first!
    let existingToken =
      localStorage.getItem('lms_device_token') ||
      getDeviceCookie('lms_device_token');

    if (existingToken && existingToken.startsWith('DEV-')) {
      // Sync back to both storages so neither gets lost
      localStorage.setItem('lms_device_token', existingToken);
      setDeviceCookie('lms_device_token', existingToken);
      return {
        deviceFingerprint: existingToken,
        hardwareSignature,
        deviceLabel
      };
    }

    // 2. First time on this browser: generate unique persistent token bound to hardware
    const randomPart =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '').substring(0, 10).toUpperCase()
        : Math.random().toString(36).substring(2, 12).toUpperCase();

    const newToken = `DEV-${hardwareSignature.replace('HW-', '')}-${randomPart}`;
    localStorage.setItem('lms_device_token', newToken);
    setDeviceCookie('lms_device_token', newToken);

    return {
      deviceFingerprint: newToken,
      hardwareSignature,
      deviceLabel
    };
  } catch {
    const fallback = `DEV-${hardwareSignature.replace('HW-', '')}`;
    return {
      deviceFingerprint: fallback,
      hardwareSignature,
      deviceLabel
    };
  }
}

export default function HomePage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>('en');
  const [currentYear, setCurrentYear] = useState('2026');
  const t = HOME_UI_TEXT[lang];

  // Student-Only Login States
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Existing Active Student Session Banner
  const [existingStudent, setExistingStudent] = useState<{
    label: string;
    href: string;
  } | null>(null);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
    // Pre-initialize persistent device token on page load
    getOrCreateDeviceIdentity();

    const savedLang =
      localStorage.getItem('lms_portal_lang') ||
      localStorage.getItem('lms_student_lang');
    if (savedLang === 'ta' || savedLang === 'en') {
      setLang(savedLang);
    }

    // Check only if a Student is already logged in
    const studentSessionRaw = localStorage.getItem('lms_student_session');
    if (studentSessionRaw) {
      try {
        const parsed = JSON.parse(studentSessionRaw);
        if (parsed?.id) {
          setExistingStudent({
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
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanId = identifier.trim();
    const cleanPass = password.trim();
    if (!cleanId || !cleanPass) return;

    setIsSubmitting(true);

    try {
      const { deviceFingerprint, hardwareSignature, deviceLabel } =
        getOrCreateDeviceIdentity();

      const res = await fetch('/api/student-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: cleanId,
          password: cleanPass,
          deviceFingerprint,
          hardwareSignature,
          deviceLabel
        })
      });
      const data = await res.json();

      if (res.ok && data?.student) {
        // Keep device token synced if server confirmed an existing token for this device
        if (data.student.device_id && String(data.student.device_id).startsWith('DEV-')) {
          localStorage.setItem('lms_device_token', data.student.device_id);
          setDeviceCookie('lms_device_token', data.student.device_id);
        }
        localStorage.setItem('lms_student_session', JSON.stringify(data.student));
        router.push('/student');
        return;
      }

      if (res.status === 403) {
        setErrorMsg(data?.error || t.invalidCredentialsError);
        setIsSubmitting(false);
        return;
      }

      setErrorMsg(data?.error || t.invalidCredentialsError);
    } catch (err: any) {
      setErrorMsg('Connection Error: ' + (err?.message || 'Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-white flex flex-col justify-between selection:bg-indigo-500 selection:text-white font-sans">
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

          <span className="hidden sm:inline-block text-[11px] font-mono px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
            {t.officialPortalBadge}
          </span>
        </div>
      </header>

      {/* Main Split Hero + Student Login Portal */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-12">
        {/* Active Student Session Quick Resume Banner */}
        {existingStudent && (
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>
                {t.activeSessionBanner} <strong className="text-white">{existingStudent.label}</strong>
              </span>
            </div>
            <Link
              href={existingStudent.href}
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

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>{t.heroPill}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
                Science Hub - Jaffna <br />
                <span className="bg-gradient-to-r from-emerald-400 via-indigo-400 to-purple-300 bg-clip-text text-transparent">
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
                <h3 className="text-xs font-bold text-indigo-400">{t.feature2Title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{t.feature2Desc}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0c1322] border border-slate-800/80 space-y-1">
                <h3 className="text-xs font-bold text-purple-400">{t.feature3Title}</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">{t.feature3Desc}</p>
              </div>
            </div>
          </div>

          {/* Right Student-Only Login Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#0c1322] border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-white">{t.loginBoxTitle}</h3>
                <p className="text-xs text-slate-400">{t.loginBoxSubtitle}</p>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                    {t.studentIdLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={t.studentIdPlaceholder}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full bg-[#070b14] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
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
                      className="w-full bg-[#070b14] border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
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
                  <span className="text-[10px] text-slate-500 mt-1.5 block leading-relaxed">
                    {t.studentPassHint}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <KeyRound className="w-4 h-4" />
                  )}
                  <span>{isSubmitting ? t.verifyingBtn : t.signInStudentBtn}</span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <div className="pt-2 text-center border-t border-slate-800/80">
                <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.deviceSecurityNote}</span>
                </span>
              </div>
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
