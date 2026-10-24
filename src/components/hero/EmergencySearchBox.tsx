import React, { useState } from 'react';
import { Pill, Droplet, Search, MapPin, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { type BloodGroup } from '../../types';
import { VoiceSearchButton } from '../common/VoiceSearchButton';

interface EmergencySearchBoxProps {
  activeMode?: 'MEDICINE' | 'BLOOD';
  onModeChange?: (mode: 'MEDICINE' | 'BLOOD') => void;
}

export const EmergencySearchBox: React.FC<EmergencySearchBoxProps> = ({ activeMode: activeModeprop, onModeChange: onModeChangeProp }) => {
  const [internalMode, setInternalMode] = useState<'MEDICINE' | 'BLOOD'>('MEDICINE');
  const activeMode = activeModeprop ?? internalMode;
  const onModeChange = onModeChangeProp ?? setInternalMode;
  const { 
    medicineSearchQuery, 
    setMedicineSearchQuery, 
    selectedBloodGroup, 
    setSelectedBloodGroup,
    userLocation,
    userLocationState,
    setSearchRadius,
    setActiveTab
  } = useEmergency();

  const [inputVal, setInputVal] = useState(medicineSearchQuery);

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeMode === 'MEDICINE') {
      setMedicineSearchQuery(inputVal);
      setActiveTab('MEDICINE');
    } else {
      setActiveTab('BLOOD');
    }
  };

  const handleQuickMedTag = (tag: string) => {
    setInputVal(tag);
    setMedicineSearchQuery(tag);
    setActiveTab('MEDICINE');
  };

  return (
    <div className="w-full max-w-3xl mx-auto rounded-2xl bg-slate-900/90 dark:bg-slate-900 border border-slate-800 p-4 sm:p-6 shadow-2xl backdrop-blur-xl relative z-20">
      
      {/* What Do You Need Intent Prompt */}
      <div className="text-center mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          What do you need right now?
        </span>
      </div>

      {/* Segmented Mode Switcher */}
      <div className="flex rounded-xl bg-slate-950 p-1.5 border border-slate-800/80 mb-5">
        <button
          type="button"
          onClick={() => onModeChange('MEDICINE')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'MEDICINE'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-md shadow-emerald-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pill className="w-4 h-4 text-emerald-400" />
          <span>💊 Medicine Stock</span>
        </button>

        <button
          type="button"
          onClick={() => onModeChange('BLOOD')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
            activeMode === 'BLOOD'
              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 shadow-md shadow-rose-500/10'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Droplet className="w-4 h-4 text-rose-400" />
          <span>🩸 Blood Donors</span>
        </button>
      </div>

      {/* Main Search Form */}
      <form onSubmit={handleSearchSubmit} className="space-y-4">
        {activeMode === 'MEDICINE' ? (
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Enter Required Medicine or Medical Supply:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="e.g. Paracetamol 500mg, Insulin NPH, Salbutamol, Oxygen Tank..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium"
                />
              </div>

              {/* Voice Search Integration */}
              <VoiceSearchButton
                onVoiceResult={(query) => {
                  setInputVal(query);
                  setMedicineSearchQuery(query);
                  setActiveTab('MEDICINE');
                }}
              />
            </div>
            
            {/* Quick Medicine Suggestion Tags */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Urgent Items:
              </span>
              {['Paracetamol 500mg', 'Insulin NPH', 'Salbutamol Inhaler', 'Oxygen Cylinder', 'Anti-Snake Venom'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleQuickMedTag(item)}
                  className="px-2.5 py-1 rounded-full text-[11px] bg-slate-800/80 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 border border-slate-700/60 hover:border-emerald-500/40 transition-colors"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Select Required Blood Group:
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 mb-3">
              {bloodGroups.map((group) => {
                const isSelected = selectedBloodGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedBloodGroup(group)}
                    className={`py-2.5 rounded-xl font-black text-sm transition-all ${
                      isSelected
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/40 border-2 border-rose-400 scale-105'
                        : 'bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
            {selectedBloodGroup === 'O-' && (
              <p className="text-xs text-rose-400 flex items-center gap-1.5 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>O- Negative is a Universal Donor. Priority emergency signal enabled.</span>
              </p>
            )}
          </div>
        )}

        {/* Location & Radius Control Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400 w-full sm:w-auto">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
            <div className="flex items-center gap-1.5 truncate max-w-[280px]">
              <span>Location: <strong className="text-slate-200">{userLocation.name}</strong></span>
              {userLocationState.isGps && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live GPS
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Radius:</span>
            <div className="flex gap-1">
              {[1, 5, 10, 25].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSearchRadius(r)}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                    userLocation.radiusKm === r
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {r}km
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          className={`w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all shadow-xl ${
            activeMode === 'MEDICINE'
              ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
              : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/25'
          }`}
        >
          <span>
            {activeMode === 'MEDICINE' ? 'Find Available Medicine Stock' : 'Locate Compatible Blood Donors'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </form>
    </div>
  );
};
