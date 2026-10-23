import React from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Navigation, 
  Droplet, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { BloodBankFacility, BloodGroup } from '../../types';

interface BloodBankCardProps {
  facility: BloodBankFacility;
  selectedBloodGroup: BloodGroup | 'ALL';
  onRequestAllocation: (facility: BloodBankFacility) => void;
}

export const BloodBankCard: React.FC<BloodBankCardProps> = ({
  facility,
  selectedBloodGroup,
  onRequestAllocation,
}) => {
  const isSelectedGroupAvailable =
    selectedBloodGroup === 'ALL' || facility.availableBloodGroups.includes(selectedBloodGroup);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${facility.lat},${facility.lng}`;

  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-xl hover:border-slate-700 transition-all flex flex-col justify-between space-y-4">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-600/10 border border-rose-500/20 text-rose-500 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Licensed Blood Centre
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {facility.openStatus === 'OPEN_24_7' ? '24/7 Active' : facility.operatingHours}
                </span>
              </div>
              <h3 className="font-extrabold text-white text-base mt-1 leading-snug">
                {facility.name}
              </h3>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-xs font-mono font-black text-rose-400 bg-rose-500/10 px-2 py-1 rounded-lg border border-rose-500/20 block">
              {facility.distanceKm.toFixed(1)} km
            </span>
          </div>
        </div>

        {/* Location & Contact Meta */}
        <div className="mt-3 space-y-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{facility.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="text-slate-400">Hours: {facility.operatingHours}</span>
          </div>
        </div>

        {/* Available Blood Groups Chips */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] mb-2">
            <span className="font-bold text-slate-400 uppercase tracking-wider">
              Reserve Stock Groups:
            </span>
            <span className="text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {facility.lastUpdated || 'Stock updated recently'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {facility.availableBloodGroups.map((group) => {
              const isMatch = selectedBloodGroup === group;
              return (
                <span
                  key={group}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                    isMatch
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 border border-rose-400 scale-105'
                      : 'bg-slate-950 text-slate-300 border border-slate-800'
                  }`}
                >
                  {group}
                </span>
              );
            })}
          </div>

          {/* Specific Search Feedback */}
          {selectedBloodGroup !== 'ALL' && (
            <div className="mt-2.5">
              {isSelectedGroupAvailable ? (
                <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Reported stock has {selectedBloodGroup} units ready for emergency allocation.</span>
                </div>
              ) : (
                <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Limited or no confirmed {selectedBloodGroup} reserve. Call directly to verify cross-match units.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-2">
        <a
          href={`tel:${facility.phone}`}
          className="w-full sm:w-auto flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-rose-400" />
          <span>Call Bank ({facility.phone})</span>
        </a>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
          title="Open Directions in Google Maps"
        >
          <Navigation className="w-4 h-4 text-sky-400" />
        </a>

        <button
          onClick={() => onRequestAllocation(facility)}
          className="w-full sm:w-auto flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-600/25"
        >
          <Droplet className="w-3.5 h-3.5" />
          <span>Request Blood</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
