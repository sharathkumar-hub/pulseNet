import React from 'react';
import { Activity, ShieldCheck, Heart, ExternalLink } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';

export const Footer: React.FC = () => {
  const { setActiveTab } = useEmergency();

  return (
    <footer className="w-full border-t border-slate-800/80 bg-[#060910] text-slate-400 py-12 px-4 sm:px-6 lg:px-8 mb-16 md:mb-0">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Brand Column */}
        <div className="md:col-span-1 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
              <Activity className="w-4 h-4 text-rose-500" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-tight">
              Pulse<span className="text-rose-500">Net</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Smart Emergency Healthcare Assistance System. Connecting medicine availability and blood donor discovery in real time.
          </p>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[11px] text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Privacy Protected Network</span>
          </div>
        </div>

        {/* Quick Services */}
        <div>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">
            Emergency Modules
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button 
                onClick={() => setActiveTab('MEDICINE')}
                className="hover:text-rose-400 transition-colors"
              >
                Find Medicine Stock
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('BLOOD')}
                className="hover:text-rose-400 transition-colors"
              >
                Locate Blood Donors
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('MAP')}
                className="hover:text-rose-400 transition-colors"
              >
                Interactive Map View
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('EMERGENCY_SOS')}
                className="hover:text-rose-400 transition-colors text-rose-400 font-semibold"
              >
                Emergency SOS Dispatch
              </button>
            </li>
          </ul>
        </div>

        {/* User & Partners */}
        <div>
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3">
            Portals & Access
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button 
                onClick={() => setActiveTab('DONOR_PORTAL')}
                className="hover:text-rose-400 transition-colors"
              >
                Become a Blood Donor
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('PHARMACY_PORTAL')}
                className="hover:text-rose-400 transition-colors"
              >
                Pharmacy Stock Portal
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('DASHBOARD')}
                className="hover:text-rose-400 transition-colors"
              >
                Active Requests Dashboard
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('ABOUT')}
                className="hover:text-rose-400 transition-colors"
              >
                System Architecture
              </button>
            </li>
          </ul>
        </div>

        {/* Academic Project Info */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            CSE Final Year Project
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Designed for high-speed emergency response with zero friction during critical healthcare searches.
          </p>
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-300">Smart Healthcare Assistance</div>
            <div>Department of Computer Science & Engineering</div>
            <div className="text-[10px] text-slate-500 pt-1">
              Built with React • TypeScript • Tailwind CSS
            </div>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
        <div>
          © 2026 PulseNet Healthcare Assistance System. CSE Capstone Demonstration.
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          Made with <Heart className="w-3 h-3 text-rose-500 fill-rose-500 inline" /> for emergency healthcare response
        </div>
      </div>
    </footer>
  );
};
