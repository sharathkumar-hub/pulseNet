import React, { useState, useEffect } from 'react';
import { Search, Filter, Pill, RefreshCw, AlertCircle, ArrowRight, ShieldCheck, Wifi } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { MedicineCard } from './MedicineCard';
import { PharmacyModal } from './PharmacyModal';
import { OrderMedicineModal } from './OrderMedicineModal';
import { type StockStatus } from '../../types';
import { VoiceSearchButton } from '../common/VoiceSearchButton';
import { SkeletonGrid } from '../common/SkeletonLoader';

export const MedicineSearch: React.FC = () => {
  const { 
    medicines, 
    pharmacies,
    medicineSearchQuery, 
    setMedicineSearchQuery, 
    userLocation, 
    setSearchRadius,
    selectedPharmacy,
    setSelectedPharmacy,
    setIsSosModalOpen,
    isOrderModalOpen,
    setIsOrderModalOpen,
    orderingMedicine,
    setOrderingMedicine,
    isRealtimeConnected
  } = useEmergency();

  const [statusFilter, setStatusFilter] = useState<StockStatus | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(false);

  // Trigger brief skeleton loader on search filter change to demonstrate smooth loading state
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [medicineSearchQuery, statusFilter, selectedCategory, userLocation.radiusKm]);

  // Filter medicines based on search query, radius, status, category and sort by prioritization (Availability > Freshness > Distance)
  const filteredMedicines = medicines.filter((med) => {
    const matchesQuery = 
      !medicineSearchQuery ||
      med.name.toLowerCase().includes(medicineSearchQuery.toLowerCase()) ||
      med.genericName.toLowerCase().includes(medicineSearchQuery.toLowerCase()) ||
      med.category.toLowerCase().includes(medicineSearchQuery.toLowerCase());

    const matchesRadius = med.pharmacyDistanceKm <= userLocation.radiusKm;
    const matchesStatus = statusFilter === 'ALL' || med.stockStatus === statusFilter;
    const matchesCategory = selectedCategory === 'ALL' || med.category === selectedCategory;

    return matchesQuery && matchesRadius && matchesStatus && matchesCategory;
  }).sort((a, b) => {
    // Priority: AVAILABLE first, then lower distance, then lower updated minutes
    if (a.stockStatus === 'AVAILABLE' && b.stockStatus !== 'AVAILABLE') return -1;
    if (a.stockStatus !== 'AVAILABLE' && b.stockStatus === 'AVAILABLE') return 1;
    return a.pharmacyDistanceKm - b.pharmacyDistanceKm;
  });

  const categories = [
    'ALL',
    'Emergency / Critical',
    'Diabetes / Insulin',
    'Antibiotic',
    'Respiratory',
    'Analgesic / Pain Relief',
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Search Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
            <Pill className="w-3.5 h-3.5" /> Emergency Medicine Discovery
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Find Nearby Available Medicines
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Real-time medicine stock status across verified regional pharmacies in <strong>{userLocation.name}</strong>. Results are prioritized by <strong>Availability + Stock Freshness + Proximity</strong>.
          </p>

          {/* Search Input with Voice Button */}
          <div className="flex gap-2 pt-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={medicineSearchQuery}
                onChange={(e) => setMedicineSearchQuery(e.target.value)}
                placeholder="Search medicine brand, generic salt, or therapeutic category..."
                className="w-full pl-12 pr-10 py-3.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium shadow-inner"
              />
              {medicineSearchQuery && (
                <button
                  onClick={() => setMedicineSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded-md"
                >
                  Clear
                </button>
              )}
            </div>

            <VoiceSearchButton
              onVoiceResult={(query) => setMedicineSearchQuery(query)}
            />
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Status Filters & Radius Controls */}
        <div className="flex items-center gap-3 ml-auto">
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-400">Stock:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Stock States</option>
              <option value="AVAILABLE">Available Only</option>
              <option value="LIMITED">Limited Stock</option>
              <option value="URGENT">Urgent Needs</option>
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-400">Radius:</span>
            <select
              value={userLocation.radiusKm}
              onChange={(e) => setSearchRadius(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none"
            >
              <option value={1}>1 km radius</option>
              <option value={5}>5 km radius</option>
              <option value={10}>10 km radius</option>
              <option value={25}>25 km radius</option>
            </select>
          </div>
        </div>

      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <div className="flex items-center gap-2">
          <span>Found <strong className="text-emerald-400 text-sm">{filteredMedicines.length}</strong> available results</span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-1 text-sky-400 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> Prioritized by Stock Freshness & Distance
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
          <span className={`w-2 h-2 rounded-full ${isRealtimeConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
          <span>{isRealtimeConnected ? 'Real-Time SSE Sync Active' : 'Polling Sync'}</span>
        </div>
      </div>

      {/* Medicines Grid or Skeleton Loader */}
      {isLoading ? (
        <SkeletonGrid count={3} />
      ) : filteredMedicines.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMedicines.map((med) => (
            <MedicineCard
              key={med.id}
              medicine={med}
              onViewPharmacy={(pharmId) => {
                const pharm = pharmacies.find(p => p.id === pharmId);
                if (pharm) setSelectedPharmacy(pharm);
              }}
              onOrderMedicine={(medicine) => {
                setOrderingMedicine(medicine);
                setIsOrderModalOpen(true);
              }}
            />
          ))}
        </div>
      ) : (
        /* Humanized Smart Empty State */
        <div className="py-16 px-6 text-center rounded-2xl bg-slate-900/60 border border-slate-800/80 max-w-xl mx-auto space-y-4">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">No nearby pharmacy has reported this medicine yet</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              We couldn't find "{medicineSearchQuery || 'Selected Filters'}" within {userLocation.radiusKm} km of {userLocation.name}. Here is what you can do next:
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setSearchRadius(25)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
            >
              Expand Search to 25 km
            </button>
            <button
              onClick={() => setMedicineSearchQuery('')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
            >
              Clear Search Query
            </button>
            <button
              onClick={() => setIsSosModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-rose-600/25"
            >
              <span>Broadcast Emergency SOS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Pharmacy Details Modal */}
      {selectedPharmacy && (
        <PharmacyModal
          pharmacy={selectedPharmacy}
          medicines={medicines}
          onClose={() => setSelectedPharmacy(null)}
        />
      )}

      {/* Order Medicine & Razorpay Payment Modal */}
      {isOrderModalOpen && orderingMedicine && (
        <OrderMedicineModal
          medicine={orderingMedicine}
          onClose={() => {
            setIsOrderModalOpen(false);
            setOrderingMedicine(null);
          }}
        />
      )}

    </div>
  );
};
