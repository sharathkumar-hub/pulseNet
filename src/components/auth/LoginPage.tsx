import React, { useState } from 'react';
import { 
  Activity, 
  Mail, 
  Lock, 
  ArrowRight, 
  ChevronDown, 
  Sparkles, 
  X, 
  ShieldCheck, 
  Eye, 
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useAuth, UserRole } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

// ── ROLE LABELS ─────────────────────────────────────────────────────────────
const ROLE_LABELS: Record<UserRole, string> = {
  PATIENT: 'Patient / Requester',
  PHARMACY: 'Pharmacy Chemist',
  DONOR: 'Blood Donor',
  HOSPITAL: 'Hospital Facility',
  BLOOD_BANK: 'Blood Bank Center',
  ADMIN: 'System Administrator',
};

// ── COMPONENT ────────────────────────────────────────────────────────────────
export const LoginPage: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { 
    login, 
    setActiveAuthView, 
    openOAuthModal, 
    openAadhaarModal 
  } = useAuth();
  const { showToast } = useToast();

  const [authMethod, setAuthMethod] = useState<'SOCIAL_AADHAAR' | 'EMAIL'>('EMAIL');
  const [selectedRole, setSelectedRole] = useState<UserRole>('PATIENT');
  const [roleOpen, setRoleOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setFormError('Email and password are required.');
      return;
    }
    setFormError(null);
    setIsSubmitting(true);
    const res = await login(email, selectedRole, password);
    setIsSubmitting(false);
    if (res.success) {
      showToast(`Signed in as ${ROLE_LABELS[selectedRole]}!`, 'success');
      if (onClose) onClose();
    } else {
      const msg = res.message || 'Login failed. Please check your credentials.';
      setFormError(msg);
      showToast(msg, 'error');
    }
  };

  const handleOAuthClick = (provider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN') => {
    openOAuthModal(provider);
  };

  const handleAadhaarClick = () => {
    openAadhaarModal();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Card */}
      <div className="relative rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">

        {/* Subtle top accent gradient */}
        <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-rose-500 to-emerald-500" />

        <div className="p-6 sm:p-7 space-y-5">

          {/* Close Button (if shown in modal mode) */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Logo + Heading */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 mx-auto shadow-inner">
              <Activity className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Sign in to Pulse<span className="text-rose-500">Net</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Emergency Healthcare & Real-Time Discovery Network
              </p>
            </div>
          </div>

          {/* Top Method Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold">
            <button
              type="button"
              onClick={() => setAuthMethod('SOCIAL_AADHAAR')}
              className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'SOCIAL_AADHAAR'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant SSO & Aadhaar</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthMethod('EMAIL')}
              className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                authMethod === 'EMAIL'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-md'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email & Password</span>
            </button>
          </div>

          {/* ════════════════ METHOD 1: SOCIAL OAUTH + AADHAAR ════════════════ */}
          {authMethod === 'SOCIAL_AADHAAR' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              
              {/* Prominent Aadhaar e-KYC Login Card */}
              <button
                type="button"
                onClick={handleAadhaarClick}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-orange-500/15 via-rose-500/10 to-emerald-500/15 hover:from-orange-500/25 hover:to-emerald-500/25 border-2 border-orange-500/40 hover:border-orange-500 transition-all text-left shadow-md group flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-emerald-600 text-white flex items-center justify-center font-bold shadow-md shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                        UIDAI Aadhaar e-KYC Login
                      </span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                        ABHA ID
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      12-Digit UID & OTP verification with instant health ID linkage
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-orange-500 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">or continue with OAuth</span>
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              </div>

              {/* Social Login Buttons */}
              <div className="space-y-2">
                
                {/* Google */}
                <button
                  type="button"
                  onClick={() => handleOAuthClick('GOOGLE')}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-3 transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                {/* GitHub */}
                <button
                  type="button"
                  onClick={() => handleOAuthClick('GITHUB')}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-3 transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-slate-900 dark:fill-white shrink-0" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <span>Continue with GitHub</span>
                </button>

                {/* LinkedIn */}
                <button
                  type="button"
                  onClick={() => handleOAuthClick('LINKEDIN')}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-3 transition-all shadow-sm"
                >
                  <svg className="w-4 h-4 fill-[#0A66C2] shrink-0" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <span>Continue with LinkedIn</span>
                </button>

              </div>

            </div>
          )}

          {/* ════════════════ METHOD 2: STANDARD EMAIL & PASSWORD ════════════════ */}
          {authMethod === 'EMAIL' && (
            <form onSubmit={handleSubmit} className="space-y-3.5 animate-in fade-in duration-150">
              
              {/* Inline error box */}
              {formError && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold leading-snug">{formError}</p>
                </div>
              )}

              {/* Role selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Sign in as
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setRoleOpen(!roleOpen)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                  >
                    <span>{ROLE_LABELS[selectedRole]}</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {roleOpen && (
                    <div className="absolute z-20 left-0 right-0 mt-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-1.5 animate-in fade-in zoom-in-95 duration-100">
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => { setSelectedRole(r); setRoleOpen(false); setFormError(null); }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-between ${
                            selectedRole === r
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span>{ROLE_LABELS[r]}</span>
                          {selectedRole === r && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mt-1.5">
                  ⚠ Select the role that matches your registered account. Role mismatch will be rejected.
                </p>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setFormError(null); }}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button type="button" className="text-[11px] text-rose-500 hover:underline">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setFormError(null); }}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Sign In button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-600/25 mt-1"
              >
                {isSubmitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                  : <><span>Sign In as {ROLE_LABELS[selectedRole]}</span><ArrowRight className="w-4 h-4" /></>}
              </button>

            </form>
          )}

          {/* Create Account Switcher */}
          <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-1">
            New to PulseNet?{' '}
            <button
              type="button"
              onClick={() => setActiveAuthView('REGISTER')}
              className="font-bold text-rose-600 dark:text-rose-400 hover:underline"
            >
              Create an account
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
