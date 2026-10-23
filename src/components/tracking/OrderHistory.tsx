import React, { useState } from 'react';
import { FileText, Search, Clock, ShieldCheck, MapPin, Phone, ChevronRight, X, Bike, Building2, Radio } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { BloodOrder } from '../../types';
import { Badge } from '../common/Badge';

export const OrderHistory: React.FC = () => {
  const { bloodOrders, setActiveTrackedOrderId, setActiveTab } = useEmergency();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<BloodOrder | null>(null);

  const filteredOrders = bloodOrders.filter(o => 
    !searchQuery || 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.bloodGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.hospitalName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <FileText className="w-3.5 h-3.5" /> Emergency Logistics History
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Blood Order Records & History
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Review past emergency blood dispatches, provider logs, and delivery receipts.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order ID (#BLD-10248)..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredOrders.map((order) => {
          const isDelivered = order.currentStage === 'DELIVERED';

          return (
            <div
              key={order.id}
              className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all shadow-xl space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-rose-600 text-white font-black text-lg flex items-center justify-center shadow-lg shadow-rose-600/30">
                      {order.bloodGroup}
                    </div>
                    <div>
                      <div className="font-extrabold text-base text-white">{order.id}</div>
                      <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-500" /> Created {order.createdAt}
                      </div>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    isDelivered
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse'
                  }`}>
                    {order.currentStage.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1.5 mb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Hospital:</span>
                    <strong className="text-white truncate max-w-[200px]">{order.hospitalName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Provider Bank:</span>
                    <strong className="text-slate-300">{order.provider.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Vehicle:</span>
                    <strong className="text-rose-400 font-mono">{order.vehicle.registrationNumber}</strong>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => setSelectedOrderDetails(order)}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <span>View Details</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTrackedOrderId(order.id);
                    setActiveTab('BLOOD_TRACKING');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-all shadow-md shadow-rose-600/20"
                >
                  <span>Track Live</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Order Modal */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-rose-400 font-bold uppercase">Order Breakdown</span>
                <h3 className="text-xl font-extrabold text-white">{selectedOrderDetails.id}</h3>
              </div>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-950 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Blood Group</span>
                <span className="font-bold text-rose-400 text-base">{selectedOrderDetails.bloodGroup} ({selectedOrderDetails.units} Units)</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Status</span>
                <span className="font-bold text-emerald-400">{selectedOrderDetails.currentStage}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Created</span>
                <span className="font-bold text-slate-200">{selectedOrderDetails.createdAt}</span>
              </div>
            </div>

            {/* Provider info */}
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-400" /> {selectedOrderDetails.provider.name}
              </div>
              <p className="text-slate-400">{selectedOrderDetails.provider.address}</p>
            </div>

            {/* Delivery Partner & Vehicle */}
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Bike className="w-4 h-4 text-rose-400" /> {selectedOrderDetails.deliveryPartner.name}
                </div>
                <span className="font-mono font-bold text-slate-200 bg-slate-800 px-2 py-0.5 rounded">
                  {selectedOrderDetails.vehicle.registrationNumber}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveTrackedOrderId(selectedOrderDetails.id);
                setSelectedOrderDetails(null);
                setActiveTab('BLOOD_TRACKING');
              }}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
            >
              Open Live Tracking Map & Logistics Pipeline
            </button>

          </div>
        </div>
      )}

    </div>
  );
};
