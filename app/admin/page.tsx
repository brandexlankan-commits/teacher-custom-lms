'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldAlert,
  Lock,
  ArrowRight,
  Globe,
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

type Lang = 'en' | 'ta';

const ADMIN_UI_TEXT = {
  en: {
    tagline: 'Teacher & Administration Portal',
    badge: 'Restricted Staff Access',
    title: 'Teacher Control Panel Sign In',
    subtitle: 'Authorized educators and administrators only. Enter your staff credentials to manage classes, students, exams, and payments.',
    userLabel: 'Admin Username',
    userPlaceholder: 'Enter admin username',
    passwordLabel: 'Admin Password',
    passwordPlaceholder: '••••••••',
    signInBtn: 'Access Control Panel',
    verifyingBtn: 'Authenticating Staff...',
    securityNotice: 'Authorized Access Only • All administrative actions are logged.',
    activeSessionBanner: 'Active Teacher Session Detected:',
    continueBtn: 'Open Control Panel →',
    backToStudentPortal: '← Back to Student Portal',
    invalidError: 'Invalid admin username or password. Access denied.'
  },
  ta: {
    tagline: 'ஆசிரியர் மற்றும் நிர்வாக தளம்',
    badge: 'நிர்வாக அணுகல் மட்டும்',
    title: 'ஆசிரியர் கட்டுப்பாட்டுப் பலகை உள்நுழைவு',
    subtitle: 'அங்கீகரிக்கப்பட்ட ஆசிரியர்கள் மற்றும் நிர்வாகிகளுக்கு மட்டுமே. வகுப்புகள், மாணவர்கள் மற்றும் பரீட்சைகளை நிர்வகிக்க உள்நுழையவும்.',
    userLabel: 'நிர்வாகப் பயனர்பெயர் (Username)',
    userPlaceholder: 'பயனர்பெயரை உள்ளிடவும்',
    passwordLabel: 'கடவுச்சொல் (Password)',
    passwordPlaceholder: '••••••••',
    signInBtn: 'கட்டுப்பாட்டுப் பலகையில் நுழையவும்',
    verifyingBtn: 'சரிபார்க்கப்படுகிறது...',
    securityNotice: 'அங்கீகரிக்கப்பட்ட அணுகல் மட்டுமே • அனைத்து நிர்வாக நடவடிக்கைகளும் பதிவு செய்யப்படும்.',
    activeSessionBanner: 'நீங்கள் ஏற்கனவே ஆசிரியராக உள்நுழைந்துள்ளீர்கள்:',
    continueBtn: 'கட்டுப்பாட்டுப் பலகைக்குச் செல்லவும் →',
    backToStudentPortal: '← மாணவர் தளத்திற்குத் திரும்புக',
    invalidError: 'தவறான நிர்வாகப் பயனர்பெயர் அல்லது கடவுச்சொல். அணுகல் மறுக்கப்பட்டது.'
  }
} as const;

export default function AdminLoginPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>('en');
  const [currentYear, setCurrentYear] = useState('2026');
  const t = ADMIN_UI_TEXT[lang];

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [hasActiveTeacherSession, setHasActiveTeacherSession] = useState(false);

  useEffect(() => {
    setCurrentYear(String(new Date().getFullYear()));
    const savedLang =
      localStorage.getItem('lms_teacher_lang') ||
      localStorage.getItem('lms_portal_lang');
    if (savedLang === 'ta' || savedLang === 'en') {
      setLang(savedLang);
    }

    const teacherAuth = localStorage.getItem('lms_teacher_session');
    if (teacherAuth === 'authenticated') {
      setHasActiveTeacherSession(true);
    }
  }, []);

  const handleLanguageChange = (newLang: Lang) => {
    setLang(newLang);
    localStorage.setItem('lms_teacher_lang', newLang);
    localStorage.setItem('lms_portal_lang', newLang);
  };

  const handleTeacherLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanUser = username.trim();
    const cleanPass = password.trim();
    if (!cleanUser || !cleanPass) return;

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/teacher-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUser,
          password: cleanPass
        })
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('lms_teacher_session', 'authenticated');
        router.push('/teacher');
        return;
      }

      setErrorMsg(data?.error || t.invalidError);
    } catch (err: any) {
      setErrorMsg('Connection Error: ' + (err?.message || 'Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060911] text-white flex flex-col justify-between selection:bg-purple-500 selection:text-white font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 px-4 md:px-6 py-4 bg-[#0b101d] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Science Hub - Jaffna"
            className="w-10 h-10 rounded-full object-cover bg-white p-0.5 shadow-md ring-2 ring-purple-500/50"
          />
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">Science Hub - Jaffna</h1>
            <span className="text-[10px] text-purple-400 uppercase tracking-widest font-semibold">
              {t.tagline}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Language Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#060911] border border-slate-700 hover:border-purple-500/50 rounded-xl px-3 py-1.5 transition">
            <Globe className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            <select
              value={lang}
              onChange={(e) => handleLanguageChange(e.target.value as Lang)}
              aria-label="Select Language"
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              <option value="en" className="bg-[#0b101d] text-white">English</option>
              <option value="ta" className="bg-[#0b101d] text-white">தமிழ்</option>
            </select>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300">
            <Lock className="w-3 h-3" />
            <span>{t.badge}</span>
          </span>
        </div>
      </header>

      {/* Center Dedicated Admin Login Box */}
      <main className="max-w-md w-full mx-auto px-4 py-10">
        {hasActiveTeacherSession && (
          <div className="mb-5 p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-purple-200">
              <CheckCircle2 className="w-4 h-4 text-purple-400 flex-shrink-0" />
              <span>{t.activeSessionBanner}</span>
            </div>
            <Link
              href="/teacher"
              className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
            >
              {t.continueBtn}
            </Link>
          </div>
        )}

        <div className="bg-[#0b101d] border border-purple-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-purple-950/30 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-inner">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">{t.title}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{t.subtitle}</p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleTeacherLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                {t.userLabel}
              </label>
              <input
                type="text"
                placeholder={t.userPlaceholder}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="w-full bg-[#060911] border border-slate-700 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500 transition"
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
                  autoComplete="current-password"
                  className="w-full bg-[#060911] border border-slate-700 rounded-xl pl-4 pr-10 py-3 text-xs text-white focus:outline-none focus:border-purple-500 transition"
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
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>{isSubmitting ? t.verifyingBtn : t.signInBtn}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800/80 flex flex-col items-center gap-2 text-center">
            <span className="text-[11px] text-slate-500">{t.securityNotice}</span>
            <Link
              href="/"
              className="text-[11px] text-slate-400 hover:text-purple-300 transition inline-flex items-center gap-1 pt-1"
            >
              <span>{t.backToStudentPortal}</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-500 bg-[#0b101d]">
        © {currentYear} Science Hub - Jaffna • Staff Administration Portal
      </footer>
    </div>
  );
}
