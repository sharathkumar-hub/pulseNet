import React, { useState } from 'react';
import { Pill, Droplet, Truck, Clock, MapPin, ChevronRight, CheckCircle2, CreditCard, Building2, AlertCircle } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';

export const PatientOrders: React.FC = () => {
  const {
    bloodOrders,
    medicineOrders,
    setActiveTrackedOrderId,
    setActiveTab,
    setSelectedPharmacy,
    pharmacies,
    payForMedicineOrder,
  } = useEmergency();
  const [activeSubTab, setActiveSubTab] = useState<'BLOOD' | 'MEDICINE'>('BLOOD');

  const getOrderStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
      case 'COMPLETED':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'PREPARING':
      case 'READY_FOR_PICKUP':
      case 'OUT_FOR_DELIVERY':
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
      case 'CANCELLED':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'PENDING_CONFIRMATION':
      default:
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/30 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-rose-400 uppercase tracking-wider">Patient Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">My Emergency Orders & Requests</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">Track active healthcare requests, medicine orders, and payment status.</p>
        </div>

        {/* Sub-tab segmented control */}
        <div className="flex p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs">
          <button
            onClick={() => setActiveSubTab('BLOOD')}
            className={`py-2 px-4 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              activeSubTab === 'BLOOD' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Droplet className="w-3.5 h-3.5" /> Blood Logistics ({bloodOrders.length})
          </button>
          <button
            onClick={() => setActiveSubTab('MEDICINE')}
            className={`py-2 px-4 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
              activeSubTab === 'MEDICINE' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Pill className="w-3.5 h-3.5" /> Medicine Orders ({medicineOrders.length})
          </button>
        </div>
      </div>

      {/* Blood Orders Tab Content */}
      {activeSubTab === 'BLOOD' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {bloodOrders.map((order) => (
            <div key={order.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-rose-600 text-white font-black text-lg flex items-center justify-center">
                    {order.bloodGroup}
                  </div>
                  <div>
                    <div className="font-extrabold text-white text-base">{order.id}</div>
                    <div className="text-xs text-slate-400">{order.hospitalName}</div>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  {order.currentStage.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Provider:</span>
                  <strong className="text-slate-200">{order.provider.name}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery Vehicle:</span>
                  <strong className="text-rose-400 font-mono">{order.vehicle.registrationNumber}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Estimated Arrival:</span>
                  <strong className="text-emerald-400 font-bold">{order.estimatedDeliveryTime}</strong>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTrackedOrderId(order.id);
                  setActiveTab('BLOOD_TRACKING');
                }}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-rose-600/20"
              >
                <Truck className="w-4 h-4" /> Track Emergency Delivery Live
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Medicine Orders Tab Content */}
      {activeSubTab === 'MEDICINE' && (
        <div>
          {medicineOrders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {medicineOrders.map((order) => (
                <div
                  key={order.orderId || (order as any)._id}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-base font-mono">
                          {order.orderId}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getOrderStatusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                        <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                        {order.pharmacyName}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="font-black text-base text-emerald-400">
                        ₹{order.totalAmount}
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          order.paymentStatus === 'PAID'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}
                      >
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  {/* Items Summary */}
                  <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      Ordered Medicines ({order.items?.length || 0})
                    </span>
                    <div className="space-y-1">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-slate-300 text-xs">
                          <span>
                            {item.medicineName} <span className="text-slate-500">x{item.quantity}</span>
                          </span>
                          <span className="font-bold text-slate-200">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-slate-800/80 flex justify-between text-[11px] text-slate-400">
                      <span>Type: {order.orderType === 'HOME_DELIVERY' ? 'Home Delivery' : 'In-Store Pickup'}</span>
                      <span>Method: {order.paymentMethod === 'ONLINE_RAZORPAY' ? 'Razorpay Online' : 'Pay on Pickup'}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {order.paymentStatus !== 'PAID' && order.paymentMethod === 'ONLINE_RAZORPAY' && (
                      <button
                        onClick={() => payForMedicineOrder(order)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-rose-600/20"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay ₹{order.totalAmount} with Razorpay</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        const pharm = pharmacies.find((p) => p.id === order.pharmacyId);
                        if (pharm) setSelectedPharmacy(pharm);
                        setActiveTab('MEDICINE');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <span>Store</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 px-6 text-center rounded-2xl bg-slate-900/60 border border-slate-800 max-w-md mx-auto space-y-3">
              <Pill className="w-10 h-10 text-emerald-400 mx-auto opacity-80" />
              <h3 className="text-base font-bold text-white">No medicine orders yet</h3>
              <p className="text-xs text-slate-400">
                You haven't reserved any medicines from regional pharmacies yet.
              </p>
              <button
                onClick={() => setActiveTab('MEDICINE')}
                className="mt-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Browse Medicines
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
