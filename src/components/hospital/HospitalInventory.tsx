import React, { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingDown,
  ChevronDown,
  Info,
  ShieldCheck,
  RefreshCw,
  Plus,
  Edit2,
  Trash2,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// DEMO DATA – Clearly labelled as sample / demonstration records only.
// These are NOT real hospital stock records. Do not use for clinical decisions.
// ─────────────────────────────────────────────────────────────────────────────

export interface HospitalMedicineRecord {
  id: string;
  name: string;
  category: string;
  batchNo: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number; // in INR
  expiryDate: string; // ISO date string YYYY-MM-DD
}

const DEMO_INVENTORY: HospitalMedicineRecord[] = [
  {
    id: 'demo-inv-001',
    name: 'Paracetamol 500 mg',
    category: 'Analgesic / Antipyretic',
    batchNo: 'PCM1026',
    stock: 250,
    reorderLevel: 50,
    unitPrice: 2.0,
    expiryDate: '2027-12-31',
  },
  {
    id: 'demo-inv-002',
    name: 'Amoxicillin 500 mg',
    category: 'Antibiotic',
    batchNo: 'AMX0826',
    stock: 120,
    reorderLevel: 30,
    unitPrice: 8.5,
    expiryDate: '2027-08-31',
  },
  {
    id: 'demo-inv-003',
    name: 'Cetirizine 10 mg',
    category: 'Antihistamine',
    batchNo: 'CTZ0626',
    stock: 180,
    reorderLevel: 40,
    unitPrice: 3.0,
    expiryDate: '2027-06-30',
  },
  {
    id: 'demo-inv-004',
    name: 'ORS Sachets',
    category: 'Rehydration',
    batchNo: 'ORS0926',
    stock: 300,
    reorderLevel: 60,
    unitPrice: 12.0,
    expiryDate: '2027-09-30',
  },
  {
    id: 'demo-inv-005',
    name: 'Omeprazole 20 mg',
    category: 'Gastrointestinal',
    batchNo: 'OMP0526',
    stock: 90,
    reorderLevel: 25,
    unitPrice: 5.0,
    expiryDate: '2027-05-31',
  },
  {
    id: 'demo-inv-006',
    name: 'Ibuprofen 400 mg',
    category: 'Analgesic / Anti-inflammatory',
    batchNo: 'IBU1126',
    stock: 75,
    reorderLevel: 25,
    unitPrice: 4.0,
    expiryDate: '2027-11-30',
  },
  {
    id: 'demo-inv-007',
    name: 'Azithromycin 500 mg',
    category: 'Antibiotic',
    batchNo: 'AZM0726',
    stock: 60,
    reorderLevel: 20,
    unitPrice: 15.0,
    expiryDate: '2027-07-31',
  },
  {
    id: 'demo-inv-008',
    name: 'Saline 0.9% 500 ml',
    category: 'IV Fluid',
    batchNo: 'NS1226',
    stock: 100,
    reorderLevel: 20,
    unitPrice: 35.0,
    expiryDate: '2027-12-31',
  },
  {
    id: 'demo-inv-009',
    name: 'Metformin 500 mg',
    category: 'Antidiabetic',
    batchNo: 'MET1026',
    stock: 200,
    reorderLevel: 50,
    unitPrice: 3.5,
    expiryDate: '2027-10-31',
  },
  {
    id: 'demo-inv-010',
    name: 'Pantoprazole 40 mg',
    category: 'Gastrointestinal',
    batchNo: 'PTP0826',
    stock: 140,
    reorderLevel: 35,
    unitPrice: 6.0,
    expiryDate: '2027-08-31',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const TODAY = new Date();

function getExpiryStatus(expiryDate: string): 'expired' | 'near_expiry' | 'ok' {
  const expiry = new Date(expiryDate);
  const diffDays = Math.ceil((expiry.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'expired';
  if (diffDays <= 90) return 'near_expiry'; // ≤ 90 days
  return 'ok';
}

function isLowStock(stock: number, reorderLevel: number): boolean {
  return stock <= reorderLevel;
}

function formatCurrency(value: number): string {
  return `₹${value.toFixed(2)}`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const ALL_CATEGORIES = ['All', ...Array.from(new Set(DEMO_INVENTORY.map((m) => m.category))).sort()];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

const StockBadge: React.FC<{ stock: number; reorderLevel: number }> = ({ stock, reorderLevel }) => {
  const low = isLowStock(stock, reorderLevel);
  if (stock === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <XCircle className="w-3 h-3" /> Out of Stock
      </span>
    );
  }
  if (low) {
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

const ExpiryBadge: React.FC<{ expiryDate: string }> = ({ expiryDate }) => {
  const status = getExpiryStatus(expiryDate);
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
        <Clock className="w-3 h-3" /> Near Expiry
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
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export const HospitalInventory: React.FC = () => {
  // State: records (initialised with demo data)
  const [records, setRecords] = useState<HospitalMedicineRecord[]>(DEMO_INVENTORY);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);

  // Modal state for add / edit
  const [editRecord, setEditRecord] = useState<HospitalMedicineRecord | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState<Partial<HospitalMedicineRecord>>({});

  // ── Derived / filtered list ──────────────────────────────────────────────
  const filtered = useMemo(() => {
    return records.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.batchNo.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      const matchesCat = selectedCategory === 'All' || r.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [records, searchQuery, selectedCategory]);

  // ── Summary stats ────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const totalTypes = records.length;
    const totalUnits = records.reduce((sum, r) => sum + r.stock, 0);
    const lowStock = records.filter((r) => isLowStock(r.stock, r.reorderLevel)).length;
    const expiredOrNear = records.filter((r) => getExpiryStatus(r.expiryDate) !== 'ok').length;
    return { totalTypes, totalUnits, lowStock, expiredOrNear };
  }, [records]);

  // ── CRUD handlers (frontend demo-only, no backend persistence) ───────────
  const openAdd = () => {
    setEditRecord(null);
    setEditForm({
      name: '',
      category: '',
      batchNo: '',
      stock: 0,
      reorderLevel: 0,
      unitPrice: 0,
      expiryDate: '',
    });
    setShowEditModal(true);
  };

  const openEdit = (rec: HospitalMedicineRecord) => {
    setEditRecord(rec);
    setEditForm({ ...rec });
    setShowEditModal(true);
  };

  const handleSave = () => {
    if (!editForm.name || !editForm.batchNo) return;
    if (editRecord) {
      setRecords((prev) =>
        prev.map((r) => (r.id === editRecord.id ? { ...r, ...editForm } as HospitalMedicineRecord : r))
      );
    } else {
      const newRec: HospitalMedicineRecord = {
        id: `demo-inv-${Date.now()}`,
        name: editForm.name!,
        category: editForm.category || 'General',
        batchNo: editForm.batchNo!,
        stock: Number(editForm.stock) || 0,
        reorderLevel: Number(editForm.reorderLevel) || 0,
        unitPrice: Number(editForm.unitPrice) || 0,
        expiryDate: editForm.expiryDate || '',
      };
      setRecords((prev) => [newRec, ...prev]);
    }
    setShowEditModal(false);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm('Remove this demo record from the inventory?')) return;
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleReset = () => {
    if (!window.confirm('Reset inventory to the original 10 demo records?')) return;
    setRecords(DEMO_INVENTORY);
    setSearchQuery('');
    setSelectedCategory('All');
  };

  // ── Row highlight class ──────────────────────────────────────────────────
  const rowClass = (rec: HospitalMedicineRecord) => {
    const expiry = getExpiryStatus(rec.expiryDate);
    if (expiry === 'expired') return 'bg-rose-500/5 border-l-2 border-rose-500';
    if (expiry === 'near_expiry') return 'bg-amber-500/5 border-l-2 border-amber-500';
    if (isLowStock(rec.stock, rec.reorderLevel)) return 'bg-amber-500/5 border-l-2 border-amber-400';
    return '';
  };

  return (
    <div className="space-y-6">

      {/* Demo Notice Banner */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
        <div>
          <strong className="font-extrabold text-sky-200 block mb-0.5">
            ⚠ Demonstration Data Only
          </strong>
          The 10 medicine records displayed below are pre-loaded <em>sample / demo records</em> for
          interface demonstration purposes. They are stored in frontend state only and are{' '}
          <strong>not connected to any database</strong>. Do not use this data for clinical or
          procurement decisions. Replace with real inventory records from your backend system.
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-2xl font-black text-sky-400">{stats.totalTypes}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Medicine Types</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-2xl font-black text-emerald-400">{stats.totalUnits.toLocaleString('en-IN')}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Units</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.lowStock > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.lowStock > 0 ? 'text-amber-400' : 'text-slate-300'}`}>{stats.lowStock}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Low Stock Items</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.expiredOrNear > 0 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.expiredOrNear > 0 ? 'text-rose-400' : 'text-slate-300'}`}>{stats.expiredOrNear}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Expiry Alerts</p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by medicine name or batch no…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
          />
        </div>

        {/* Category filter */}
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
            <div className="absolute right-0 mt-1 w-56 rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl z-30 py-1 overflow-hidden">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setSelectedCategory(cat); setShowCategoryMenu(false); }}
                  className={`w-full text-left px-4 py-2 text-xs font-semibold transition-colors ${selectedCategory === cat ? 'bg-sky-500/20 text-sky-300' : 'text-slate-300 hover:bg-slate-800'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors border border-slate-700"
            title="Reset to demo data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md shadow-sky-600/20 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-slate-500">
              <Package className="w-12 h-12 text-slate-700" />
              <p className="text-sm font-semibold">No medicines found</p>
              <p className="text-xs">Try a different search term or category filter.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[760px]">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[10px]">
                <tr>
                  <th className="p-4">Medicine</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Batch No.</th>
                  <th className="p-4 text-right">Stock</th>
                  <th className="p-4 text-right">Reorder At</th>
                  <th className="p-4 text-right">Unit Price</th>
                  <th className="p-4">Stock Status</th>
                  <th className="p-4">Expiry</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filtered.map((rec) => (
                  <tr key={rec.id} className={`hover:bg-slate-800/30 transition-colors ${rowClass(rec)}`}>
                    <td className="p-4 font-bold text-slate-100">{rec.name}</td>
                    <td className="p-4 text-slate-400">{rec.category}</td>
                    <td className="p-4 font-mono text-slate-300">{rec.batchNo}</td>
                    <td className="p-4 text-right font-bold text-slate-100">{rec.stock.toLocaleString('en-IN')}</td>
                    <td className="p-4 text-right text-slate-400">{rec.reorderLevel}</td>
                    <td className="p-4 text-right font-bold text-emerald-400">{formatCurrency(rec.unitPrice)}</td>
                    <td className="p-4"><StockBadge stock={rec.stock} reorderLevel={rec.reorderLevel} /></td>
                    <td className="p-4"><ExpiryBadge expiryDate={rec.expiryDate} /></td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(rec)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-sky-600/20 text-slate-400 hover:text-sky-400 transition-colors"
                          title="Edit record"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rec.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete record"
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

        {/* Table footer */}
        <div className="p-3 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between gap-2">
          <span>Showing {filtered.length} of {records.length} records</span>
          <div className="flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
            <span>Demo data — not connected to production database</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-500/30 border-l-2 border-amber-400" />
          Low Stock (≤ Reorder Level)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-500/20 border-l-2 border-amber-500" />
          Near Expiry (≤ 90 days)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-rose-500/20 border-l-2 border-rose-500" />
          Expired
        </div>
      </div>

      {/* ── Add / Edit Modal ── */}
      {showEditModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setShowEditModal(false); }}
        >
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">
                {editRecord ? 'Edit Demo Record' : 'Add Demo Record'}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            {/* Demo notice inside modal */}
            <p className="text-[11px] text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              Changes are saved to in-memory demo state only — they are not persisted to any database.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Medicine Name', key: 'name', type: 'text', required: true },
                { label: 'Category', key: 'category', type: 'text', required: false },
                { label: 'Batch No.', key: 'batchNo', type: 'text', required: true },
                { label: 'Stock (units)', key: 'stock', type: 'number', required: false },
                { label: 'Reorder Level', key: 'reorderLevel', type: 'number', required: false },
                { label: 'Unit Price (₹)', key: 'unitPrice', type: 'number', required: false },
                { label: 'Expiry Date', key: 'expiryDate', type: 'date', required: false },
              ].map(({ label, key, type, required }) => (
                <div key={key} className={key === 'name' ? 'sm:col-span-2' : ''}>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    {label}{required && <span className="text-rose-400 ml-0.5">*</span>}
                  </label>
                  <input
                    type={type}
                    value={String((editForm as any)[key] ?? '')}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, [key]: type === 'number' ? Number(e.target.value) : e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-sky-500 transition-all"
                    min={type === 'number' ? '0' : undefined}
                    step={key === 'unitPrice' ? '0.01' : undefined}
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!editForm.name || !editForm.batchNo}
                className="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-colors"
              >
                {editRecord ? 'Save Changes' : 'Add Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
