import React, { useState, useEffect } from 'react';
import { ShieldCheck, X, AlertCircle, Building2, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { identityApi } from '../../services/api/identityApi';

export const AadhaarAuthModal: React.FC = () => {
  const { isAadhaarModalOpen, setIsAadhaarModalOpen } = useAuth();
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [status, setStatus] = useState<{ configured: boolean; message: string }>({
    configured: false,
    message: 'Checking KYC service gateway...',
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    attempted: boolean;
    configured: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isAadhaarModalOpen) return;
    let active = true;

    identityApi.getStatus().then((res) => {
      if (active) setStatus(res);
    });

    return () => {
      active = false;
    };
  }, [isAadhaarModalOpen]);

  if (!isAadhaarModalOpen) return null;

  const handleClose = () => {
    setIsAadhaarModalOpen(false);
    setVerificationResult(null);
    setAadhaarInput('');
  };

  const handleInitiateVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aadhaarInput || !consentGiven) return;

    setIsVerifying(true);
    try {
      const res = await identityApi.verify({
        documentType: 'AADHAAR',
        documentNumber: aadhaarInput.replace(/\s+/g, ''),
        consentGiven,
      });

      setVerificationResult({
        attempted: true,
        configured: res.configured,
        message: res.message,
      });
    } catch (err: any) {
      setVerificationResult({
        attempted: true,
        configured: false,
        message: err.message || 'Identity verification service request failed.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div 
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-orange-600 via-rose-600 to-emerald-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">
                Government Identity & e-KYC Architecture
              </h3>
              <p className="text-[11px] text-white/80">UIDAI / ABDM Identity Gateway Integration</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Real Service Architecture Notice */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500 dark:text-amber-400 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong className="text-xs font-bold block">
                  Legitimate Identity Verification Protocol
                </strong>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                  PulseNet does not simulate fake OTPs or issue counterfeit government badges. Official demographic decryption and ABHA generation require authorized government sandbox / production API credentials.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-amber-500/20 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              Status: <span className={status.configured ? 'text-emerald-500 font-bold' : 'text-rose-500 font-bold'}>
                {status.configured ? 'CONNECTED' : 'NOT CONFIGURED'}
              </span>
            </div>
          </div>

          {!verificationResult ? (
            <form onSubmit={handleInitiateVerification} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  12-Digit Aadhaar / National Health ID:
                </label>
                <input
                  type="text"
                  required
                  maxLength={14}
                  value={aadhaarInput}
                  onChange={(e) => setAadhaarInput(e.target.value)}
                  placeholder="e.g. 5482 9102 3847"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-mono tracking-wider focus:outline-none focus:border-rose-500"
                />
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
                <input
                  type="checkbox"
                  required
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span className="leading-snug">
                  I hereby provide voluntary consent to verify my identity via the authorized government KYC gateway for emergency healthcare responder assistance.
                </span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/25 flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isVerifying ? 'Checking Gateway...' : 'Initiate Identity Verification'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-left space-y-2">
                <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-sky-400" />
                  <span>Gateway Response</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {verificationResult.message}
                </p>
                {!verificationResult.configured && (
                  <div className="p-2.5 bg-slate-900 rounded-xl text-[11px] font-mono text-slate-300 border border-slate-800">
                    IDENTITY_PROVIDER_API_KEY=&lt;authorized_key&gt;<br />
                    IDENTITY_PROVIDER_BASE_URL=&lt;gateway_url&gt;
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md shadow-rose-600/30"
              >
                Return to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
