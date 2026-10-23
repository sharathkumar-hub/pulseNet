import React, { useState } from 'react';
import { Heart, Radio, ShieldCheck, MapPin, Phone, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { useAuth } from '../../context/AuthContext';

export const DonorDashboardView: React.FC = () => {
  const { donors, toggleDonorAvailability, emergencyRequests } = useEmergency();
  const { user } = useAuth();

  const [isAvailable, setIsAvailable] = useState(true);
  const [acceptedRequests, setAcceptedRequests] = useState<string[]>([]);

  const handleAcceptRequest = (id: string) => {
    setAcceptedRequests(prev => [...prev, id]);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Heart className="w-3.5 h-3.5 fill-rose-500" /> Voluntary Blood Donor Dashboard
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome, {user?.name || 'Rahul Verma'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Registered <strong className="text-rose-400 font-extrabold">{user?.bloodGroup || 'O-'} Universal Donor</strong> • Proximity Alerts Active.
          </p>
        </div>

        {/* Main Availability Toggle */}
        <div className="w-full md:w-auto p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Emergency Status</span>
            <span className={`text-xs font-black ${isAvailable ? 'text-emerald-400' : 'text-slate-400'}`}>
              {isAvailable ? 'AVAILABLE TO DONATE' : 'CURRENTLY OFFLINE'}
            </span>
          </div>

          <button
            onClick={() => setIsAvailable(!isAvailable)}
            className={`py-2.5 px-4 rounded-xl font-extrabold text-xs transition-all shadow-md ${
              isAvailable
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            {isAvailable ? 'Go Offline' : 'Become Available Now'}
          </button>
        </div>
      </div>

      {/* Grid: Incoming Emergency Requests & Donation History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Incoming Emergency Requests */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-rose-500 animate-pulse" />
              <span>Nearby Emergency Requests ({emergencyRequests.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Location Anonymized Signals</span>
          </div>

          <div className="space-y-4">
            {emergencyRequests.map((req) => {
              const isAccepted = acceptedRequests.includes(req.id);

              return (
                <div key={req.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/15 text-rose-400 border border-rose-500/30">
                        {req.urgency} EMERGENCY
                      </span>
                      <h3 className="font-extrabold text-white text-base mt-1.5">{req.hospitalName}</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" /> {req.locationName} • <strong className="text-slate-200">1.4 km away</strong>
                      </p>
                    </div>

                    <div className="w-12 h-12 rounded-xl bg-rose-600 text-white font-black text-lg flex items-center justify-center shadow-lg shadow-rose-600/30">
                      {req.bloodGroup || 'O-'}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1">
                    <div className="text-slate-400">Requirement: <strong className="text-white">{req.unitsNeeded || 2} Units needed urgently</strong></div>
                    <div className="text-slate-400">Broadcasted: <span className="text-slate-300">{req.createdAt}</span></div>
                  </div>

                  {!isAccepted ? (
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => handleAcceptRequest(req.id)}
                        className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/25"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Accept Emergency Request
                      </button>
                      <button
                        className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                      >
                        Decline
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Request Accepted! Hospital Attendant Contact: {req.contactPhone}
                      </span>
                      <a href={`tel:${req.contactPhone}`} className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-[11px]">
                        Call Hospital
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Donation Stats & History */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-400" />
            <span>Your Donation Records</span>
          </h2>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <span className="text-slate-400">Total Lifetime Donations:</span>
              <strong className="text-white text-sm font-extrabold">14 Times</strong>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <span className="text-slate-400">Last Donation:</span>
              <strong className="text-slate-200">5 months ago</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Emergency Response Rate:</span>
              <strong className="text-emerald-400 font-bold">100% Fast Response</strong>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
