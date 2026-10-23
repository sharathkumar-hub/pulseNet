import React from 'react';
import { Pill, MapPin, Phone, Clock, Navigation, CheckCircle2, ChevronRight, FileText, ShoppingBag } from 'lucide-react';
import { Medicine } from '../../types';
import { Badge } from '../common/Badge';
import { formatDistanceKm } from '../../services/distanceService';
import { useEmergency } from '../../context/EmergencyContext';

interface MedicineCardProps {
  medicine: Medicine;
  onViewPharmacy: (pharmacyId: string) => void;
  onOrderMedicine?: (medicine: Medicine) => void;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({ medicine, onViewPharmacy, onOrderMedicine }) => {
  const { setOrderingMedicine, setIsOrderModalOpen } = useEmergency();

  const handleOrderClick = () => {
    if (onOrderMedicine) {
      onOrderMedicine(medicine);
    } else {
      setOrderingMedicine(medicine);
      setIsOrderModalOpen(true);
    }
  };

  const isOutOfStock = medicine.stockStatus === 'UNAVAILABLE' || medicine.stockQuantity === 0;

  return (
    <div className="relative group rounded-2xl bg-slate-900/90 border border-slate-800/90 p-5 hover:border-emerald-500/40 hover:bg-slate-900 transition-all duration-200 shadow-xl flex flex-col justify-between">
      
      {/* Top Header Row */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/60 inline-block mb-1">
              {medicine.category}
            </span>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors leading-tight">
              {medicine.name}
            </h3>
            <p className="text-xs text-slate-400 font-medium italic mt-0.5">
              Generic: {medicine.genericName}
            </p>
          </div>
          
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge status={medicine.stockStatus} size="sm" />
            <span className="text-[10px] text-slate-500 font-medium">
              {medicine.stockQuantity > 0 ? `${medicine.stockQuantity} in stock` : 'Out of stock'}
            </span>
          </div>
        </div>

        {/* Dosage & Price Row */}
        <div className="flex items-center justify-between py-2 px-3 my-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs">
          <span className="text-slate-300 font-medium">{medicine.dosage}</span>
          <span className="font-extrabold text-sm text-emerald-400">
            ₹{medicine.price}
          </span>
        </div>

        {/* Prescription Tag & Description */}
        {medicine.requiresPrescription && (
          <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 mb-3 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Prescription required upon delivery/pickup</span>
          </div>
        )}

        {/* Pharmacy Details Box */}
        <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/50 space-y-1.5 mb-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-200 flex items-center gap-1.5 truncate">
              <Pill className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {medicine.pharmacyName}
            </span>
            <span className="text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 shrink-0">
              {formatDistanceKm(medicine.pharmacyDistanceKm)}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-500" />
              {medicine.pharmacyLocality}
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <Clock className="w-3 h-3 text-emerald-400" /> Updated {medicine.updatedMinutesAgo}m ago
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-800/60">
        <button
          onClick={() => onViewPharmacy(medicine.pharmacyId)}
          className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1 transition-colors"
          title="View pharmacy profile & hours"
        >
          <span>Store</span>
          <ChevronRight className="w-3 h-3" />
        </button>

        <a
          href={`tel:${medicine.pharmacyPhone}`}
          className="py-2 px-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1 transition-all"
          title="Direct pharmacy phone line"
        >
          <Phone className="w-3 h-3" />
          <span>Call</span>
        </a>

        <button
          onClick={handleOrderClick}
          disabled={isOutOfStock}
          className="py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-all shadow-md shadow-emerald-600/20 disabled:opacity-40 disabled:cursor-not-allowed"
          title={isOutOfStock ? 'Currently out of stock' : 'Order or reserve stock'}
        >
          <ShoppingBag className="w-3 h-3" />
          <span>Order</span>
        </button>
      </div>

    </div>
  );
};
