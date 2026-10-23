import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Hospital as HospitalIcon, 
  Droplet, 
  Pill, 
  Phone, 
  Navigation, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  ChevronRight, 
  Sparkles,
  RefreshCw,
  X,
  Radio
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { EmergencyResourceItem } from '../../types';

export const EmergencyNearbyPanel: React.FC<{
  onClose?: () => void;
  compact?: boolean;
}> = ({ onClose, compact = false }) => {
  const { 
    nearbyScanResult, 
    searchRadiusKm, 
    setSearchRadius, 
    userLocationState, 
    requestUserLocation,
    updateUserLocation,
    triggerEmergencySos
  } = useEmergency();

  const [activeFilter, setActiveFilter] = useState<'ALL' | 'hospital' | 'blood_bank' | 'pharmacy' | 'donor'>('ALL');

  const { summary, items } = nearbyScanResult;

  const filteredItems = activeFilter === 'ALL'
    ? items
    : items.filter(i => i.resourceType === activeFilter);

  const radiusOptions = [1, 5, 10, 25];

  const getResourceIcon = (type: EmergencyResourceItem['resourceType']) => {
    switch (type) {
      case 'hospital':
        return <HospitalIcon className="w-5 h-5 text-rose-500" />;
      case 'blood_bank':
        return <Droplet className="w-5 h-5 text-rose-500" />;
      case 'pharmacy':
        return <Pill className="w-5 h-5 text-emerald-500" />;
      case 'donor':
        return <Droplet className="w-5 h-5 text-rose-400" />;
    }
  };

  const getBadgeColor = (type: EmergencyResourceItem['statusType']) => {
    switch (type) {
      case 'urgent':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'success':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'warning':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'info':
      default:
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-5 sm:p-6 space-y-5 text-white">
      
      {/* Header with SOS pulse, dismiss, and location quick actions */}
      <div className="space-y-3 border-b border-slate-800 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-600/20 text-rose-500 border border-rose-500/30 flex items-center justify-center font-bold shadow-inner shrink-0">
              <Radio className="w-6 h-6 animate-pulse text-rose-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-white">
                  Nearby Emergency Help Found
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 uppercase tracking-wider">
                  Live OSM + DB
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Closest verified help: <strong className="text-emerald-400">{summary.closestHelpFormatted}</strong> from your location
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={requestUserLocation}
              disabled={userLocationState.loading}
              title="Detect real device GPS position"
              className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-rose-400 ${userLocationState.loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Detect GPS</span>
            </button>

            {onClose && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Location Origin Bar & Quick Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800/80 text-[11px]">
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="text-slate-400">Current Origin:</span>
            <span className="font-semibold text-white truncate max-w-[200px] sm:max-w-xs">
              {userLocationState.locationName || `${userLocationState.latitude.toFixed(4)}, ${userLocationState.longitude.toFixed(4)}`}
            </span>
            {userLocationState.isGps && (
              <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                Live GPS
              </span>
            )}
          </div>

          {/* Quick Region Presets for evaluation */}
          <div className="flex items-center gap-1.5 shrink-0 text-[10px]">
            <span className="text-slate-500 hidden sm:inline">Presets:</span>
            <button
              onClick={() => updateUserLocation('Bengaluru Metro', 12.9716, 77.5946)}
              className={`px-2 py-0.5 rounded-lg border font-medium transition-colors ${
                Math.abs(userLocationState.latitude - 12.9716) < 0.01
                  ? 'bg-rose-600/30 text-rose-300 border-rose-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              Bengaluru
            </button>
            <button
              onClick={() => updateUserLocation('Gadag District', 15.4298, 75.6329)}
              className={`px-2 py-0.5 rounded-lg border font-medium transition-colors ${
                Math.abs(userLocationState.latitude - 15.4298) < 0.01
                  ? 'bg-rose-600/30 text-rose-300 border-rose-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              Gadag
            </button>
            <button
              onClick={() => updateUserLocation('Hulkoti', 15.3934, 75.5186)}
              className={`px-2 py-0.5 rounded-lg border font-medium transition-colors ${
                Math.abs(userLocationState.latitude - 15.3934) < 0.01
                  ? 'bg-rose-600/30 text-rose-300 border-rose-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              Hulkoti
            </button>
          </div>
        </div>
      </div>

      {/* Summary Counts Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <button
          onClick={() => setActiveFilter(activeFilter === 'hospital' ? 'ALL' : 'hospital')}
          className={`p-3 rounded-2xl border transition-all text-left ${
            activeFilter === 'hospital'
              ? 'bg-rose-500/20 border-rose-500 text-white font-bold'
              : 'bg-slate-950/80 border-slate-800 hover:bg-slate-800/80 text-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Hospitals</span>
            <HospitalIcon className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg font-black text-white mt-1">{summary.hospitalsCount} Found</div>
        </button>

        <button
          onClick={() => setActiveFilter(activeFilter === 'blood_bank' ? 'ALL' : 'blood_bank')}
          className={`p-3 rounded-2xl border transition-all text-left ${
            activeFilter === 'blood_bank'
              ? 'bg-rose-500/20 border-rose-500 text-white font-bold'
              : 'bg-slate-950/80 border-slate-800 hover:bg-slate-800/80 text-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Blood Banks</span>
            <Droplet className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg font-black text-white mt-1">{summary.bloodBanksCount} Found</div>
        </button>

        <button
          onClick={() => setActiveFilter(activeFilter === 'pharmacy' ? 'ALL' : 'pharmacy')}
          className={`p-3 rounded-2xl border transition-all text-left ${
            activeFilter === 'pharmacy'
              ? 'bg-emerald-500/20 border-emerald-500 text-white font-bold'
              : 'bg-slate-950/80 border-slate-800 hover:bg-slate-800/80 text-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Pharmacies</span>
            <Pill className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-lg font-black text-white mt-1">{summary.pharmaciesCount} Found</div>
        </button>

        <button
          onClick={() => setActiveFilter(activeFilter === 'donor' ? 'ALL' : 'donor')}
          className={`p-3 rounded-2xl border transition-all text-left ${
            activeFilter === 'donor'
              ? 'bg-rose-500/20 border-rose-500 text-white font-bold'
              : 'bg-slate-950/80 border-slate-800 hover:bg-slate-800/80 text-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-[10px] font-bold uppercase">Donors</span>
            <Droplet className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-lg font-black text-white mt-1">{summary.donorsCount} Found</div>
        </button>
      </div>

      {/* Radius Range Selector Controls */}
      <div className="flex items-center justify-between gap-3 text-xs bg-slate-950 p-2.5 rounded-2xl border border-slate-800">
        <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] pl-1">
          Scan Radius:
        </span>
        <div className="flex items-center gap-1">
          {radiusOptions.map((r) => (
            <button
              key={r}
              onClick={() => setSearchRadius(r)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                searchRadiusKm === r
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {r} km
            </button>
          ))}
        </div>
      </div>

      {/* Compact Emergency Result Cards List */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        {filteredItems.slice(0, compact ? 3 : 6).map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-2xl bg-slate-950 border border-slate-800/90 hover:border-rose-500/40 transition-all shadow-lg space-y-3 group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                  {getResourceIcon(item.resourceType)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-sm text-white group-hover:text-rose-400 transition-colors">
                      {item.name}
                    </h4>
                    {item.verified && (
                      <span title="Verified Provider">
                        <ShieldCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      </span>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-0.5">
                    <span className="font-bold text-emerald-400">{item.distanceFormatted}</span>
                    <span>•</span>
                    <span>{item.locality}</span>
                    <span>•</span>
                    <span className="text-[11px] text-slate-500">{item.freshnessText}</span>
                  </div>
                </div>
              </div>

              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${getBadgeColor(item.statusType)}`}>
                {item.statusBadge}
              </span>
            </div>

            {/* Secondary details */}
            <div className="text-[11px] text-slate-300 pl-1">
              {item.secondaryInfo}
            </div>

            {/* Instant Action Buttons: Direct Call and Directions */}
            <div className="space-y-1.5 pt-2 border-t border-slate-900">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={item.phone ? `tel:${item.phone}` : 'tel:108'}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-slate-700 active:scale-95"
                  title={item.phone ? `Direct line: ${item.phone}` : 'Direct line unlisted on OSM. Tap to call 108 National Emergency Ambulance'}
                >
                  <Phone className={`w-3.5 h-3.5 ${item.phone ? 'text-emerald-400' : 'text-rose-400'}`} />
                  <span className="truncate">{item.phone ? 'Call Provider' : 'Call 108 (Ambulance)'}</span>
                </a>

                <a
                  href={item.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-rose-600/25 active:scale-95"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Route</span>
                </a>
              </div>
              {!item.phone && (
                <p className="text-[10px] text-slate-500 text-center">
                  Direct desk line unlisted on OSM • Emergency line connects to 108 Ambulance
                </p>
              )}
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="p-8 text-center rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-400 text-xs space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
            <p>No emergency {activeFilter === 'ALL' ? 'resources' : activeFilter} found within {searchRadiusKm} km of your GPS location.</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                onClick={() => setSearchRadius(10)}
                className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                Expand to 10 km
              </button>
              <button
                onClick={() => setSearchRadius(25)}
                className="py-2 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Expand to 25 km
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
