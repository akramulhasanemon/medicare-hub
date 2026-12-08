import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  User, 
  Lock, 
  LogIn, 
  AlertCircle, 
  Sparkles, 
  KeyRound, 
  ShieldCheck,
  Stethoscope,
  FlaskConical,
  Landmark,
  Eye,
  EyeOff,
  ArrowRight,
  HeartPulse,
  PhoneCall,
  CheckCircle2,
  FileText,
  Ambulance,
  ChevronRight,
  Mail,
  X,
  Send,
  ExternalLink
} from 'lucide-react';

const Login = ({ setActivePage }) => {
  const { login, logout, requestPasswordReset, verifyResetOtp, verifyAndResetPassword } = useAuth();
  const { isBn } = useLanguage();

  const [loginCategory, setLoginCategory] = useState('patient'); // 'patient' | 'other'
  const [activeRole, setActiveRole] = useState('patient'); // patient | doctor | lab | accounts | admin
  const [identifier, setIdentifier] = useState('P01');
  const [password, setPassword] = useState('patient123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot Password Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'verify' | 'done'
  const [forgotInput, setForgotInput] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotMeta, setForgotMeta] = useState(null);

  const openForgotModal = () => {
    setForgotStep('request');
    setForgotInput(identifier || '');
    setForgotOtp('');
    setForgotNewPass('');
    setForgotConfirmPass('');
    setForgotError('');
    setForgotMeta(null);
    setIsForgotOpen(true);
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotLoading(true);
    const res = await requestPasswordReset(forgotInput);
    setForgotLoading(false);
    if (res.success) {
      setForgotMeta(res);
      setForgotStep('verify_otp');
    } else {
      setForgotError(res.message || (isBn ? 'অ্যাকাউন্ট পাওয়া যায়নি।' : 'Account not found.'));
    }
  };

  const handleVerifyOtpStep = (e) => {
    e.preventDefault();
    setForgotError('');
    const res = verifyResetOtp(forgotOtp);
    if (res.success) {
      setForgotStep('new_password');
    } else {
      setForgotError(res.message || (isBn ? 'ভুল ওটিপি কোড!' : 'Invalid OTP code.'));
    }
  };

  const handleSetNewPassword = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (forgotNewPass !== forgotConfirmPass) {
      setForgotError(isBn ? 'নতুন পাসওয়ার্ড দুটি মিলছে না!' : 'Passwords do not match.');
      return;
    }
    setForgotLoading(true);
    const res = await verifyAndResetPassword(forgotOtp, forgotNewPass);
    setForgotLoading(false);
    if (res.success) {
      setForgotStep('done');
      setIdentifier(res.targetId);
      setPassword(forgotNewPass);
    } else {
      setForgotError(res.message || (isBn ? 'পাসওয়ার্ড পরিবর্তন করা যায়নি।' : 'Failed to reset password.'));
    }
  };

  // Pre-configured demo credentials for instantaneous testing
  const demoAccounts = {
    patient: {
      role: 'patient',
      id: 'P01',
      pass: 'patient123',
      nameBn: 'রোগী পোর্টাল',
      nameEn: 'Patient Vault',
      badgeBn: 'PID: P01',
      badgeEn: 'PID: P01',
      color: 'teal',
      icon: User,
      descBn: 'প্রেসক্রিপশন, ল্যাব টেস্ট রিপোর্ট ও ডাক্তার অ্যাপয়েন্টমেন্ট হিস্ট্রি',
      descEn: 'Prescriptions, lab test reports and appointment history'
    },
    doctor: {
      role: 'doctor',
      id: 'D101',
      pass: 'doctor123',
      nameBn: 'ডাক্তার চেম্বার',
      nameEn: 'Doctor Chamber',
      badgeBn: 'ID: D101',
      badgeEn: 'ID: D101',
      color: 'purple',
      icon: Stethoscope,
      descBn: 'দৈনিক রোগীর সিরিয়াল, ই-প্রেসক্রিপশন রাইটার ও ক্লিনিকাল নোটস',
      descEn: 'Daily patient queue, e-prescription writer and clinical notes'
    },
    lab: {
      role: 'lab',
      id: 'L101',
      pass: 'lab123',
      nameBn: 'ডায়াগনস্টিক ল্যাব',
      nameEn: 'Diagnostic LIMS',
      badgeBn: 'ID: L101',
      badgeEn: 'ID: L101',
      color: 'sky',
      icon: FlaskConical,
      descBn: 'প্যারামিটার এন্ট্রি, বারকোড ভেরিফিকেশন ও টেস্ট রেজাল্ট অনুমোদন',
      descEn: 'Test parameter entry, barcode scan & pathology report sign-off'
    },
    accounts: {
      role: 'accounts',
      id: 'A101',
      pass: 'account123',
      nameBn: 'অ্যাকাউন্টস সেকশন',
      nameEn: 'Hospital Billing',
      badgeBn: 'ID: A101',
      badgeEn: 'ID: A101',
      color: 'emerald',
      icon: Landmark,
      descBn: 'ইনভয়েস জেনারেশন, বিকাশ/নগদ পেমেন্ট রিকনসিলিয়েশন ও ক্যাশ কাউন্টার',
      descEn: 'Invoice generation, bKash/Nagad verification and billing'
    },
    admin: {
      role: 'admin',
      id: 'ADMIN',
      pass: 'admin123',
      nameBn: 'সেন্ট্রাল অ্যাডমিন',
      nameEn: 'System Command',
      badgeBn: 'ID: ADMIN',
      badgeEn: 'ID: ADMIN',
      color: 'rose',
      icon: ShieldCheck,
      descBn: 'হাসপাতাল কমান্ড সেন্টার, ডাক্তার, ল্যাব ও অ্যাকাউন্টস ম্যানেজমেন্ট',
      descEn: 'Hospital command center, staff credentials control'
    }
  };

  const switchCategory = (cat) => {
    setLoginCategory(cat);
    setErrorMsg('');
    if (cat === 'patient') {
      selectRole('patient');
    } else {
      const nextRole = activeRole === 'patient' ? 'doctor' : activeRole;
      selectRole(nextRole);
    }
  };

  const selectRole = (roleKey) => {
    setActiveRole(roleKey);
    setErrorMsg('');
    const acc = demoAccounts[roleKey];
    if (acc) {
      setIdentifier(acc.id);
      setPassword(acc.pass);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await login(identifier, password);
    setLoading(false);

    if (res.success) {
      const role = String(res.user?.role || '').toLowerCase();

      // Enforce category separation: Patient tab -> only patient; Other tab -> only staff/admin
      if (loginCategory === 'patient' && role !== 'patient') {
        logout();
        setErrorMsg(
          isBn
            ? 'ডাক্তার, ল্যাব, বিলিং বা অ্যাডমিন হিসেবে লগইন করতে উপরের "অন্যান্য লগইন" ট্যাব ব্যবহার করুন।'
            : 'Please switch to "Other Login" above to sign in as Staff or Admin.'
        );
        return;
      }
      if (loginCategory === 'other' && role === 'patient') {
        logout();
        setErrorMsg(
          isBn
            ? 'রোগী হিসেবে লগইন করতে উপরের "রোগী লগইন" ট্যাব ব্যবহার করুন।'
            : 'Please switch to "Patient Login" above to sign in as a Patient.'
        );
        return;
      }

      if (role === 'doctor') {
        setActivePage('doctor-portal');
      } else if (role === 'lab_staff') {
        setActivePage('lab-portal');
      } else if (role === 'accountant') {
        setActivePage('accounts-portal');
      } else if (role === 'admin') {
        setActivePage('admin');
      } else {
        setActivePage('patient-dashboard');
      }
    } else {
      setErrorMsg(
        res.message || 
        (isBn 
          ? 'লগইন ব্যর্থ হয়েছে। আপনার আইডি নম্বর অথবা পাসওয়ার্ড পুনরায় পরীক্ষা করুন।' 
          : 'Login failed. Please verify your ID or password.')
      );
    }
  };

  const currentAcc = demoAccounts[activeRole] || demoAccounts.patient;
  const RoleIcon = currentAcc.icon;

  return (
    <div className="relative min-h-[92vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-[#080C14] transition-colors overflow-hidden">
      
      {/* Ambient background glowing orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/10 dark:bg-teal-500/15 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-sky-500/10 dark:bg-sky-500/15 rounded-full blur-3xl pointer-events-none -z-10"></div>

      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* ========================================================
            LEFT COLUMN: BRAND SHOWCASE & TRUST HIGHLIGHTS (DESKTOP)
           ======================================================== */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-teal-50/90 via-sky-50/70 to-emerald-50/80 dark:from-[#0B1526] dark:via-[#080F1E] dark:to-[#040811] border border-teal-200/80 dark:border-slate-800 shadow-xl dark:shadow-2xl relative overflow-hidden backdrop-blur-xl transition-colors">
          
          {/* Subtle Grid Accent */}
          <div className="absolute inset-0 bg-[radial-gradient(#0d9488_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.08] dark:opacity-10 pointer-events-none"></div>

          <div>
            {/* Bespoke Medical Cross + ECG Pulse Logo */}
            <div className="flex items-center gap-3.5 mb-8">
              <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 via-teal-400 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-teal-500/30 shrink-0">
                <svg className="w-7 h-7" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 6C16 4.89543 16.8954 4 18 4H22C23.1046 4 24 4.89543 24 6V14H32C33.1046 14 34 14.8954 34 16V20C34 21.1046 33.1046 22 32 22H24V32C24 33.1046 23.1046 34 22 34H18C16.8954 34 16 33.1046 16 32V22H8C6.89543 22 6 21.1046 6 20V16C6 14.8954 6.89543 14 8 14H16V6Z" fill="white" fillOpacity="0.22" />
                  <path d="M5 20H13L16 11L21 28L25 15L28 22H35" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="28" cy="22" r="2.2" fill="#5EEAD4" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white font-sans">
                    Shastho<span className="text-teal-600 dark:text-teal-400">Pulse</span>
                  </span>
                  <span className="text-[10px] font-bold bg-teal-100 dark:bg-teal-500/20 text-teal-800 dark:text-teal-300 px-2 py-0.5 rounded-full border border-teal-200 dark:border-teal-500/30">
                    BD HEALTH
                  </span>
                </div>
                <div className="text-xs text-teal-700 dark:text-teal-200/80 font-medium font-bn">
                  {isBn ? 'ডিজিটাল স্মার্ট স্বাস্থ্যসেবা ও পেশেন্ট ভল্ট' : 'Digital Smart Healthcare & Patient Vault'}
                </div>
              </div>
            </div>

            {/* Hero Heading & Value Proposition */}
            <div className="space-y-3 mb-8">
              <h1 className="text-3xl xl:text-4xl font-black text-slate-900 dark:text-white leading-tight font-bn">
                {isBn ? (
                  <>
                    আপনার স্বাস্থ্য সুরক্ষায় <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-sky-600 to-teal-500 dark:from-teal-400 dark:via-sky-300 dark:to-teal-200">
                      ডিজিটাল সমন্বিত স্পন্দন
                    </span>
                  </>
                ) : (
                  <>
                    Connected Digital Healthcare <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-sky-600 to-teal-500 dark:from-teal-400 dark:via-sky-300 dark:to-teal-200">
                      At Your Fingertips
                    </span>
                  </>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-bn">
                {isBn 
                  ? 'এক প্ল্যাটফর্মেই বিএমডিসি ভেরিফাইড ডাক্তার কনসালটেশন, প্রেসক্রিপশন হিস্ট্রি, অনলাইন ডায়াগনস্টিক রিপোর্ট এবং ২৪/৭ জরুরি অ্যাম্বুলেন্স সেবা।'
                  : 'All-in-one portal for BMDC-registered doctors, encrypted patient health vault, accredited laboratory diagnostics, and 24/7 emergency dispatch.'}
              </p>
            </div>

            {/* 3 Interactive Feature Pills */}
            <div className="space-y-3 mb-8">
              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/80 dark:bg-white/5 border border-teal-100 dark:border-white/10 shadow-sm backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {isBn ? '১০০% বিএমডিসি ও ডিজিএইচএস ভেরিফাইড' : 'BMDC & DGHS Verified Doctors'}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-bn">
                    {isBn ? 'প্রত্যেক চিকিৎসকের পেশাগত লাইসেন্স সরাসরি ডাটাবেসে ভেরিফাইড।' : 'All medical specialists are authenticated against national medical registries.'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/80 dark:bg-white/5 border border-sky-100 dark:border-white/10 shadow-sm backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {isBn ? 'আজীবন এনক্রিপ্টেড পেশেন্ট রেকর্ড (PID)' : 'Encrypted Lifetime Patient Vault (PID)'}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-bn">
                    {isBn ? 'আপনার প্রেসক্রিপশন ও টেস্ট রিপোর্ট সুরক্ষিত থাকবে সবসময়।' : 'Prescriptions and lab records secured with end-to-end 256-bit encryption.'}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/80 dark:bg-white/5 border border-rose-100 dark:border-white/10 shadow-sm backdrop-blur-md">
                <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                  <Ambulance className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {isBn ? '১৫ মিনিটে ইমার্জেন্সি রেসপন্স' : '15-Minute Emergency Network'}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 font-bn">
                    {isBn ? 'জাতীয় জরুরি সেবা ৯৯৯ ও হাসপাতাল অ্যাম্বুলেন্স কন্ট্রোল কানেক্টেড।' : 'Fastest emergency ambulance dispatch with live GPS tracking across 64 districts.'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Compliance & Security Assurance */}
          <div className="pt-6 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
              <span>256-Bit SSL Encrypted Vault</span>
            </div>
            <div className="text-teal-700 dark:text-teal-300 font-bold">
              DGHS Approved Platform
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              setIdentifier('admin');
              setPassword('admin123');
              setErrorMsg('');
              setLoading(true);
              const res = await login('admin', 'admin123');
              setLoading(false);
              if (res.success) {
                setActivePage('admin');
              } else {
                setErrorMsg(res.message || 'Login failed');
              }
            }}
            className="w-full mt-4 py-2 px-3 bg-gradient-to-r from-slate-900 to-blue-950 text-white hover:from-slate-800 hover:to-blue-900 rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg border border-slate-700/60"
          >
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>1-Click Admin Login (আইডি: admin | পাসওয়ার্ড: admin123)</span>
          </button>
        </div>

        {/* ========================================================
            RIGHT COLUMN: INTERACTIVE AUTH & ROLE-SWITCHER CARD
           ======================================================== */}
        <div className="col-span-1 lg:col-span-6 flex flex-col justify-center">
          <div className="bg-white/95 dark:bg-[#0F172A]/90 backdrop-blur-2xl p-6 sm:p-9 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl dark:shadow-2xl transition-all">
            
            {/* Header: Title & Language Hint */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-[11px] font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>{isBn ? 'স্বাস্থ্যপালস অথেন্টিকেশন' : 'ShasthoPulse Authentication'}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">v2.4 Live</span>
              </div>

              <h2 className="mt-3 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight font-bn">
                {isBn ? 'অ্যাকাউন্টে সাইন ইন করুন' : 'Sign In to Your Portal'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-bn">
                {isBn 
                  ? 'আপনার নির্দিষ্ট ভূমিকা সিলেক্ট করুন এবং শুধুমাত্র সিস্টেম আইডি ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।' 
                  : 'Select your role below or enter your registered system ID and password.'}
              </p>
            </div>

            {/* Primary Top Login Mode Switcher: Patient Login vs Other Login */}
            <div className="mb-5">
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => switchCategory('patient')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                    loginCategory === 'patient'
                      ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>{isBn ? 'রোগী লগইন' : 'Patient Login'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchCategory('other')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                    loginCategory === 'other'
                      ? 'bg-slate-900 dark:bg-purple-700 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isBn ? 'অন্যান্য লগইন (স্টাফ ও অ্যাডমিন)' : 'Other Login (Staff & Admin)'}</span>
                </button>
              </div>
            </div>

            {/* 1-Click Role Switcher Segmented Tabs */}
            <div className="mb-6">
              {loginCategory === 'other' && (
                <>
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider flex items-center justify-between">
                    <span>{isBn ? 'স্টাফ / অ্যাডমিন রোল নির্বাচন করুন:' : 'Select Staff / Admin Role:'}</span>
                    <span className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold">{isBn ? 'সরাসরি টেস্ট করুন' : 'Instant Demo Test'}</span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    {/* Doctor */}
                    <button
                      type="button"
                      onClick={() => selectRole('doctor')}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-center transition-all ${
                        activeRole === 'doctor'
                          ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-md border border-purple-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Stethoscope className="w-4 h-4 mb-1" />
                      <span className="text-[11px] font-bold leading-none">{isBn ? 'ডাক্তার' : 'Doctor'}</span>
                    </button>

                    {/* Lab */}
                    <button
                      type="button"
                      onClick={() => selectRole('lab')}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-center transition-all ${
                        activeRole === 'lab'
                          ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-md border border-sky-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <FlaskConical className="w-4 h-4 mb-1" />
                      <span className="text-[11px] font-bold leading-none">{isBn ? 'ল্যাব' : 'Lab'}</span>
                    </button>

                    {/* Accounts */}
                    <button
                      type="button"
                      onClick={() => selectRole('accounts')}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-center transition-all ${
                        activeRole === 'accounts'
                          ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-md border border-emerald-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Landmark className="w-4 h-4 mb-1" />
                      <span className="text-[11px] font-bold leading-none">{isBn ? 'বিলিং' : 'Billing'}</span>
                    </button>

                    {/* Admin */}
                    <button
                      type="button"
                      onClick={() => selectRole('admin')}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl text-center transition-all ${
                        activeRole === 'admin'
                          ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-md border border-rose-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 mb-1" />
                      <span className="text-[11px] font-bold leading-none">{isBn ? 'অ্যাডমিন' : 'Admin'}</span>
                    </button>
                  </div>
                </>
              )}

              {/* Active Role Quick Context Card */}
              <div className="mt-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                    <RoleIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                      <span>{isBn ? currentAcc.nameBn : currentAcc.nameEn}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {isBn ? currentAcc.badgeBn : currentAcc.badgeEn}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 font-bn">
                      {isBn ? currentAcc.descBn : currentAcc.descEn}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => selectRole(activeRole)}
                  className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[10px] font-bold shrink-0 transition-colors"
                >
                  {isBn ? 'ফিল করুন' : 'Auto Fill'}
                </button>
              </div>
            </div>

            {/* Error Notification */}
            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="font-bn">{errorMsg}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Field 1: Identifier */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between font-bn">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                    <span>{isBn ? 'ইউজার আইডি নম্বর (User ID) *' : 'User ID Number *'}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">P01, D101, L101, A101, ADMIN</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={isBn ? 'যেমন: P01, D101, L101, A101, ADMIN' : 'e.g. P01, D101, L101, A101, ADMIN'}
                    className="w-full text-xs sm:text-sm px-4 py-3 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all font-mono text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {/* Field 2: Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between font-bn">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{isBn ? 'গোপন পাসওয়ার্ড *' : 'Account Password *'}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">patient123 / password123</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs sm:text-sm pl-4 pr-11 py-3 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all font-mono text-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password Row */}
              <div className="flex items-center justify-between text-xs pt-1 font-bn">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-400 select-none">
                  <input 
                    type="checkbox" 
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-teal-600 focus:ring-teal-500 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700" 
                  />
                  <span>{isBn ? 'ডিভাইসে মনে রাখুন' : 'Remember this session'}</span>
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-teal-600 dark:text-teal-400 hover:underline font-semibold"
                >
                  {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                </button>
              </div>

              {/* Submit CTA Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 via-teal-500 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25 active:scale-[0.99] transition-all disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span className="font-bn">{isBn ? 'যাচাই করা হচ্ছে...' : 'Verifying credentials...'}</span>
                    </div>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span className="font-bn">{isBn ? 'সরাসরি সাইন ইন করুন' : 'Sign In to Portal'}</span>
                      <ArrowRight className="w-4 h-4 ml-1 opacity-75" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Bottom New Patient Registration Link */}
            <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-bn">
                {isBn ? 'নতুন রোগী হিসেবে অ্যাকাউন্ট নেই?' : "Don't have a Patient Account?"}
              </span>
              <button
                type="button"
                onClick={() => setActivePage('register')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-500/30 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/60 font-bold transition-colors font-bn"
              >
                <span>{isBn ? 'নতুন পেশেন্ট আইডি (PID) তৈরি করুন' : 'Create Patient PID'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* ========================================================
          EMAIL-VERIFIED FORGOT PASSWORD MODAL
         ======================================================== */}
      {isForgotOpen && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setIsForgotOpen(false); }}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in duration-150">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-teal-700 to-sky-800 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base">
                    {isBn ? 'ইমেইলের মাধ্যমে পাসওয়ার্ড রিসেট' : 'Reset Password via Email'}
                  </h3>
                  <p className="text-[11px] text-teal-100">
                    {isBn ? 'আপনার নিবন্ধিত ইমেইলে ভেরিফিকেশন কোড পাঠানো হবে' : 'A 6-digit verification code will be sent to your email'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsForgotOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-rose-600 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {forgotError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{forgotError}</span>
                </div>
              )}

              {forgotStep === 'request' && (
                <form onSubmit={handleSendResetCode} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      {isBn ? 'আপনার ইউজার আইডি বা নিবন্ধিত ইমেইল *' : 'Enter User ID or Registered Email *'}
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={forgotInput}
                      onChange={(e) => setForgotInput(e.target.value)}
                      placeholder={isBn ? 'যেমন: P01, P15 অথবা name@gmail.com' : 'e.g. P01, P15 or name@gmail.com'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {forgotLoading
                        ? (isBn ? 'ইমেইলে কোড পাঠানো হচ্ছে...' : 'Sending Verification Code...')
                        : (isBn ? 'ইমেইলে ভেরিফিকেশন কোড পাঠান' : 'Send Verification Code to Email')}
                    </span>
                  </button>
                </form>
              )}

              {forgotStep === 'verify_otp' && forgotMeta && (
                <form onSubmit={handleVerifyOtpStep} className="space-y-4 text-xs">
                  <div className={`p-3.5 rounded-2xl border space-y-1.5 ${
                    forgotMeta.smtpDelivered
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                  }`}>
                    <div className={`flex items-center gap-2 font-bold ${
                      forgotMeta.smtpDelivered ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'
                    }`}>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {forgotMeta.smtpDelivered
                          ? (isBn ? `আপনার Gmail (${forgotMeta.maskedEmail})-এ ওটিপি পাঠানো হয়েছে!` : `OTP sent to your Gmail (${forgotMeta.maskedEmail})!`)
                          : (isBn ? `Gmail SMTP কনফিগার করা নেই` : `Gmail SMTP Not Configured Yet`)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {forgotMeta.smtpDelivered
                        ? (isBn
                            ? `আপনার ইমেইল (${forgotMeta.maskedEmail}) ইনবক্স চেক করে ৬-সংখ্যার ওটিপি লিখুন।`
                            : `Check your Gmail inbox (${forgotMeta.maskedEmail}) and enter the 6-digit OTP below.`)
                        : (isBn
                            ? `রিয়েল Gmail ইনবক্সে ওটিপি পেতে backend/.env ফাইলে আপনার Gmail ও 16-digit App Password সেট করে "node backend/mailer-server.js" চালু করুন।`
                            : `To receive real OTP emails in Gmail, add your Gmail & 16-digit App Password in backend/.env and run "node backend/mailer-server.js".`)}
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      {isBn ? 'ইমেইল / এসএমএস থেকে পাওয়া ৬-সংখ্যার ওটিপি লিখুন *' : 'Enter 6-Digit OTP from Email / SMS *'}
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      maxLength={6}
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold tracking-[0.4em] text-center text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-md transition-all"
                  >
                    {isBn ? 'ওটিপি যাচাই করুন' : 'Verify OTP'}
                  </button>
                </form>
              )}

              {forgotStep === 'new_password' && forgotMeta && (
                <form onSubmit={handleSetNewPassword} className="space-y-4 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      {isBn
                        ? `ওটিপি যাচাই সম্পন্ন হয়েছে (${forgotMeta.targetId}) — এখন নতুন পাসওয়ার্ড সেট করুন`
                        : `OTP Verified (${forgotMeta.targetId}) — Set your new password`}
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {isBn ? 'নতুন পাসওয়ার্ড *' : 'New Password *'}
                    </label>
                    <input
                      type="password"
                      required
                      autoFocus
                      value={forgotNewPass}
                      onChange={(e) => setForgotNewPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm New Password *'}
                    </label>
                    <input
                      type="password"
                      required
                      value={forgotConfirmPass}
                      onChange={(e) => setForgotConfirmPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition-all"
                  >
                    {forgotLoading
                      ? (isBn ? 'আপডেট হচ্ছে...' : 'Saving Password...')
                      : (isBn ? 'নতুন পাসওয়ার্ড সেভ করুন' : 'Save New Password')}
                  </button>
                </form>
              )}

              {forgotStep === 'done' && (
                <div className="text-center py-4 space-y-4">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 dark:text-white">
                    {isBn ? 'পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে!' : 'Password Reset Successful!'}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {isBn
                      ? `এখন আপনার আইডি (${forgotMeta?.targetId}) ও নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারবেন।`
                      : `You can now sign in with your ID (${forgotMeta?.targetId}) and your new password.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsForgotOpen(false)}
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md"
                  >
                    {isBn ? 'নতুন পাসওয়ার্ড দিয়ে লগইন করুন' : 'Proceed to Sign In'}
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Login;
