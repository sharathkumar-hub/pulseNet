import React from 'react';
import { X, MapPin, Phone, Clock, ShieldCheck, Pill, CheckCircle2, Navigation, AlertCircle, ShoppingBag } from 'lucide-react';
import { Pharmacy, Medicine } from '../../types';
import { Badge } from '../common/Badge';
import { useEmergency } from '../../context/EmergencyContext';

interface PharmacyModalProps {
  pharmacy: Pharmacy;
  medicines: Medicine[];
  onClose: () => void;
}

export const PharmacyModal: React.FC<PharmacyModalProps> = ({ pharmacy, medicines, onClose }) => {
  const { setOrderingMedicine, setIsOrderModalOpen } = useEmergency();
  const pharmacyMeds = medicines.filter(m => m.pharmacyId === pharmacy.id);

  const handleOrder = (med: Medicine) => {
    setOrderingMedicine(med);
    setIsOrderModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header Banner */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950/40 border-b border-slate-800 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                24/7 Emergency Partner
              </span>
              <span className="text-xs text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                {pharmacy.distanceKm} km from you
              </span>
            </div>
            <h2 className="text-2xl font-black text-white">{pharmacy.name}</h2>
            <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" /> {pharmacy.address}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Details Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-950 border-b border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Status</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {pharmacy.openNow ? 'Open Now' : 'Closed'}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Operating Hours</span>
            <span className="font-bold text-slate-200">{pharmacy.operatingHours}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Stock Last Updated</span>
            <span className="font-bold text-slate-200">{pharmacy.updatedMinutesAgo} mins ago</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-semibold uppercase">Verification</span>
            <span className="font-bold text-sky-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Licensed Chemist
            </span>
          </div>
        </div>

        {/* Main Content Body - Inventory List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Pill className="w-4 h-4 text-emerald-400" /> Reported Available Inventory ({pharmacyMeds.length})
            </h3>
            <span className="text-xs text-slate-400">Live inventory sync active</span>
          </div>

          <div className="space-y-2">
            {pharmacyMeds.map((med) => (
              <div
                key={med.id}
                className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{med.name}</span>
                    <Badge status={med.stockStatus} size="sm" />
                  </div>
                  <div className="text-xs text-slate-400">
                    Dosage: <span className="text-slate-300 font-medium">{med.dosage}</span> • {med.category}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="font-black text-sm text-emerald-400">₹{med.price}</div>
                    <div className="text-[11px] text-slate-400">{med.stockQuantity} units available</div>
                  </div>

                  <button
                    onClick={() => handleOrder(med)}
                    disabled={med.stockStatus === 'UNAVAILABLE' || med.stockQuantity === 0}
                    className="py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 transition-all disabled:opacity-40"
                  >
                    <ShoppingBag className="w-3 h-3" />
                    <span>Order</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pharmacyMeds.length === 0 && (
            <div className="py-8 text-center text-slate-400 text-xs">
              No individual inventory items logged yet for this pharmacy demo.
            </div>
          )}

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Emergency Guidance:</strong> Medicine stock can fluctuate rapidly during high demand. We advise calling the pharmacist directly before traveling.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          <a
            href={`tel:${pharmacy.phone}`}
            className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-600/20"
          >
            <Phone className="w-4 h-4" /> Direct Emergency Line ({pharmacy.phone})
          </a>
          <button
            onClick={onClose}
            className="py-3 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
