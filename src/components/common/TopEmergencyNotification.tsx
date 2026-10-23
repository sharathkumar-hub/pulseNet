import React, { useState, useEffect } from 'react';
import { MapPin, X, ArrowRight, Hospital, Droplet, Pill, ShieldAlert } from 'lucide-react';

export interface TopEmergencyNotificationProps {
  visible: boolean;
  hospitalsCount: number;
  bloodBanksCount: number;
  pharmaciesCount: number;
  donorsCount?: number;
  closestHelpFormatted?: string;
  onDismiss: () => void;
  onViewNearby: () => void;
}

export const TopEmergencyNotification: React.FC<TopEmergencyNotificationProps> = ({
  visible,
  hospitalsCount,
  bloodBanksCount,
  pharmaciesCount,
  donorsCount = 0,
  closestHelpFormatted,
  onDismiss,
  onViewNearby,
}) => {
  const [shouldRender, setShouldRender] = useState(visible);
  const [animatingIn, setAnimatingIn] = useState(false);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      // Trigger animation on next tick
      const frame = requestAnimationFrame(() => {
        setAnimatingIn(true);
      });
      return () => cancelAnimationFrame(frame);
    } else {
      setAnimatingIn(false);
      const timer = setTimeout(() => setShouldRender(false), 400);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!shouldRender) return null;

  return (
    <aside
      aria-label="Nearby Emergency Help Notification"
      className="fixed top-3 left-0 right-0 z-50 flex justify-center px-3 sm:px-4 pointer-events-none"
    >
      <div
        className={`pointer-events-auto w-full max-w-xl rounded-2xl bg-slate-900/95 dark:bg-[#0B1120]/95 backdrop-blur-xl border border-rose-500/30 text-white shadow-2xl shadow-rose-950/30 px-4 py-2.5 transition-all duration-350 ease-out flex items-center justify-between gap-3 ${
          animatingIn
            ? 'translate-y-0 opacity-100 scale-100'
            : '-translate-y-12 opacity-0 scale-98'
        }`}
      >
        {/* Left: Location Pin & Summary */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-500 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4 animate-bounce" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 leading-tight">
              <span className="font-extrabold text-xs sm:text-sm text-white truncate">
                Nearby emergency help detected
              </span>
              {closestHelpFormatted && (
                <span className="hidden sm:inline-block px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                  {closestHelpFormatted} away
                </span>
              )}
            </div>

            <div className="text-[11px] text-slate-400 truncate flex items-center gap-1.5 mt-0.5">
              <span className="flex items-center gap-1 text-rose-400 font-medium">
                <Hospital className="w-3 h-3 shrink-0" />
                {hospitalsCount} {hospitalsCount === 1 ? 'hospital' : 'hospitals'}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1 text-rose-400 font-medium">
                <Droplet className="w-3 h-3 shrink-0" />
                {bloodBanksCount} {bloodBanksCount === 1 ? 'blood bank' : 'blood banks'}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <Pill className="w-3 h-3 shrink-0" />
                {pharmaciesCount} {pharmaciesCount === 1 ? 'pharmacy' : 'pharmacies'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Actions: View Nearby button and Close */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onViewNearby}
            className="py-1.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white font-bold text-xs flex items-center gap-1 transition-all shadow-md shadow-rose-600/30 whitespace-nowrap"
          >
            <span>View nearby</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onDismiss}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Dismiss notification"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
