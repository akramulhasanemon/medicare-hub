import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Search,
  FlaskConical,
  CheckCircle2,
  Clock,
  Activity,
  Printer,
  X,
  ShieldCheck,
  AlertCircle,
  Lock,
  LogIn
} from 'lucide-react';

const QuickReportTrackerModal = ({ isOpen, onClose, initialToken = '', setActivePage }) => {
  const { labBookings } = useData();
  const { user } = useAuth();
  const { isBn } = useLanguage();
  const [query, setQuery] = useState(initialToken);
  const [matchedBooking, setMatchedBooking] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const userRole = String(user?.role || '').toLowerCase();
  const isStaffOrAdmin = ['admin', 'lab_staff', 'doctor', 'accountant'].includes(userRole);

  // Reset search state whenever modal opens or logged-in user changes
  useEffect(() => {
    setMatchedBooking(null);
    setHasSearched(false);
    setQuery(initialToken || '');
  }, [isOpen, user?.id, user?.patient_id, initialToken]);

  // Strict privacy: Patients can ONLY access bookings belonging to their own logged-in Patient ID.
  // Never match by phone/name if the booking has a different patient_id!
  const accessibleBookings = useMemo(() => {
    if (!user) return [];
    if (isStaffOrAdmin) return labBookings;

    const myId = user.patient_id ? String(user.patient_id).trim().toUpperCase() : null;
    const myPhone = user.phone ? String(user.phone).trim() : null;
    const myName = user.name ? String(user.name).trim().toLowerCase() : null;

    return labBookings.filter((b) => {
      const bId = b.patient_id ? String(b.patient_id).trim().toUpperCase() : null;
      const bPhone = b.patient_phone ? String(b.patient_phone).trim() : null;
      const bName = b.patient_name ? String(b.patient_name).trim().toLowerCase() : null;

      // If booking has a patient_id and user has a patient_id, they MUST match strictly
      if (myId && bId) return bId === myId;
      // If user has patient_id but booking doesn't, do not leak other users' records
      if (myId && !bId) return false;
      // Fallback only when neither has patient_id
      if (myPhone && bPhone && bPhone === myPhone) return true;
      if (myName && bName && bName === myName) return true;
      return false;
    });
  }, [user, isStaffOrAdmin, labBookings]);

  if (!isOpen) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (!user || !query.trim()) return;

    setHasSearched(true);
    const q = query.trim().toUpperCase();

    // Search ONLY within accessibleBookings for the logged-in user
    let found = accessibleBookings.find(b => b.test_number && b.test_number.toUpperCase() === q);

    if (!found) {
      found = accessibleBookings.find(b => b.id && b.id.toUpperCase().includes(q));
    }

    if (!found) {
      found = accessibleBookings.find(b => b.patient_id && b.patient_id.toUpperCase() === q);
    }

    setMatchedBooking(found || null);
  };

  const isCompleted = matchedBooking?.status === 'Completed';
  const isConfirmed = matchedBooking?.status === 'Confirmed';

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
    >
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 via-sky-900 to-slate-900 p-6 text-white flex justify-between items-start">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500/30 text-cyan-200 border border-blue-400/30">
              <FlaskConical className="w-3.5 h-3.5" />
              {isBn ? 'লাইভ LIMS ডায়াগনস্টিক গেটওয়ে' : 'Live LIMS Diagnostic Gateway'}
            </div>
            <h3 className="text-xl font-black tracking-tight text-white">
              {isBn ? 'তাৎক্ষণিক ল্যাব রিপোর্ট ও টোকেন ট্র্যাকার' : 'Instant Lab Report & Token Tracker'}
            </h3>
            <p className="text-xs text-blue-200">
              {isBn
                ? 'শুধুমাত্র আপনার লগইন করা অ্যাকাউন্টের ৬-সংখ্যার টেস্ট টোকেন বা রোগী আইডি দিয়ে রিপোর্ট দেখুন।'
                : 'Track live specimen progress using your own logged-in Patient ID or 6-digit test token.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-600 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Strict Auth Gate: Must be logged in */}
        {!user ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-lg font-extrabold text-slate-900">
                {isBn ? 'রিপোর্ট দেখতে লগইন আবশ্যক' : 'Login Required to Track Reports'}
              </h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                {isBn
                  ? 'রোগীর গোপনীয়তা রক্ষার্থে শুধুমাত্র যার আইডি লগইন করা থাকবে, কেবল সেই নিজের ল্যাব রিপোর্ট ও টোকেন দেখতে পারবেন। অন্য কেউ দেখতে পারবে না।'
                  : 'For patient privacy, only the logged-in account holder can view and track their own lab reports and tokens. Unauthorized access is blocked.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (setActivePage) setActivePage('login');
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>{isBn ? 'লগইন করুন' : 'Sign In Now'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        ) : (
          /* Logged-in User Search & Results */
          <div className="p-6 space-y-5">
            {/* Logged-in Identity Banner */}
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-xs">
              <span className="text-blue-900 font-semibold">
                {isBn ? 'লগইনকৃত অ্যাকাউন্ট:' : 'Signed in as:'}{' '}
                <strong>{user.name}</strong> ({user.patient_id || user.staff_code || user.role})
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {isStaffOrAdmin
                  ? (isBn ? 'স্টাফ অ্যাক্সেস' : 'Staff Access')
                  : (isBn ? 'শুধুমাত্র নিজস্ব রিপোর্ট' : 'Private Access Only')}
              </span>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  required
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={isBn ? 'আপনার টেস্ট টোকেন বা রোগী আইডি লিখুন...' : 'Enter your Test Token or Patient ID...'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs shadow-sm transition-all flex items-center gap-1.5 shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{isBn ? 'ট্র্যাক করুন' : 'Track Now'}</span>
              </button>
            </form>

            {/* Quick Token Chips — ONLY for this logged-in user's accessible tests */}
            {accessibleBookings.filter(b => b.test_number).length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-400 font-semibold text-[11px]">
                  {isBn ? 'আপনার সাম্প্রতিক টেস্ট:' : 'Your Recent Tests:'}
                </span>
                {accessibleBookings.filter(b => b.test_number).slice(0, 3).map(b => (
                  <button
                    key={b.test_number}
                    type="button"
                    onClick={() => {
                      setQuery(b.test_number);
                      setMatchedBooking(b);
                      setHasSearched(true);
                    }}
                    className="px-2.5 py-0.5 rounded-lg font-mono font-bold text-[11px] bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 transition-all"
                  >
                    #{b.test_number} ({b.package_name.split(' ')[0]})
                  </button>
                ))}
              </div>
            )}

            {/* Search Result */}
            {matchedBooking ? (
              <div id="printable-tracker-slip" className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-blue-200 space-y-4 animate-in fade-in duration-200">
                <div className="flex justify-between items-start gap-3 border-b border-blue-200/60 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs text-blue-900 bg-blue-100 border border-blue-300 px-2.5 py-0.5 rounded-md shadow-xs">
                        {isBn ? 'টেস্ট টোকেন:' : 'Test Token:'} #{matchedBooking.test_number || matchedBooking.id}
                      </span>
                      <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-bold">
                        {isBn ? '✓ বিল পরিশোধিত' : '✓ Paid at Accounts'}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-slate-900 text-base mt-2">
                      {matchedBooking.package_name || matchedBooking.test_name}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {isBn ? 'রোগী:' : 'Patient:'} <strong>{matchedBooking.patient_name}</strong> (ID: {matchedBooking.patient_id || 'P01'})
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-mono font-black text-blue-900 text-base block">৳ {matchedBooking.price}</span>
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full inline-block mt-1 ${
                      isCompleted ? 'bg-emerald-100 text-emerald-800' :
                      isConfirmed ? 'bg-blue-100 text-blue-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {matchedBooking.status}
                    </span>
                  </div>
                </div>

                {/* 4-Step Progress Stepper */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-blue-600" />
                    {isBn ? 'লাইভ স্যাম্পল পাইপলাইন স্ট্যাটাস:' : 'Live Specimen Pipeline Status:'}
                  </span>
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                    <div className="p-2 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 mx-auto text-emerald-600 mb-0.5" />
                      <span>{isBn ? '১. বিল পরিশোধিত' : '1. Bill Paid'}</span>
                    </div>
                    <div className={`p-2 rounded-xl bg-white border font-bold ${
                      isCompleted || isConfirmed ? 'border-emerald-200 text-emerald-800' : 'border-amber-300 text-amber-800'
                    }`}>
                      {isCompleted || isConfirmed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 mx-auto text-emerald-600 mb-0.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 mx-auto text-amber-600 mb-0.5 animate-pulse" />
                      )}
                      <span>{isBn ? '২. স্যাম্পল গ্রহণ' : '2. Specimen'}</span>
                    </div>
                    <div className={`p-2 rounded-xl bg-white border font-bold ${
                      isCompleted ? 'border-emerald-200 text-emerald-800' : isConfirmed ? 'border-blue-300 text-blue-800' : 'border-slate-200 text-slate-400'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 mx-auto text-emerald-600 mb-0.5" />
                      ) : isConfirmed ? (
                        <Activity className="w-3.5 h-3.5 mx-auto text-blue-600 mb-0.5 animate-spin" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 mx-auto text-slate-300 mb-0.5" />
                      )}
                      <span>{isBn ? '৩. অ্যানালাইজার' : '3. Analyzer'}</span>
                    </div>
                    <div className={`p-2 rounded-xl bg-white border font-bold ${
                      isCompleted ? 'border-emerald-300 text-emerald-800 bg-emerald-50/50' : 'border-slate-200 text-slate-400'
                    }`}>
                      {isCompleted ? (
                        <ShieldCheck className="w-3.5 h-3.5 mx-auto text-emerald-600 mb-0.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 mx-auto text-slate-300 mb-0.5" />
                      )}
                      <span>{isBn ? '৪. ভেরিফাইড' : '4. Verified'}</span>
                    </div>
                  </div>
                </div>

                {/* Status Note & Action */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-blue-200/60">
                  <span className="text-[11px] text-slate-500 font-medium">
                    {isCompleted
                      ? (isBn ? 'প্যাথলজিস্ট কর্তৃক রিপোর্ট ভেরিফাই ও প্রকাশিত হয়েছে।' : 'Report released and certified by Pathologist.')
                      : (isBn ? 'আনুমানিক প্রকাশ: আজ ২ থেকে ৪ ঘণ্টার মধ্যে।' : 'Estimated release: today within 2 to 4 hours.')}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                    }}
                    className="print:hidden w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>
                      {isCompleted
                        ? (isBn ? 'অফিসিয়াল রিপোর্ট স্লিপ প্রিন্ট' : 'Print Official Report Slip')
                        : (isBn ? 'স্যাম্পল টোকেন স্লিপ প্রিন্ট' : 'Print Sample Token Slip')}
                    </span>
                  </button>
                </div>
              </div>
            ) : hasSearched ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
                <h4 className="font-bold text-slate-700 text-xs">
                  {isBn
                    ? `"${query}" এর জন্য আপনার অ্যাকাউন্টে কোনো রিপোর্ট পাওয়া যায়নি`
                    : `No matching report found for "${query}" under your account`}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {isBn
                    ? 'নিরাপত্তার স্বার্থে আপনি শুধুমাত্র আপনার নিজের লগইনকৃত রোগী আইডির রিপোর্টই দেখতে পারবেন।'
                    : 'For privacy, you can only track lab tests registered under your own logged-in Patient ID.'}
                </p>
              </div>
            ) : null}

          </div>
        )}

      </div>
    </div>
  );
};

export default QuickReportTrackerModal;
