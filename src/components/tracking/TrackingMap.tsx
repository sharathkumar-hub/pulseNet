import React from 'react';
import { MapPin, Navigation, Bike, Building2, ShieldAlert } from 'lucide-react';
import { BloodOrder } from '../../types';

interface TrackingMapProps {
  order: BloodOrder;
}

export const TrackingMap: React.FC<TrackingMapProps> = ({ order }) => {
  const isDelivered = order.currentStage === 'DELIVERED';

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] rounded-2xl bg-[#090D16] dark:bg-[#090D16] border border-slate-700/60 dark:border-slate-800 overflow-hidden shadow-2xl flex flex-col">
      
      {/* Header Bar */}
      <div className="p-3.5 bg-slate-900/90 dark:bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 z-10 text-xs">
        <div className="flex items-center gap-2 font-semibold text-slate-200">
          <Navigation className="w-4 h-4 text-rose-500 animate-pulse" />
          <span>Emergency Medical Dispatch Route</span>
          <span className="text-slate-500">•</span>
          <span className="text-rose-400 font-bold">Priority Cold-Chain Transit</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-800 text-slate-300 border border-slate-700">
            {isDelivered ? 'Arrived at Destination' : `${order.distanceRemainingKm} km remaining`}
          </span>
        </div>
      </div>

      {/* Main Interactive Map View Canvas */}
      <div className="relative flex-1 w-full h-full bg-[#080C14] overflow-hidden">
        
        {/* Grid Map Background */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-40" />

        {/* Animated Connecting Vector Path */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {/* Provider (left 20%, top 30%) to Destination (right 80%, bottom 75%) */}
          <path
            d="M 20% 30% Q 45% 40%, 80% 75%"
            fill="none"
            stroke="#334155"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
          <path
            d="M 20% 30% Q 45% 40%, 80% 75%"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="3.5"
            strokeDasharray="8 4"
            className="animate-wave opacity-90"
          />
        </svg>

        {/* Provider Node (Origin) */}
        <div className="absolute left-[20%] top-[30%] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <span className="mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-emerald-300 border border-emerald-500/30 whitespace-nowrap shadow-md">
            {order.provider.name}
          </span>
        </div>

        {/* Moving Vehicle Node (Transit) */}
        <div
          style={{
            left: isDelivered ? '80%' : '52%',
            top: isDelivered ? '75%' : '50%',
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center transition-all duration-700 ease-in-out"
        >
          <div className="relative">
            {!isDelivered && (
              <span className="absolute -inset-2 rounded-full bg-rose-500/40 animate-ping" />
            )}
            <div className="w-11 h-11 rounded-full bg-rose-600 border-2 border-white text-white flex items-center justify-center shadow-xl shadow-rose-600/50">
              <Bike className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-1 px-2 py-0.5 rounded text-[10px] font-extrabold bg-rose-950 text-rose-300 border border-rose-500/40 whitespace-nowrap shadow-lg flex items-center gap-1">
            <span>{order.vehicle.registrationNumber}</span>
            <span className="text-[9px] text-slate-400">({order.deliveryPartner.name})</span>
          </div>
        </div>

        {/* Patient Hospital Destination Node */}
        <div className="absolute left-[80%] top-[75%] -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-rose-600 border-2 border-white text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
              <MapPin className="w-5 h-5" />
            </div>
          </div>
          <span className="mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 text-white border border-slate-700 whitespace-nowrap shadow-md">
            {order.hospitalName}
          </span>
        </div>

        {/* Floating Proximity Status Card */}
        <div className="absolute top-3 left-3 z-30 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-md text-[11px] space-y-0.5 text-slate-200">
          <div className="font-bold flex items-center gap-1.5 text-rose-400">
            <ShieldAlert className="w-3.5 h-3.5" /> Emergency Cold-Chain Secured
          </div>
          <div className="text-slate-400">
            Temp: <strong className="text-slate-200">2°C - 6°C Monitored</strong>
          </div>
        </div>

      </div>
    </div>
  );
};
