import React, { useState } from 'react';
import { MapPin, Navigation, Pill, Droplet, Phone, ShieldCheck, Clock, X } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { Pharmacy, BloodDonor } from '../../types';
import { Badge } from '../common/Badge';
import { formatDistanceKm, getDirectionsUrl } from '../../services/distanceService';

export const CustomMapView: React.FC<{ filterMode?: 'ALL' | 'MEDICINE' | 'BLOOD' }> = ({ filterMode = 'ALL' }) => {
  const { pharmacies, donors, userLocation, setSelectedPharmacy, setSelectedDonor } = useEmergency();
  
  const [selectedPin, setSelectedPin] = useState<{
    type: 'PHARMACY' | 'DONOR';
    item: Pharmacy | BloodDonor;
    x: number;
    y: number;
  } | null>(null);

  const [showRoute, setShowRoute] = useState(false);

  // Projection map relative to center user location (lat: 12.9716, lng: 77.5946)
  const mapCenterLat = userLocation.lat;
  const mapCenterLng = userLocation.lng;

  const projectCoords = (lat: number, lng: number) => {
    // 0.05 deg ~ 5.5km range
    const dx = (lng - mapCenterLng) / 0.06; 
    const dy = (mapCenterLat - lat) / 0.06; 
    
    const x = Math.max(10, Math.min(90, 50 + dx * 40));
    const y = Math.max(10, Math.min(90, 50 + dy * 40));
    return { x, y };
  };

  const pharmacyMarkers = (filterMode === 'ALL' || filterMode === 'MEDICINE') ? pharmacies : [];
  const donorMarkers = (filterMode === 'ALL' || filterMode === 'BLOOD') ? donors : [];

  return (
    <div className="relative w-full h-[540px] sm:h-[620px] rounded-2xl bg-[#090D16] border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
      
      {/* Map Control Header */}
      <div className="p-3.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 z-10">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <Navigation className="w-4 h-4 text-rose-500 animate-pulse" />
          <span>Emergency Map Layer</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-400 font-normal">{userLocation.name}</span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Pharmacies ({pharmacyMarkers.length})</span>
          </div>
          <div className="flex items-center gap-1.5 text-rose-400 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20">
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span>Donors ({donorMarkers.length})</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Canvas Container */}
      <div className="relative flex-1 w-full h-full bg-[#080C14] overflow-hidden">
        
        {/* Dark Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        {/* Simulated Road Route Graphics */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Concentric distance rings */}
          <circle cx="50%" cy="50%" r="15%" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="50%" cy="50%" r="30%" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="50%" cy="50%" r="42%" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />

          {/* Active Navigation Route Line */}
          {selectedPin && showRoute && (
            <line
              x1="50%"
              y1="50%"
              x2={`${selectedPin.x}%`}
              y2={`${selectedPin.y}%`}
              stroke="#38bdf8"
              strokeWidth="3"
              strokeDasharray="8 4"
              className="animate-wave opacity-90"
            />
          )}
        </svg>

        {/* Center Patient Location Pin */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-none">
          <div className="relative flex items-center justify-center">
            <span className="absolute -inset-3 rounded-full bg-rose-500/30 animate-ping" />
            <div className="w-9 h-9 rounded-full bg-rose-600 border-2 border-white flex items-center justify-center shadow-lg shadow-rose-600/50">
              <MapPin className="w-5 h-5 text-white" />
            </div>
          </div>
          <span className="mt-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-900 text-white border border-slate-700 shadow-md">
            YOU ARE HERE
          </span>
        </div>

        {/* Pharmacy Markers */}
        {pharmacyMarkers.map((pharm) => {
          const { x, y } = projectCoords(pharm.lat, pharm.lng);
          const isSelected = selectedPin?.item.id === pharm.id;

          return (
            <div
              key={pharm.id}
              onClick={() => {
                setSelectedPin({ type: 'PHARMACY', item: pharm, x, y });
                setShowRoute(true);
              }}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group transition-all duration-200 ${
                isSelected ? 'scale-125 z-30' : 'hover:scale-110'
              }`}
            >
              <div className="relative flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shadow-lg transition-all ${
                  pharm.openNow
                    ? 'bg-slate-900 border-emerald-400 text-emerald-400 shadow-emerald-500/30'
                    : 'bg-slate-900 border-slate-600 text-slate-500'
                }`}>
                  <Pill className="w-4 h-4" />
                </div>
                <div className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-900/90 text-emerald-300 border border-emerald-500/30 whitespace-nowrap mt-0.5 shadow-md">
                  {formatDistanceKm(pharm.distanceKm)}
                </div>
              </div>
            </div>
          );
        })}

        {/* Blood Donor Markers */}
        {donorMarkers.map((donor) => {
          const { x, y } = projectCoords(donor.lat, donor.lng);
          const isSelected = selectedPin?.item.id === donor.id;

          return (
            <div
              key={donor.id}
              onClick={() => {
                setSelectedPin({ type: 'DONOR', item: donor, x, y });
                setShowRoute(true);
              }}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group transition-all duration-200 ${
                isSelected ? 'scale-125 z-30' : 'hover:scale-110'
              }`}
            >
              <div className="relative flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-rose-500 text-rose-400 flex items-center justify-center shadow-lg shadow-rose-500/30">
                  <Droplet className="w-4 h-4" />
                </div>
                <div className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-900/90 text-rose-300 border border-rose-500/30 whitespace-nowrap mt-0.5 shadow-md">
                  {donor.bloodGroup} • {formatDistanceKm(donor.distanceKm)}
                </div>
              </div>
            </div>
          );
        })}

        {/* Selected Marker Detail Card Popover */}
        {selectedPin && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:w-96 z-40 p-4 rounded-2xl bg-slate-900/95 border border-slate-700 text-slate-100 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  selectedPin.type === 'PHARMACY' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}>
                  {selectedPin.type}
                </span>
                <span className="text-xs text-slate-400">
                  {formatDistanceKm((selectedPin.item as any).distanceKm)} away
                </span>
              </div>
              <button
                onClick={() => {
                  setSelectedPin(null);
                  setShowRoute(false);
                }}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedPin.type === 'PHARMACY' ? (
              <div>
                <h4 className="font-bold text-base text-white">{(selectedPin.item as Pharmacy).name}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{(selectedPin.item as Pharmacy).address}</p>
                
                <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-800 text-xs">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {(selectedPin.item as Pharmacy).operatingHours}
                  </span>
                  <span className="text-slate-400">Updated {(selectedPin.item as Pharmacy).updatedMinutesAgo}m ago</span>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <button
                    onClick={() => setSelectedPharmacy(selectedPin.item as Pharmacy)}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-600/20"
                  >
                    <Pill className="w-3.5 h-3.5" /> View Stock
                  </button>
                  <a
                    href={`tel:${(selectedPin.item as Pharmacy).phone}`}
                    className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" /> Call
                  </a>
                  <a
                    href={getDirectionsUrl((selectedPin.item as Pharmacy).lat, (selectedPin.item as Pharmacy).lng, (selectedPin.item as Pharmacy).name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Route
                  </a>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-rose-600 text-white font-black text-sm flex items-center justify-center">
                      {(selectedPin.item as BloodDonor).bloodGroup}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">{(selectedPin.item as BloodDonor).donorCode}</div>
                      <div className="text-[11px] text-sky-400 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Verified Donor
                      </div>
                    </div>
                  </div>
                  <Badge status="AVAILABLE" size="sm" />
                </div>

                <div className="text-xs text-slate-400 mt-2">
                  Locality: <strong className="text-slate-200">{(selectedPin.item as BloodDonor).locality}</strong> • {(selectedPin.item as BloodDonor).lastActiveText}
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <button
                    onClick={() => setSelectedDonor(selectedPin.item as BloodDonor)}
                    className="flex-1 py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-600/20"
                  >
                    <Droplet className="w-3.5 h-3.5" /> Request Blood
                  </button>
                  <a
                    href={`tel:${(selectedPin.item as BloodDonor).contactNumber}`}
                    className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-rose-400" /> Call
                  </a>
                  <a
                    href={getDirectionsUrl((selectedPin.item as BloodDonor).lat, (selectedPin.item as BloodDonor).lng, `Donor ${(selectedPin.item as BloodDonor).donorCode}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold text-xs flex items-center gap-1 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-rose-400" /> Route
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
