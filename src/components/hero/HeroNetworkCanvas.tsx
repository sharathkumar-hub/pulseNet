import React, { useState } from 'react';
import { 
  Pill, 
  Droplet, 
  MapPin, 
  Radio, 
  ShieldCheck, 
  Phone, 
  Navigation, 
  Hospital as HospitalIcon, 
  X,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { EmergencyResourceItem } from '../../types';

export const HeroNetworkCanvas: React.FC<{ activeMode: 'MEDICINE' | 'BLOOD' }> = ({ activeMode }) => {
  const { 
    nearbyScanResult, 
    userLocationState, 
    requestUserLocation,
    triggerEmergencySos,
    searchRadiusKm
  } = useEmergency();

  const [selectedNode, setSelectedNode] = useState<EmergencyResourceItem | null>(null);

  // Filter items based on activeMode
  const visibleNodes = nearbyScanResult.items.filter((item) => {
    if (activeMode === 'MEDICINE') {
      return item.resourceType === 'pharmacy' || item.resourceType === 'hospital';
    }
    if (activeMode === 'BLOOD') {
      return item.resourceType === 'blood_bank' || item.resourceType === 'donor' || item.resourceType === 'hospital';
    }
    return true;
  }).slice(0, 8); // Display top 8 closest nodes in grid for clean visual density

  const getNodeColor = (type: EmergencyResourceItem['resourceType']) => {
    switch (type) {
      case 'hospital':
        return 'from-rose-600 to-rose-700 text-white border-rose-400/60 shadow-rose-600/40';
      case 'blood_bank':
        return 'from-rose-500 to-amber-600 text-white border-rose-400/60 shadow-rose-600/40';
      case 'pharmacy':
        return 'from-emerald-600 to-emerald-700 text-white border-emerald-400/60 shadow-emerald-600/40';
      case 'donor':
        return 'from-sky-600 to-rose-600 text-white border-sky-400/60 shadow-sky-600/40';
    }
  };

  const getNodeIcon = (type: EmergencyResourceItem['resourceType']) => {
    switch (type) {
      case 'hospital':
        return <HospitalIcon className="w-3.5 h-3.5" />;
      case 'blood_bank':
        return <Droplet className="w-3.5 h-3.5" />;
      case 'pharmacy':
        return <Pill className="w-3.5 h-3.5" />;
      case 'donor':
        return <Droplet className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="relative w-full h-[390px] sm:h-[450px] rounded-3xl bg-gradient-to-b from-slate-900/95 via-[#080C14] to-[#0A0F1E] border border-slate-800 shadow-2xl overflow-hidden select-none">
      
      {/* Background Radar Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-30" />
      
      {/* Dynamic Concentric Radar Rings Centered on User */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[140px] h-[140px] sm:w-[180px] sm:h-[180px] rounded-full border border-rose-500/15 pointer-events-none" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] sm:w-[320px] sm:h-[320px] rounded-full border border-slate-700/30 pointer-events-none" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] sm:w-[460px] sm:h-[460px] rounded-full border border-slate-800/40 pointer-events-none" />

      {/* Expanding Sonar Pulse Waves ("PulseNet is actively searching nearby") */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-rose-500/25 animate-ping pointer-events-none duration-1000" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-rose-500/15 animate-pulse pointer-events-none" />

      {/* Crosshairs */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-800/40 pointer-events-none" />
      <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-800/40 pointer-events-none" />

      {/* Top Left: Live Status Tag */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-800 text-[11px] font-bold text-slate-300 shadow-lg">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
          </span>
          <span>Live Signal Grid ({activeMode} Mode)</span>
          <span className="text-slate-500">•</span>
          <span className="text-emerald-400 font-mono">{visibleNodes.length} Nodes in {searchRadiusKm}km</span>
        </div>
      </div>

      {/* Top Right: GPS Accuracy / Refresh Button */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={requestUserLocation}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 hover:bg-slate-900 backdrop-blur-md border border-slate-800 text-[11px] font-semibold text-slate-400 hover:text-white transition-colors shadow-lg"
          title="Refresh User GPS Position"
        >
          <RefreshCw className={`w-3 h-3 ${userLocationState.loading ? 'animate-spin text-rose-500' : ''}`} />
          <span className="font-mono text-[10px]">
            {userLocationState.isGps ? `GPS ±${userLocationState.accuracy}m` : 'City Center'}
          </span>
        </button>
      </div>

      {/* ── CENTER USER GPS NODE (0,0 ORIGIN) ── */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center group cursor-pointer">
        <div className="relative">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 via-rose-500 to-rose-700 text-white flex items-center justify-center font-black text-sm shadow-xl shadow-rose-600/50 border-2 border-white/80 group-hover:scale-110 transition-transform">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-950 animate-pulse" />
        </div>
        <div className="mt-1.5 px-2 py-0.5 rounded-full bg-slate-950/90 border border-slate-800 text-[10px] font-extrabold text-white tracking-wider uppercase shadow-md flex items-center gap-1">
          <span>YOU (GPS ORIGIN)</span>
        </div>
      </div>

      {/* ── DYNAMIC NEARBY RESOURCE NODES (CALCULATED BY REAL GEOLOCATION) ── */}
      {visibleNodes.map((node) => {
        const posX = node.relativeX || 50;
        const posY = node.relativeY || 50;
        const isSelected = selectedNode?.id === node.id;

        return (
          <React.Fragment key={node.id}>
            {/* Vector Line connecting User Origin to Resource Node */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
              <line
                x1="50%"
                y1="50%"
                x2={`${posX}%`}
                y2={`${posY}%`}
                stroke={isSelected ? '#F43F5E' : '#334155'}
                strokeWidth={isSelected ? '2' : '1'}
                strokeDasharray={isSelected ? 'none' : '4 4'}
                className="transition-all duration-300"
              />
            </svg>

            {/* Node Element */}
            <div
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300"
              style={{ left: `${posX}%`, top: `${posY}%` }}
              onClick={() => setSelectedNode(node)}
            >
              <div className="relative group">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br ${getNodeColor(
                    node.resourceType
                  )} flex items-center justify-center border shadow-lg group-hover:scale-125 transition-transform ${
                    isSelected ? 'ring-4 ring-rose-500/50 scale-110' : ''
                  }`}
                >
                  {getNodeIcon(node.resourceType)}
                </div>

                {/* Distance Badge under node */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.2 rounded-md bg-slate-950/90 border border-slate-800 text-[9px] font-bold text-slate-300 whitespace-nowrap shadow group-hover:bg-rose-950 group-hover:border-rose-500 transition-colors">
                  {node.distanceFormatted}
                </div>
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {/* ── COMPACT INTERACTIVE NODE POPOVER ON CLICK ── */}
      {selectedNode && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-40 p-4 rounded-2xl bg-slate-950/95 backdrop-blur-md border border-slate-700 shadow-2xl space-y-3 animate-in fade-in slide-in-from-bottom-3 duration-150">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                {getNodeIcon(selectedNode.resourceType)}
              </div>
              <div>
                <h4 className="font-extrabold text-xs text-white leading-snug">
                  {selectedNode.name}
                </h4>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                  <span className="text-emerald-400 font-bold">{selectedNode.distanceFormatted} away</span>
                  <span>•</span>
                  <span>{selectedNode.locality}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedNode(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-300">
            {selectedNode.secondaryInfo}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <a
              href={`tel:${selectedNode.phone}`}
              className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Call</span>
            </a>

            <a
              href={selectedNode.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Directions</span>
            </a>
          </div>
        </div>
      )}

      {/* Bottom Hint */}
      {!selectedNode && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 text-[10px] text-slate-500 font-semibold bg-slate-950/70 px-3 py-1 rounded-full border border-slate-800/80 backdrop-blur-sm pointer-events-none hidden sm:block">
          Tap any resource node for instant emergency calling & navigation route
        </div>
      )}

    </div>
  );
};
