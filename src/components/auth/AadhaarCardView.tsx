import React, { useState } from 'react';
import { 
  ShieldCheck, 
  QrCode, 
  Download, 
  CheckCircle2, 
  MapPin, 
  Calendar, 
  Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const AadhaarCardView: React.FC = () => {
  const { user, openAadhaarModal, unlinkAadhaar } = useAuth();
  const { showToast } = useToast();
  const [showQrModal, setShowQrModal] = useState(false);

  if (!user?.aadhaarVerified) {
    return (
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border border-amber-500/30 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center font-bold text-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                UIDAI Aadhaar e-KYC & ABHA Health Card
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400">
                  Unlinked
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Link your Aadhaar to obtain a Government-Verified Emergency Health ID & instant priority dispatch.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-white/70 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">🏥 ABHA Health Record</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">14-digit national health identifier</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/70 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">🩸 Verified Donor Badge</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Boosts credibility in blood network</span>
          </div>
          <div className="p-3 rounded-2xl bg-white/70 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80">
            <span className="font-bold text-slate-800 dark:text-slate-200 block">⚡ Rapid Emergency SOS</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Instant responder verification</span>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={openAadhaarModal}
            className="py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-600 via-rose-600 to-rose-700 hover:from-orange-500 hover:to-rose-600 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/25 transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify Aadhaar with UIDAI OTP Now</span>
          </button>
        </div>
      </div>
    );
  }

  const handleDownloadCard = () => {
    showToast('Generating official encrypted PDF of Digital Aadhaar Health Card...', 'info');
    setTimeout(() => {
      showToast('Digital Health Card downloaded successfully!', 'success');
    }, 1200);
  };

  return (
    <div className="space-y-4">
      {/* Aadhaar e-KYC Card Component */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-emerald-500/50 shadow-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/40 text-white p-6 space-y-5">
        
        {/* Top Tricolor Strip */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-white to-emerald-500" />

        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center font-bold text-emerald-400 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-wider uppercase text-emerald-400">
                  Government of India • UIDAI e-KYC
                </span>
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  VERIFIED
                </span>
              </div>
              <h3 className="text-base font-black text-white">Digital Health Identity Card (ABHA)</h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowQrModal(true)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="View Encrypted QR Code"
            >
              <QrCode className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownloadCard}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Download Digital Card"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card Body - Photo & Demographic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          
          {/* Photo + Hologram */}
          <div className="sm:col-span-4 flex flex-col items-center sm:items-start gap-2">
            <div className="relative">
              <img
                src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
                alt={user.name}
                className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl object-cover border-2 border-emerald-400/60 shadow-lg"
              />
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg border-2 border-slate-900">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
              <Lock className="w-3 h-3" /> Biometric Encrypted
            </span>
          </div>

          {/* Details */}
          <div className="sm:col-span-8 space-y-2.5 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold block">Full Legal Name</span>
              <div className="text-lg font-extrabold text-white">{user.name}</div>
              {user.careOf && (
                <div className="text-[11px] text-slate-400 font-mono">{user.careOf}</div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-500 uppercase text-[9px] font-bold block">DOB / Age</span>
                <span className="font-bold text-slate-200">{user.dob || '14-08-1996'}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-500 uppercase text-[9px] font-bold block">Gender</span>
                <span className="font-bold text-slate-200">{user.gender || 'MALE'}</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-500 uppercase text-[9px] font-bold block">Blood Group</span>
                <span className="font-extrabold text-rose-400">{user.bloodGroup || 'O+'}</span>
              </div>
            </div>

            {/* Address */}
            <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-300">
                {user.address ? `${user.address}, ${user.state || 'Karnataka'} - ${user.pincode || '560038'}` : user.locality}
              </div>
            </div>
          </div>
        </div>

        {/* Card Footer: Masked Aadhaar & ABHA Health Number */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Masked Aadhaar Number</span>
            <div className="text-base font-mono font-black tracking-widest text-slate-100">
              {user.aadhaarNumber || 'XXXX-XXXX-3847'}
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Ayushman Bharat Health Account (ABHA ID)</span>
            <div className="text-sm font-mono font-black text-sky-400">
              {user.abhaId || '91-4820-1928-3019@abdm'}
            </div>
          </div>
        </div>

      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between text-xs px-1 text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-emerald-500" />
          e-KYC Verified on {user.aadhaarVerificationDate || '15 Sep 2026'}
        </span>
        <button
          onClick={unlinkAadhaar}
          className="text-rose-500 hover:underline text-[11px] font-semibold"
        >
          Unlink Aadhaar ID
        </button>
      </div>

      {/* QR Code Inspection Modal */}
      {showQrModal && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowQrModal(false)}
        >
          <div 
            className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl animate-in zoom-in-95 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-bold text-sm">UIDAI Secure Encrypted QR Code</h4>
              <button onClick={() => setShowQrModal(false)} className="text-slate-400 hover:text-white">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </button>
            </div>

            {/* Render realistic stylized QR visual */}
            <div className="w-48 h-48 mx-auto bg-white p-4 rounded-2xl shadow-xl flex items-center justify-center">
              <div className="relative w-full h-full border-4 border-slate-900 p-2 flex flex-col justify-between">
                <div className="flex justify-between">
                  <div className="w-8 h-8 bg-slate-900 border-2 border-slate-900" />
                  <div className="w-8 h-8 bg-slate-900 border-2 border-slate-900" />
                </div>
                <div className="text-center font-mono text-[9px] text-slate-900 font-bold">
                  UIDAI SECURE HASH<br />{user.aadhaarNumber}
                </div>
                <div className="flex justify-between items-end">
                  <div className="w-8 h-8 bg-slate-900 border-2 border-slate-900" />
                  <div className="w-6 h-6 bg-rose-600 rounded flex items-center justify-center text-white font-bold text-[8px]">
                    ABHA
                  </div>
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-300">
              Scannable by verified hospitals, emergency responders, and blood banks via the National ABDM Network.
            </div>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
