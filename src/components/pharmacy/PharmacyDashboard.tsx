import React, { useState, useEffect, useMemo } from 'react';
import {
  Store, Package, Search, Filter, AlertTriangle, CheckCircle2, Clock,
  XCircle, TrendingDown, ChevronDown, Info, ShieldCheck, RefreshCw,
  Plus, Edit2, Trash2, BarChart3, DollarSign, Building2, Phone,
  MapPin, Tag, Loader2, WifiOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api/apiClient';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface PharmacyInventoryItem {
  id: string;
  name: string;
  category: string;
  dosage?: string;
  batchNo?: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  packUnit?: string;
  expiryDate?: string;
  requiresPrescription?: boolean;
  stockStatus: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const TODAY = new Date();

function getExpiryStatus(iso?: string): 'expired' | 'near_expiry' | 'ok' | 'unknown' {
  if (!iso) return 'unknown';
  const expiry = new Date(iso);
  const diffDays = Math.ceil((expiry.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'expired';
  if (diffDays <= 90) return 'near_expiry';
  return 'ok';
}

function formatCurrency(v: number) {
  return `₹${v.toFixed(2)}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

const StockBadge: React.FC<{ item: PharmacyInventoryItem }> = ({ item }) => {
  if (item.stock === 0 || item.stockStatus === 'UNAVAILABLE') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <XCircle className="w-3 h-3" /> Out of Stock
      </span>
    );
  }
  if (item.stockStatus === 'LIMITED' || item.stock <= item.reorderLevel) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse">
        <TrendingDown className="w-3 h-3" /> Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
      <CheckCircle2 className="w-3 h-3" /> In Stock
    </span>
  );
};

const ExpiryBadge: React.FC<{ expiryDate?: string }> = ({ expiryDate }) => {
  const status = getExpiryStatus(expiryDate);
  if (!expiryDate || status === 'unknown') {
    return <span className="text-[10px] text-slate-500">—</span>;
  }
  if (status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <AlertTriangle className="w-3 h-3" /> Expired
      </span>
    );
  }
  if (status === 'near_expiry') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30">
        <Clock className="w-3 h-3" /> {formatDate(expiryDate)} (≤90d)
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-700/60 text-slate-400 border border-slate-700">
      <CheckCircle2 className="w-3 h-3" /> {formatDate(expiryDate)}
    </span>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Demo data for pharmacies (used when backend is offline / no real inventory)
// ─────────────────────────────────────────────────────────────────────────────

const PHARMACY_DEMO: PharmacyInventoryItem[] = [
  { id: 'pd-001', name: 'Paracetamol 500 mg Tablet', category: 'Analgesic / Antipyretic', dosage: '500mg Strip of 10', batchNo: 'PCM-PHM-026', stock: 450, reorderLevel: 80, unitPrice: 2.20, packUnit: 'Strip of 10', expiryDate: '2028-01-31', requiresPrescription: false, stockStatus: 'AVAILABLE' },
  { id: 'pd-002', name: 'Amoxicillin 500 mg Capsule', category: 'Antibiotic', dosage: '500mg Capsule', batchNo: 'AMX-PHM-026', stock: 180, reorderLevel: 40, unitPrice: 9.00, packUnit: 'Capsule', expiryDate: '2027-08-31', requiresPrescription: true, stockStatus: 'AVAILABLE' },
  { id: 'pd-003', name: 'Cetirizine 10 mg Tablet', category: 'Antihistamine', dosage: '10mg Tab', batchNo: 'CTZ-PHM-026', stock: 320, reorderLevel: 60, unitPrice: 3.20, packUnit: 'Tab', expiryDate: '2027-07-31', requiresPrescription: false, stockStatus: 'AVAILABLE' },
  { id: 'pd-004', name: 'Omeprazole 20 mg Capsule', category: 'Gastrointestinal', dosage: '20mg Capsule', batchNo: 'OMP-PHM-026', stock: 25, reorderLevel: 50, unitPrice: 5.50, packUnit: 'Capsule', expiryDate: '2027-06-30', requiresPrescription: false, stockStatus: 'LIMITED' },
  { id: 'pd-005', name: 'ORS Sachets (WHO Formula)', category: 'Rehydration', dosage: 'Sachet 21g', batchNo: 'ORS-PHM-026', stock: 600, reorderLevel: 100, unitPrice: 12.50, packUnit: 'Sachet 21g', expiryDate: '2027-09-30', requiresPrescription: false, stockStatus: 'AVAILABLE' },
  { id: 'pd-006', name: 'Metformin 500 mg Tablet', category: 'Antidiabetic', dosage: '500mg Tab', batchNo: 'MET-PHM-026', stock: 0, reorderLevel: 50, unitPrice: 3.80, packUnit: 'Tab', expiryDate: '2027-10-31', requiresPrescription: true, stockStatus: 'UNAVAILABLE' },
  { id: 'pd-007', name: 'Atorvastatin 10 mg Tablet', category: 'Cardiovascular', dosage: '10mg Tab', batchNo: 'ATV-PHM-026', stock: 200, reorderLevel: 45, unitPrice: 5.00, packUnit: 'Tab', expiryDate: '2028-01-31', requiresPrescription: true, stockStatus: 'AVAILABLE' },
  { id: 'pd-008', name: 'Vitamin D3 60,000 IU Capsule', category: 'Vitamin / Supplement', dosage: '60,000 IU Capsule', batchNo: 'VD3-PHM-026', stock: 150, reorderLevel: 30, unitPrice: 30.00, packUnit: 'Capsule', expiryDate: '2028-03-31', requiresPrescription: false, stockStatus: 'AVAILABLE' },
  { id: 'pd-009', name: 'Salbutamol Inhaler 100 mcg', category: 'Respiratory', dosage: '200 Metered Doses', batchNo: 'SLB-PHM-025', stock: 35, reorderLevel: 15, unitPrice: 195.00, packUnit: 'Inhaler', expiryDate: '2027-03-31', requiresPrescription: true, stockStatus: 'LIMITED' },
  { id: 'pd-010', name: 'Povidone-Iodine 10% Solution', category: 'Wound Care / Antiseptic', dosage: '100 ml Bottle', batchNo: 'PVI-PHM-026', stock: 80, reorderLevel: 20, unitPrice: 45.00, packUnit: 'Bottle 100ml', expiryDate: '2027-10-31', requiresPrescription: false, stockStatus: 'AVAILABLE' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Main PharmacyDashboard Component
// ─────────────────────────────────────────────────────────────────────────────

export const PharmacyDashboard: React.FC = () => {
  const { user } = useAuth();

  const [records, setRecords] = useState<PharmacyInventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  // Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<PharmacyInventoryItem | null>(null);
  const [form, setForm] = useState<Partial<PharmacyInventoryItem>>({});
  const [saving, setSaving] = useState(false);

  // ── Fetch inventory from backend ───────────────────────────────────────────
  const fetchInventory = async () => {
    setLoading(true);
    setError(null);
    try {
      // The backend links pharmacy accounts by user ID;
      // We attempt to get inventory for the authenticated pharmacy user.
      // The backend GET /api/pharmacies/:id/inventory uses pharmacyId from the DB.
      const res = await apiRequest<{ success: boolean; inventory?: any[] }>(`/pharmacies/${user?.id}/inventory`);
      if (res.success && res.inventory && res.inventory.length > 0) {
        const mapped: PharmacyInventoryItem[] = res.inventory.map((inv: any) => ({
          id: inv._id,
          name: inv.medicineName,
          category: inv.category,
          dosage: inv.dosage,
          batchNo: undefined,
          stock: inv.quantity,
          reorderLevel: inv.quantity <= 5 ? inv.quantity : 5,
          unitPrice: inv.price,
          packUnit: inv.dosage,
          expiryDate: undefined,
          requiresPrescription: inv.requiresPrescription,
          stockStatus: inv.stockStatus,
        }));
        setRecords(mapped);
        setIsDemo(false);
      } else {
        // Backend returned empty or no inventory — use demo data
        setRecords(PHARMACY_DEMO);
        setIsDemo(true);
      }
    } catch {
      // Backend offline — use demo data
      setRecords(PHARMACY_DEMO);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // ── Derived ─────────────────────────────────────────────────────────────
  const allCategories = useMemo(
    () => ['All', ...Array.from(new Set(records.map((r) => r.category))).sort()],
    [records]
  );

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || r.name.toLowerCase().includes(q) || (r.batchNo || '').toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
      const matchCat = selectedCategory === 'All' || r.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [records, searchQuery, selectedCategory]);

  const stats = useMemo(() => {
    const total = records.length;
    const totalUnits = records.reduce((s, r) => s + r.stock, 0);
    const lowStock = records.filter((r) => r.stock === 0 || r.stockStatus === 'LIMITED' || r.stock <= r.reorderLevel).length;
    const expiryAlerts = records.filter((r) => {
      const s = getExpiryStatus(r.expiryDate);
      return s === 'expired' || s === 'near_expiry';
    }).length;
    const totalValue = records.reduce((s, r) => s + r.stock * r.unitPrice, 0);
    return { total, totalUnits, lowStock, expiryAlerts, totalValue };
  }, [records]);

  // ── CRUD ─────────────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditItem(null);
    setForm({ name: '', category: '', stock: 0, reorderLevel: 10, unitPrice: 0, stockStatus: 'AVAILABLE' });
    setShowModal(true);
  };

  const openEdit = (item: PharmacyInventoryItem) => {
    setEditItem(item);
    setForm({ ...item });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);
    try {
      if (isDemo) {
        // Demo mode — only update frontend state
        if (editItem) {
          setRecords((prev) => prev.map((r) => r.id === editItem.id ? { ...r, ...form } as PharmacyInventoryItem : r));
        } else {
          const newItem: PharmacyInventoryItem = {
            id: `pd-${Date.now()}`,
            name: form.name!,
            category: form.category || 'General',
            stock: Number(form.stock) || 0,
            reorderLevel: Number(form.reorderLevel) || 10,
            unitPrice: Number(form.unitPrice) || 0,
            stockStatus: (Number(form.stock) === 0 ? 'UNAVAILABLE' : Number(form.stock) <= 5 ? 'LIMITED' : 'AVAILABLE'),
            batchNo: form.batchNo,
            expiryDate: form.expiryDate,
            dosage: form.dosage,
            packUnit: form.packUnit,
            requiresPrescription: !!form.requiresPrescription,
          };
          setRecords((prev) => [newItem, ...prev]);
        }
      } else {
        // Real backend update
        await apiRequest(`/pharmacies/${user?.id}/inventory`, {
          method: 'PUT',
          body: JSON.stringify({
            medicineName: form.name,
            quantity: Number(form.stock),
            price: Number(form.unitPrice),
            category: form.category,
          }),
        });
        await fetchInventory();
      }
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
      setShowModal(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!window.confirm('Remove this record from pharmacy inventory?')) return;
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const rowClass = (item: PharmacyInventoryItem) => {
    const expiry = getExpiryStatus(item.expiryDate);
    if (expiry === 'expired') return 'bg-rose-500/5 border-l-2 border-rose-500';
    if (expiry === 'near_expiry') return 'bg-amber-500/5 border-l-2 border-amber-500';
    if (item.stock === 0 || item.stockStatus === 'UNAVAILABLE') return 'bg-rose-500/5 border-l-2 border-rose-400';
    if (item.stockStatus === 'LIMITED' || item.stock <= item.reorderLevel) return 'bg-amber-500/5 border-l-2 border-amber-400';
    return '';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-sky-500" />
        <p className="text-sm font-semibold">Loading pharmacy inventory…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Store className="w-3.5 h-3.5" /> Pharmacy Inventory Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {user?.organizationName || user?.name || 'My Pharmacy'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Manage your medicine stock, prices, batch records, and expiry monitoring.
          </p>
          {user?.phone && (
            <p className="text-slate-500 text-xs mt-1 flex items-center gap-1">
              <Phone className="w-3 h-3" /> {user.phone}
            </p>
          )}
          {user?.locality && (
            <p className="text-slate-500 text-xs flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {user.locality}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          {user?.licenseNo && (
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Licence: <strong className="text-white">{user.licenseNo}</strong></span>
            </div>
          )}
          <div className={`text-[11px] px-3 py-1 rounded-full font-bold ${isDemo ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
            {isDemo ? '⚠ Demo Mode' : '● Live Database'}
          </div>
        </div>
      </div>

      {/* Demo / Error Banner */}
      {isDemo && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <strong className="font-extrabold text-amber-200 block mb-0.5">⚠ Demonstration Data</strong>
            The backend is offline or no inventory was found for this pharmacy account. Showing sample demo records.
            Changes are stored in browser memory only and are not persisted. Start the backend server at port 5000 to connect to your live database.
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-2xl font-black text-sky-400">{stats.total}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Medicine Types</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-2xl font-black text-emerald-400">{stats.totalUnits.toLocaleString('en-IN')}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Units</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.lowStock > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.lowStock > 0 ? 'text-amber-400' : 'text-slate-300'}`}>{stats.lowStock}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Low / Out of Stock</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.expiryAlerts > 0 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.expiryAlerts > 0 ? 'text-rose-400' : 'text-slate-300'}`}>{stats.expiryAlerts}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Expiry Alerts</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-xl font-black text-violet-400">₹{(stats.totalValue).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Inventory Value</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, batch, category…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
          />
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowCategoryMenu((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap"
          >
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="font-semibold">{selectedCategory}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
          {showCategoryMenu && (
            <div className="absolute right-0 mt-1 w-60 rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl z-30 py-1 overflow-hidden max-h-64 overflow-y-auto">
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setSelectedCategory(cat); setShowCategoryMenu(false); }}
                  className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${selectedCategory === cat ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-300 hover:bg-slate-800'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fetchInventory()}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors border border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-slate-500">
              <Package className="w-12 h-12 text-slate-700" />
              <p className="text-sm font-semibold">No medicines match your filters</p>
              <p className="text-xs">Try a different search term or category.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[820px]">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[10px]">
                <tr>
                  <th className="p-4">Medicine</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Batch / Form</th>
                  <th className="p-4 text-right">Stock</th>
                  <th className="p-4 text-right">Reorder At</th>
                  <th className="p-4 text-right">Unit Price</th>
                  <th className="p-4 text-right">Total Value</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Expiry</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filtered.map((item) => (
                  <tr key={item.id} className={`hover:bg-slate-800/30 transition-colors ${rowClass(item)}`}>
                    <td className="p-4">
                      <div className="font-bold text-slate-100">{item.name}</div>
                      {item.dosage && <div className="text-[10px] text-slate-500 mt-0.5">{item.dosage}</div>}
                      {item.requiresPrescription && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-px rounded text-[9px] font-bold bg-violet-500/15 text-violet-400 mt-0.5">
                          <Tag className="w-2.5 h-2.5" /> Rx
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-slate-400">{item.category}</td>
                    <td className="p-4 font-mono text-slate-300 text-[11px]">{item.batchNo || '—'}</td>
                    <td className="p-4 text-right font-bold text-slate-100">{item.stock.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right text-slate-400">{item.reorderLevel}</td>
                    <td className="p-4 text-right font-bold text-emerald-400">{formatCurrency(item.unitPrice)}</td>
                    <td className="p-4 text-right text-slate-300">{formatCurrency(item.stock * item.unitPrice)}</td>
                    <td className="p-4"><StockBadge item={item} /></td>
                    <td className="p-4"><ExpiryBadge expiryDate={item.expiryDate} /></td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600/20 text-slate-400 hover:text-emerald-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Showing {filtered.length} of {records.length} records</span>
          <div className="flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isDemo ? 'Demo data — backend offline' : 'Connected to live database'}</span>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {editItem ? 'Edit Medicine Record' : 'Add Medicine Record'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            {isDemo && (
              <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                Demo mode: changes are stored in browser memory only.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Medicine Name', key: 'name', type: 'text', required: true, span: true },
                { label: 'Category', key: 'category', type: 'text', required: false, span: false },
                { label: 'Batch No.', key: 'batchNo', type: 'text', required: false, span: false },
                { label: 'Stock (units)', key: 'stock', type: 'number', required: false, span: false },
                { label: 'Reorder Level', key: 'reorderLevel', type: 'number', required: false, span: false },
                { label: 'Unit Price (₹)', key: 'unitPrice', type: 'number', required: false, span: false },
                { label: 'Expiry Date', key: 'expiryDate', type: 'date', required: false, span: false },
              ].map(({ label, key, type, required, span }) => (
                <div key={key} className={span ? 'sm:col-span-2' : ''}>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
                  </label>
                  <input
                    type={type}
                    value={String((form as any)[key] ?? '')}
                    onChange={(e) => setForm((prev) => ({ ...prev, [key]: type === 'number' ? Number(e.target.value) : e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 transition-all"
                    min={type === 'number' ? '0' : undefined}
                    step={key === 'unitPrice' ? '0.01' : undefined}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!form.name || saving}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editItem ? 'Save Changes' : 'Add Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
