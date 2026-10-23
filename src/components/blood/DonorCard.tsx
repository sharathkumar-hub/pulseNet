import React from 'react';
import { ShieldCheck, MapPin, Clock, Phone, Droplet, Heart, ChevronRight, Activity } from 'lucide-react';
import { BloodDonor } from '../../types';
import { Badge } from '../common/Badge';
import { formatDistanceKm } from '../../services/distanceService';

interface DonorCardProps {
  donor: BloodDonor;
  onRequestBlood: (donor: BloodDonor) => void;
}

export const DonorCard: React.FC<DonorCardProps> = ({ donor, onRequestBlood }) => {
  const isAadhaarVerified = donor.aadhaarVerified !== false;

  return (
    <div className="relative group rounded-3xl bg-slate-900/90 border border-slate-800/90 p-5 hover:border-rose-500/40 hover:bg-slate-900 transition-all duration-200 shadow-xl flex flex-col justify-between">
      
      <div>
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-600 to-rose-700 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-rose-600/30 border border-rose-400/40 shrink-0">
              {donor.bloodGroup}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-sm text-white group-hover:text-rose-400 transition-colors">
                  {donor.donorCode}
                </span>
                {isAadhaarVerified ? (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" /> Aadhaar Verified
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-rose-500" /> {donor.locality} • <strong className="text-slate-200">{formatDistanceKm(donor.distanceKm)}</strong>
              </p>
            </div>
          </div>

          <Badge status={donor.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'} size="sm" />
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-2 my-3 p-3 rounded-2xl bg-slate-950/80 border border-slate-800/80 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Total Donations</span>
            <span className="font-bold text-slate-200 flex items-center gap-1">
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> {donor.totalDonations} Times
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Response Rate</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              <Activity className="w-3 h-3" /> {donor.responseRate}
            </span>
          </div>
        </div>

        {/* Privacy & Active Status */}
        <div className="text-[11px] text-slate-400 flex items-center justify-between py-1 px-1">
          <span className="flex items-center gap-1 text-slate-400">
            <Clock className="w-3.5 h-3.5 text-slate-500" /> {donor.lastActiveText}
          </span>
          <span className="text-slate-500">Last donated {donor.lastDonationDate}</span>
        </div>

      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2 pt-4 mt-2 border-t border-slate-800/60">
        <a
          href={`tel:${donor.contactNumber}`}
          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-slate-400" /> Call Direct
        </a>

        <button
          onClick={() => onRequestBlood(donor)}
          className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-600/25"
        >
          <Droplet className="w-3.5 h-3.5" />
          <span>Request Blood</span>
        </button>
      </div>

    </div>
  );
};
