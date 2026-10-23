import React, { useState } from 'react';
import { MapPin, Navigation, ChevronDown, Check, Compass } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';

const LOCATION_PRESETS = [
  { name: 'Gadag Town Center, Karnataka', lat: 15.4298, lng: 75.6329 },
  { name: 'GIMS District Hospital Zone, Gadag', lat: 15.4312, lng: 75.6358 },
  { name: 'Hulkoti Main Center, Karnataka', lat: 15.3944, lng: 75.5244 },
  { name: 'Hulkoti Primary Healthcare Zone', lat: 15.3960, lng: 75.5260 },
  { name: 'Central Metro Area, Downtown', lat: 12.9716, lng: 77.5946 },
  { name: 'Hospital Zone (City General)', lat: 12.9800, lng: 77.6050 },
  { name: 'West Circle Commercial Road', lat: 12.9650, lng: 77.5890 },
];

export const LocationSelector: React.FC = () => {
  const { userLocation, setSearchRadius, updateUserLocation, toggleGeolocation } = useEmergency();
  const [isOpen, setIsOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');

  const radiusOptions = [1, 5, 10, 25];

  const handleSelectPreset = (preset: typeof LOCATION_PRESETS[0]) => {
    updateUserLocation(preset.name, preset.lat, preset.lng);
    setIsOpen(false);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = customInput.trim();
    if (query) {
      const lower = query.toLowerCase();
      let lat = 12.9750;
      let lng = 77.5990;
      let label = query;

      if (lower.includes('gadag')) {
        lat = 15.4298;
        lng = 75.6329;
        label = 'Gadag, Karnataka';
      } else if (lower.includes('hulkoti') || lower.includes('hulakoti')) {
        lat = 15.3944;
        lng = 75.5244;
        label = 'Hulkoti, Karnataka';
      }

      updateUserLocation(label, lat, lng);
      setCustomInput('');
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-flex items-center gap-3">
      {/* Location Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-xs sm:text-sm text-slate-200 transition-all shadow-sm"
        title="Change emergency location radius"
      >
        <MapPin className="w-4 h-4 text-rose-500 shrink-0 animate-pulse" />
        <span className="max-w-[140px] sm:max-w-[200px] truncate font-medium">
          {userLocation.name}
        </span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
          {userLocation.radiusKm} km
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 sm:w-96 p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Emergency Search Location
            </span>
            <button
              onClick={() => {
                toggleGeolocation();
                setIsOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              Use GPS Location
            </button>
          </div>

          {/* Search Radius Pills */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Search Radius Limit:
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {radiusOptions.map((r) => (
                <button
                  key={r}
                  onClick={() => setSearchRadius(r)}
                  className={`py-1.5 text-xs rounded-md font-semibold transition-all ${
                    userLocation.radiusKm === r
                      ? 'bg-rose-500 text-white shadow-sm shadow-rose-500/25'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Within {r} km
                </button>
              ))}
            </div>
          </div>

          {/* Quick Presets */}
          <div className="mb-4">
            <span className="block text-xs font-medium text-slate-400 mb-2">
              Select Nearby Region:
            </span>
            <div className="space-y-1">
              {LOCATION_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleSelectPreset(preset)}
                  className={`w-full flex items-center justify-between text-left px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                    userLocation.name === preset.name
                      ? 'bg-slate-800 text-rose-400 font-medium'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Compass className="w-3.5 h-3.5 text-slate-500" />
                    {preset.name}
                  </span>
                  {userLocation.name === preset.name && <Check className="w-3.5 h-3.5 text-rose-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Manual Input */}
          <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-slate-800">
            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Enter city or area name..."
                className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded-lg transition-colors"
              >
                Set
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
