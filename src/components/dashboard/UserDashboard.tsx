import React from 'react';
import { 
  LayoutDashboard, 
  Radio, 
  Pill, 
  Droplet, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  MapPin, 
  User, 
  ArrowRight, 
  Phone,
  Sparkles,
  Lock
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';

export const UserDashboard: React.FC = () => {
  const { emergencyRequests, setActiveTab, setMedicineSearchQuery, setSelectedBloodGroup } = useEmergency();
  const { user, openAadhaarModal } = useAuth();

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/30 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <LayoutDashboard className="w-3.5 h-3.5" /> Emergency User Control Center
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Active Dashboard & SOS Status
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Track active emergency requests and access saved regional resources for {user?.name || 'PulseNet User'}.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('HOME')}
          className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/25 transition-all"
        >
          <Radio className="w-4 h-4 animate-pulse" /> Launch New Emergency Request
        </button>
      </div>

      {/* Grid Layout: Active Requests & Emergency Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Active Requests */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
              <span>Active Emergency Requests ({emergencyRequests.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Live Status Stream</span>
          </div>

          <div className="space-y-3">
            {emergencyRequests.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-xl space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-white shrink-0 ${
                      req.requestType === 'BLOOD' ? 'bg-rose-600' : 'bg-emerald-600'
                    }`}>
                      {req.requestType === 'BLOOD' ? (req.bloodGroup || 'O+') : <Pill className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-bold text-white text-base">{req.patientName}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" /> {req.hospitalName} ({req.locationName})
                      </div>
                    </div>
                  </div>

                  <Badge status={req.urgency} size="sm" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-slate-950 text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-semibold">Request ID</span>
                    <span className="font-bold text-slate-200">{req.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-semibold">Requirement</span>
                    <span className="font-bold text-rose-400">
                      {req.requestType === 'BLOOD' ? `${req.unitsNeeded || 2} Units Blood` : req.medicineName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-semibold">Matched Nodes</span>
                    <span className="font-bold text-emerald-400">{req.matchedCount} Nearby Responders</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-semibold">Broadcasting</span>
                    <span className="font-bold text-sky-400">{req.createdAt}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/60">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" /> Contact Phone: <strong className="text-slate-200">{req.contactPhone}</strong>
                  </span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Signal Active Across Regional Network
                  </span>
                </div>
              </div>
            ))}

            {emergencyRequests.length === 0 && (
              <div className="p-8 text-center rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-400 text-xs">
                No active emergency requests created yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Emergency Profile & Saved Resources */}
        <div className="space-y-6">
          
          {/* Digital Emergency Health Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0F172A] border border-slate-700 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-sky-400" />
                <h3 className="font-extrabold text-white text-sm">Emergency Medical Card</h3>
              </div>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                user?.aadhaarVerified 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-amber-500/20 text-amber-400'
              }`}>
                {user?.aadhaarVerified ? 'UIDAI Verified' : 'Standard ID'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-slate-200">
                    <User className="w-6 h-6 text-slate-400" />
                  </div>
                )}
                {user?.aadhaarVerified && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 flex items-center justify-center text-[9px] text-white">
                    ✓
                  </div>
                )}
              </div>
              <div>
                <div className="font-bold text-white text-sm">{user?.name || 'Arun Mehta'}</div>
                <div className="text-xs text-slate-400">Blood Group Preference: <strong className="text-rose-400">{user?.bloodGroup || 'O+'}</strong></div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Emergency Contact:</span>
                <strong className="text-slate-200">{user?.phone || '+91 98765 00000'}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Primary Region:</span>
                <strong className="text-slate-200">{user?.locality || 'Central Metro'}</strong>
              </div>
              {user?.abhaId && (
                <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800/80">
                  <span>ABHA Health ID:</span>
                  <strong className="text-sky-400 font-mono text-[11px]">{user.abhaId}</strong>
                </div>
              )}
            </div>

            {!user?.aadhaarVerified ? (
              <button
                onClick={openAadhaarModal}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-orange-600 via-rose-600 to-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify Aadhaar e-KYC</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('DASHBOARD')}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <span>View Full Digital ABHA Card</span>
              </button>
            )}
          </div>

          {/* Quick Shortcuts */}
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 text-xs shadow-xl">
            <h3 className="font-bold text-white uppercase tracking-wider text-xs">Quick Search Shortcuts</h3>
            
            <button
              onClick={() => {
                setMedicineSearchQuery('Paracetamol');
                setActiveTab('MEDICINE');
              }}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left text-slate-300 flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2">
                <Pill className="w-4 h-4 text-emerald-400" /> Search Paracetamol 500mg
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <button
              onClick={() => {
                setSelectedBloodGroup('O-');
                setActiveTab('BLOOD');
              }}
              className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-left text-slate-300 flex items-center justify-between transition-colors"
            >
              <span className="flex items-center gap-2">
                <Droplet className="w-4 h-4 text-rose-500" /> Locate O- Universal Donors
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
