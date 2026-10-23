import React, { useState } from 'react';
import { Radio, ArrowRight, Heart, Store, ChevronRight, UserCheck, ShieldCheck, AlertTriangle, Crosshair, Zap } from 'lucide-react';
import { useEmergency } from '../context/EmergencyContext';
import { HeroNetworkCanvas } from '../components/hero/HeroNetworkCanvas';
import { EmergencySearchBox } from '../components/hero/EmergencySearchBox';
import { CustomMapView } from '../components/map/CustomMapView';
import { Badge } from '../components/common/Badge';
import { LocationPermissionBanner } from '../components/common/LocationPermissionBanner';
import { EmergencyNearbyPanel } from '../components/emergency/EmergencyNearbyPanel';

export const HomePage: React.FC = () => {
  const { 
    setActiveTab, 
    medicines, 
    hospitals, 
    bloodBanks, 
    pharmacies, 
    donors,
    triggerEmergencySos,
    nearbyScanResult
  } = useEmergency();
  const [activeMode, setActiveMode] = useState<'MEDICINE' | 'BLOOD'>('MEDICINE');
  const [showNearbyPanel, setShowNearbyPanel] = useState<boolean>(true);

  return (
    <div className="space-y-12 pb-12">
      
      {/* Real-time Geolocation Permission Prompt Bar */}
      <LocationPermissionBanner />

      {/* SECTION 1: HERO & EMERGENCY DISCOVERY */}
      <section className="relative pt-6 sm:pt-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">

        {/* Background glow accents */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-rose-500/10 blur-[120px] pointer-events-none rounded-full" />

        <div className="text-center max-w-3xl mx-auto space-y-4 mb-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-extrabold uppercase tracking-wider">
            <Radio className="w-3.5 h-3.5 animate-pulse" /> Emergency Response Network
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-slate-900 dark:text-white">
            Emergency help, <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-rose-400 via-rose-500 to-rose-300 bg-clip-text text-transparent">
              closer than you think.
            </span>
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-2xl mx-auto font-normal leading-relaxed">
            Find available medicines, blood reserves, ICU trauma centers, and nearby verified donors through one real-time emergency healthcare platform.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => triggerEmergencySos('ALL')}
              className="py-3 px-6 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-rose-600/30 transition-all flex items-center gap-2 active:scale-95"
            >
              <AlertTriangle className="w-4 h-4 animate-bounce" />
              <span>Instant Emergency SOS</span>
            </button>

            <button
              onClick={() => setActiveTab('MEDICINE')}
              className="py-3 px-6 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm transition-colors flex items-center gap-2"
            >
              <span>Search Medicines</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('DONOR_PORTAL')}
              className="py-3 px-6 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold text-xs sm:text-sm transition-colors flex items-center gap-2"
            >
              <UserCheck className="w-4 h-4 text-rose-500" />
              <span>Become a Donor</span>
            </button>
          </div>
        </div>

        {/* Dynamic Canvas + Emergency Search Interface */}
        <div className="space-y-6">
          <HeroNetworkCanvas activeMode={activeMode} />
          <EmergencySearchBox activeMode={activeMode} onModeChange={setActiveMode} />
        </div>

        {/* Live SOS Proximity Panel */}
        {showNearbyPanel && (
          <div id="nearby-emergency-section" className="mt-8 scroll-mt-20">
            <EmergencyNearbyPanel />
          </div>
        )}

      </section>

      {/* SECTION 2: LIVE RESOURCE STATUS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-4 sm:p-6 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4 text-center shadow-xl">
          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-rose-500 dark:text-rose-400">{hospitals.length}</span>
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Hospitals & Trauma</span>
          </div>
          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-emerald-500 dark:text-emerald-400">{pharmacies.length}</span>
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pharmacies Online</span>
          </div>
          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-rose-500 dark:text-rose-400">{donors.length}</span>
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verified Donors</span>
          </div>
          <div className="space-y-1">
            <span className="text-2xl sm:text-3xl font-black text-sky-500 dark:text-sky-400">{bloodBanks.length}</span>
            <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Blood Banks Active</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Designed for Speed Under Stress
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            How PulseNet streamlines emergency medicine & blood discovery in 4 simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-black">
              01
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Specify Emergency Need</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Enter required medicine name or select matching blood group.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-black">
              02
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Instant Radius Scanning</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              The network scans surrounding pharmacies & donors within 1km to 25km.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black">
              03
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Verify Real-Time Stock</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Check live stock status badges and "Updated X minutes ago" timestamps.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-black">
              04
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">Connect & Navigate</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              One click to place direct phone call or navigate via custom map route.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: MAP PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Live Regional Resource Map</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Interactive node network layer showing real-time proximity.</p>
          </div>
          <button
            onClick={() => setActiveTab('MAP')}
            className="py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <span>Open Fullscreen Map</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <CustomMapView filterMode="ALL" />
      </section>

      {/* SECTION 5: NEARBY RESOURCE PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Nearby Emergency Medicines</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Items recently updated across local pharmacies.</p>
          </div>
          <button
            onClick={() => setActiveTab('MEDICINE')}
            className="text-xs text-emerald-500 dark:text-emerald-400 hover:underline font-bold flex items-center gap-1"
          >
            <span>View All Stock ({medicines.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {medicines.slice(0, 3).map((med) => (
            <div key={med.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">{med.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{med.pharmacyName}</p>
                </div>
                <Badge status={med.stockStatus} size="sm" />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>{med.pharmacyDistanceKm} km away</span>
                <span className="font-bold text-emerald-500 dark:text-emerald-400">₹{med.price}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: DONOR & PHARMACY PARTNER CTAs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Donor Banner */}
        <div className="p-8 rounded-2xl bg-gradient-to-br from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <h3 className="text-2xl font-black text-white">Save Lives as a Verified Donor</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Register your blood group to receive localized emergency alerts when someone in your vicinity urgently requires blood.
          </p>
          <button
            onClick={() => setActiveTab('DONOR_PORTAL')}
            className="py-3 px-6 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all flex items-center gap-2"
          >
            <span>Register as Voluntary Donor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Pharmacy Banner */}
        <div className="p-8 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 border border-emerald-500/30 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <Store className="w-5 h-5" />
          </div>
          <h3 className="text-2xl font-black text-white">Pharmacy Inventory Access</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Log into the pharmacist stock control portal to keep critical medicine quantities updated for rapid patient discovery.
          </p>
          <button
            onClick={() => setActiveTab('PHARMACY_PORTAL')}
            className="py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2"
          >
            <span>Open Pharmacy Stock Portal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </section>

      {/* SECTION 7: TRUST & SAFETY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-400 flex flex-col sm:flex-row items-center gap-4">
          <ShieldCheck className="w-8 h-8 text-sky-400 shrink-0" />
          <div className="space-y-1">
            <strong className="text-slate-900 dark:text-slate-200 block text-sm">Trust & Emergency Guidance Notice</strong>
            <p className="leading-relaxed">
              PulseNet provides real-time resource discovery assistance for CSE project demonstration purposes. Medicine stock and donor availability can change rapidly. Users should confirm critical availability with emergency service providers.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};
