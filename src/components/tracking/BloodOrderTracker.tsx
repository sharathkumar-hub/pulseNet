import React, { useState } from 'react';
import { 
  Bike, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Building2, 
  CheckCircle2, 
  Copy, 
  Check, 
  ArrowRight, 
  Radio, 
  ShieldAlert, 
  Play, 
  RotateCcw,
  Navigation,
  FileText,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { TrackingMap } from './TrackingMap';
import { BloodOrderStage } from '../../types';

export const BloodOrderTracker: React.FC = () => {
  const { bloodOrders, activeTrackedOrderId, advanceOrderStage, setActiveTab } = useEmergency();
  const [copiedReg, setCopiedReg] = useState(false);

  const activeOrder = bloodOrders.find(o => o.id === activeTrackedOrderId) || bloodOrders[0];

  if (!activeOrder) {
    return (
      <div className="py-16 text-center max-w-xl mx-auto space-y-4">
        <h2 className="text-xl font-bold text-white">No active blood orders found</h2>
        <button
          onClick={() => setActiveTab('BLOOD')}
          className="py-2.5 px-6 rounded-xl bg-rose-600 text-white font-bold text-xs"
        >
          Locate Blood Donors / Create Request
        </button>
      </div>
    );
  }

  const stages: { id: BloodOrderStage; label: string; desc: string }[] = [
    { id: 'PLACED', label: 'Order Placed', desc: 'Emergency blood request initiated' },
    { id: 'CONFIRMED', label: 'Request Confirmed', desc: 'Blood bank reserve allocated' },
    { id: 'PREPARED', label: 'Blood Prepared', desc: 'Screened & sealed in cold-chain box' },
    { id: 'PICKED_UP', label: 'Picked Up', desc: 'Handed over to delivery partner' },
    { id: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'En-route in medical dispatch vehicle' },
    { id: 'DELIVERED', label: 'Delivered', desc: 'Handed over at hospital ICU' },
  ];

  const currentStageIndex = stages.findIndex(s => s.id === activeOrder.currentStage);

  const handleCopyRegistration = () => {
    navigator.clipboard.writeText(activeOrder.vehicle.registrationNumber);
    setCopiedReg(true);
    setTimeout(() => setCopiedReg(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header & Emergency Priority Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-black uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5" /> HIGH EMERGENCY PRIORITY
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-800 dark:bg-slate-900 text-slate-300 border border-slate-700 text-xs font-bold font-mono">
              ORDER ID: {activeOrder.id}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Emergency Blood Logistics Tracker
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Live cold-chain tracking from blood bank reserve to hospital ICU bed.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('ORDER_HISTORY')}
            className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors border border-slate-700"
          >
            <FileText className="w-4 h-4 text-slate-400" />
            <span>Order History</span>
          </button>

          <button
            onClick={() => advanceOrderStage(activeOrder.id)}
            className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-all"
            title="Advance tracking stage for presentation demo"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Simulate Next Stage</span>
          </button>
        </div>
      </div>

      {/* Prominent Delivery Status Summary Card */}
      <div className="p-6 rounded-2xl bg-slate-900/95 dark:bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider mb-0.5">Current Logistics Status</span>
            <span className="font-black text-base text-rose-400 flex items-center gap-1.5">
              <Radio className="w-4 h-4 animate-pulse text-rose-500" />
              {activeOrder.currentStage.replace(/_/g, ' ')}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider mb-0.5">Estimated Arrival</span>
            <span className="font-extrabold text-lg text-emerald-400 flex items-center gap-1">
              <Clock className="w-4 h-4" /> {activeOrder.estimatedDeliveryTime}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider mb-0.5">Blood Requirement</span>
            <span className="font-black text-sm text-white">
              {activeOrder.units} Units of <span className="text-rose-400 font-extrabold">{activeOrder.bloodGroup}</span>
            </span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider mb-0.5">Destination Hospital</span>
            <span className="font-bold text-slate-200 truncate block">
              {activeOrder.hospitalName}
            </span>
          </div>
        </div>

        {/* Quick Action Contact Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>Temperature Maintained: <strong className="text-white">2°C – 6°C Verified Cold Box</strong></span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              href={`tel:${activeOrder.deliveryPartner.phone}`}
              className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-rose-600/30"
            >
              <Phone className="w-3.5 h-3.5" /> Call Delivery Partner
            </a>
            <a
              href={`tel:${activeOrder.provider.contactPhone}`}
              className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-700"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Call Blood Bank
            </a>
          </div>
        </div>
      </div>

      {/* Grid: Live Map & Emergency Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Map & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Medical Delivery Map Layer */}
          <div className="space-y-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Navigation className="w-4 h-4 text-rose-500 animate-pulse" />
              <span>Real-Time Medical Route Vector</span>
            </h2>
            <TrackingMap order={activeOrder} />
          </div>

          {/* Logistics Pipeline Timeline */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Clock className="w-4 h-4 text-rose-500" /> Medical Emergency Logistics Pipeline
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              {stages.map((stageItem, index) => {
                const isCompleted = index <= currentStageIndex;
                const isCurrent = index === currentStageIndex;

                return (
                  <div key={stageItem.id} className="relative flex items-start gap-4 text-xs">
                    {/* Circle Node Badge */}
                    <div
                      className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] transition-all z-10 ${
                        isCompleted
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/40 border border-rose-400'
                          : 'bg-slate-950 text-slate-500 border border-slate-800'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : index + 1}
                    </div>

                    <div className="space-y-0.5 flex-1">
                      <div className="flex items-center justify-between">
                        <span className={`font-bold text-sm ${isCurrent ? 'text-rose-400' : isCompleted ? 'text-white' : 'text-slate-500'}`}>
                          {stageItem.label}
                        </span>
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-rose-500/20 text-rose-400 uppercase tracking-wider animate-pulse">
                            ACTIVE STAGE
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 leading-relaxed text-[11px]">
                        {stageItem.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Col: Delivery Partner, Vehicle & Provider Cards */}
        <div className="space-y-6">
          
          {/* Delivery Partner Details Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Assigned Delivery Partner</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                Verified Medical Dispatcher
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
                <img
                  src={activeOrder.deliveryPartner.avatarUrl}
                  alt={activeOrder.deliveryPartner.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-extrabold text-white text-base">{activeOrder.deliveryPartner.name}</h4>
                <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                  <Radio className="w-3 h-3 animate-pulse" /> {activeOrder.deliveryPartner.statusText}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Partner Phone:</span>
                <strong className="text-slate-200">{activeOrder.deliveryPartner.phone}</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimated Arrival:</span>
                <strong className="text-emerald-400 font-bold">{activeOrder.deliveryPartner.estimatedArrivalMins} mins</strong>
              </div>
            </div>

            <a
              href={`tel:${activeOrder.deliveryPartner.phone}`}
              className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-rose-600/20"
            >
              <Phone className="w-3.5 h-3.5" /> Call Delivery Partner Direct
            </a>
          </div>

          {/* Vehicle Information Card */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Logistics Vehicle</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Cold-Chain Equipped
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-semibold">{activeOrder.vehicle.type}</div>
                
                {/* Prominent Vehicle Registration Number */}
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-3 py-1 rounded-lg bg-slate-950 text-white font-black text-sm border border-slate-700 tracking-wider font-mono shadow-inner">
                    {activeOrder.vehicle.registrationNumber}
                  </span>
                  <button
                    onClick={handleCopyRegistration}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="Copy Registration Number"
                  >
                    {copiedReg ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Source Blood Provider / Blood Bank Details */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Source Blood Provider</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                Licensed Provider
              </span>
            </div>

            <div>
              <h4 className="font-extrabold text-white text-base">{activeOrder.provider.name}</h4>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-500" /> {activeOrder.provider.address}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Distance:</span>
                <strong className="text-slate-200">{activeOrder.provider.distanceKm} km from hospital</strong>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Blood Bank Contact:</span>
                <strong className="text-slate-200">{activeOrder.provider.contactPhone}</strong>
              </div>
            </div>
          </div>

          {/* Real-Time Activity Log Feed */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider border-b border-slate-800 pb-2">
              Logistics Activity Stream
            </h4>
            <div className="space-y-2 text-xs">
              {activeOrder.activityLogs.map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-0.5">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-200">{log.title}</span>
                    <span className="text-[10px] text-slate-400">{log.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{log.description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
