import React, { useState } from 'react';
import { MapPin, Navigation, AlertTriangle, CheckCircle2, RefreshCw, X, Shield } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';

export const LocationPermissionBanner: React.FC = () => {
  const { 
    userLocationState, 
    requestUserLocation 
  } = useEmergency();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed && userLocationState.status !== 'denied') return null;

  // 1. Granted Status (Minimal Badge)
  if (userLocationState.status === 'granted') {
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-semibold mb-4 animate-in fade-in">
        <div className="flex items-center gap-2 truncate">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="truncate">
            Live GPS Active: <strong className="text-emerald-300 font-mono">{userLocationState.latitude.toFixed(4)}, {userLocationState.longitude.toFixed(4)}</strong> (±{userLocationState.accuracy}m)
          </span>
        </div>
        <button
          onClick={requestUserLocation}
          className="hover:text-emerald-200 p-1 flex items-center gap-1 shrink-0"
          title="Refresh GPS Position"
        >
          <RefreshCw className={`w-3 h-3 ${userLocationState.loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>
    );
  }

  // 2. Denied Status (Prominent Help Banner)
  if (userLocationState.status === 'denied') {
    return (
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-2 mb-4 animate-in fade-in shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="font-extrabold text-white text-xs sm:text-sm">Location Access Required</div>
              <p className="text-[11px] text-amber-200/90 mt-0.5">
                PulseNet requires device GPS coordinates to calculate real-time distances to nearby hospitals, blood banks, and pharmacies.
              </p>
            </div>
          </div>
          <button
            onClick={requestUserLocation}
            className="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors shadow-md"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Enable Location</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Prompt Status (Initial Gentle Request)
  if (userLocationState.status === 'prompt') {
    return (
      <div className="p-3.5 rounded-2xl bg-slate-900 border border-rose-500/30 text-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 animate-in fade-in shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
            <Navigation className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="font-bold text-white text-xs">Enable Real-Time Emergency Discovery</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              PulseNet uses your browser location to find the closest emergency resources.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setDismissed(true)}
            className="py-1.5 px-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-colors"
          >
            Not Now
          </button>
          <button
            onClick={requestUserLocation}
            className="py-1.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-rose-600/30 transition-all"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Allow Location</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
};
