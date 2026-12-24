import React, { useState, useEffect, useMemo } from 'react';
import {
  Store, Package, Search, Filter, AlertTriangle, CheckCircle2, Clock,
  XCircle, TrendingDown, RefreshCw, Plus, Edit2, Trash2, DollarSign,
  Phone, MapPin, Loader2, ShoppingBag, CheckCheck, Truck, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { pharmacyApi } from '../../services/api/pharmacyApi';
import { orderApi } from '../../services/api/orderApi';
import { useToast } from '../../context/ToastContext';
import { useEmergency } from '../../context/EmergencyContext';

interface PharmacyInventoryItem {
  id: string;
  name: string;
  genericName?: string;
  category: string;
  dosage?: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  requiresPrescription?: boolean;
  stockStatus: 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE';
  lastUpdated?: string;
}

export const PharmacyDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { medicineOrders } = useEmergency();

  const [activeTab, setActiveTab] = useState<'INVENTORY' | 'ORDERS'>('INVENTORY');
  const [pharmacyInfo, setPharmacyInfo] = useState<any>(null);
  const [records, setRecords] = useState<PharmacyInventoryItem[]>([]);
  const [incomingOrders, setIncomingOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Add / Edit Modal state
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    genericName: '',
    category: 'Emergency Care',
    dosage: 'Strip of 10 Tablets',
    price: 150,
    quantity: 50,
    requiresPrescription: false,
  });
  const [saving, setSaving] = useState(false);

  // Delete confirmation modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<PharmacyInventoryItem | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pharmRes, ordersRes] = await Promise.allSettled([
        pharmacyApi.getMyPharmacy(),
        pharmacyApi.getMyOrders(),
      ]);

      if (pharmRes.status === 'fulfilled' && pharmRes.value.success) {
        setPharmacyInfo(pharmRes.value.pharmacy);
        setRecords(
          pharmRes.value.inventory.map((inv: any) => ({
            id: inv.id || inv._id,
            name: inv.medicineName,
            genericName: inv.genericName,
            category: inv.category,
            dosage: inv.dosage,
            stock: inv.quantity,
            reorderLevel: 5,
            unitPrice: inv.price,
            requiresPrescription: inv.requiresPrescription,
            stockStatus: inv.stockStatus,
            lastUpdated: inv.lastUpdated,
          }))
        );
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value.success) {
        setIncomingOrders(ordersRes.value.orders);
      }
    } catch (err: any) {
      showToast('Failed to load pharmacy telemetry: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  // Sync incomingOrders if global emergency context updates
  useEffect(() => {
    if (medicineOrders && medicineOrders.length > 0 && pharmacyInfo) {
      const filtered = medicineOrders.filter(
        (o: any) => o.pharmacyId === pharmacyInfo.id || o.pharmacyName === pharmacyInfo.name
      );
      if (filtered.length > 0) {
        setIncomingOrders(filtered);
      }
    }
  }, [medicineOrders, pharmacyInfo]);

  const allCategories = useMemo(
    () => ['All', ...Array.from(new Set(records.map((r) => r.category))).sort()],
    [records]
  );

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        (r.genericName || '').toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      const matchCat = selectedCategory === 'All' || r.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [records, searchQuery, selectedCategory]);

  const stats = useMemo(() => {
    const total = records.length;
    const totalUnits = records.reduce((s, r) => s + r.stock, 0);
    const lowStock = records.filter((r) => r.stock <= 5).length;
    const pendingOrders = incomingOrders.filter((o) => o.orderStatus === 'PENDING_CONFIRMATION').length;
    return { total, totalUnits, lowStock, pendingOrders };
  }, [records, incomingOrders]);

  const openAddModal = () => {
    setIsEditing(false);
    setSelectedItemId(null);
    setFormData({
      name: '',
      genericName: '',
      category: 'Emergency Care',
      dosage: 'Strip of 10 Tablets',
      price: 150,
      quantity: 50,
      requiresPrescription: false,
    });
    setShowModal(true);
  };

  const openEditModal = (item: PharmacyInventoryItem) => {
    setIsEditing(true);
    setSelectedItemId(item.id);
    setFormData({
      name: item.name,
      genericName: item.genericName || item.name,
      category: item.category,
      dosage: item.dosage || 'Standard Dosage',
      price: item.unitPrice,
      quantity: item.stock,
      requiresPrescription: Boolean(item.requiresPrescription),
    });
    setShowModal(true);
  };

  const handleSaveMedicine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      showToast('Medicine name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      if (isEditing && selectedItemId) {
        const res = await pharmacyApi.updateMedicine(selectedItemId, {
          name: formData.name,
          genericName: formData.genericName,
          category: formData.category,
          dosage: formData.dosage,
          price: Number(formData.price),
          quantity: Number(formData.quantity),
          requiresPrescription: formData.requiresPrescription,
        });
        if (res.success) {
          showToast(`Updated ${formData.name} stock & price!`, 'success');
          await fetchData();
          setShowModal(false);
        }
      } else {
        const res = await pharmacyApi.addMedicine({
          name: formData.name,
          genericName: formData.genericName,
          category: formData.category,
          dosage: formData.dosage,
          price: Number(formData.price),
          quantity: Number(formData.quantity),
          requiresPrescription: formData.requiresPrescription,
        });
        if (res.success) {
          showToast(`Added ${formData.name} to pharmacy inventory!`, 'success');
          await fetchData();
          setShowModal(false);
        }
      }
    } catch (err: any) {
      showToast('Failed to save medicine: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      const res = await pharmacyApi.deleteMedicine(itemToDelete.id);
      if (res.success) {
        showToast(res.message, 'success');
        setRecords((prev) => prev.filter((r) => r.id !== itemToDelete.id));
      }
    } catch (err: any) {
      showToast('Delete failed: ' + err.message, 'error');
    } finally {
      setDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string, note?: string) => {
    try {
      const res = await orderApi.updateOrderStatus(orderId, status, note);
      if (res.success) {
        showToast(`Order status updated to ${status.replace(/_/g, ' ')}`, 'success');
        setIncomingOrders((prev) =>
          prev.map((o) => (o._id === orderId || o.orderId === orderId ? { ...o, orderStatus: status } : o))
        );
      }
    } catch (err: any) {
      showToast('Order update failed: ' + err.message, 'error');
    }
  };

  if (loading && records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <p className="text-xs font-semibold">Connecting to pharmacy database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Store className="w-3.5 h-3.5" /> Licensed Pharmacy Management
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {pharmacyInfo?.name || user?.organizationName || user?.name || 'Registered Pharmacy'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            {pharmacyInfo?.address || user?.locality || 'Central Metro Area'} • Operating: {pharmacyInfo?.operatingHours || '24/7 Service'}
          </p>
          {pharmacyInfo?.phone && (
            <p className="text-slate-400 text-xs mt-1 flex items-center gap-1">
              <Phone className="w-3 h-3" /> {pharmacyInfo.phone}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={fetchData}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Medicine
            </button>
          </div>
          <span className="text-[11px] font-bold text-emerald-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Live Patient Search Synchronized
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('INVENTORY')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'INVENTORY'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Package className="w-4 h-4" /> Live Medicine Stock ({records.length})
        </button>
        <button
          onClick={() => setActiveTab('ORDERS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all relative ${
            activeTab === 'ORDERS'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Incoming Patient Orders ({incomingOrders.length})
          {stats.pendingOrders > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          )}
        </button>
      </div>

      {/* ── 1. INVENTORY TAB ────────────────────────────────────────────── */}
      {activeTab === 'INVENTORY' && (
        <div className="space-y-4">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Medicines</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stats.total}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Units Available</span>
              <div className="text-2xl font-black text-emerald-500 mt-1">{stats.totalUnits}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Critical Stock (≤5)</span>
              <div className="text-2xl font-black text-amber-500 mt-1">{stats.lowStock}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Pending Orders</span>
              <div className="text-2xl font-black text-rose-500 mt-1">{stats.pendingOrders}</div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search medicine by brand name, generic name, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                {allCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800 text-[10px]">
                  <tr>
                    <th className="p-3.5">Medicine Name</th>
                    <th className="p-3.5">Category &amp; Dosage</th>
                    <th className="p-3.5">Price (₹)</th>
                    <th className="p-3.5">Stock Units</th>
                    <th className="p-3.5">Prescription</th>
                    <th className="p-3.5">Stock Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        No medicines match your search. Click "Add Medicine" to create a new stock item.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                          {item.genericName && (
                            <div className="text-[11px] text-slate-400 italic">{item.genericName}</div>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span className="font-semibold">{item.category}</span>
                          <div className="text-[11px] text-slate-400">{item.dosage || 'Standard'}</div>
                        </td>
                        <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                          ₹{item.unitPrice.toFixed(2)}
                        </td>
                        <td className="p-3.5 font-black text-sm">
                          {item.stock}
                        </td>
                        <td className="p-3.5">
                          {item.requiresPrescription ? (
                            <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                              Required (Rx)
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">OTC</span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                              item.stock === 0 || item.stockStatus === 'UNAVAILABLE'
                                ? 'bg-rose-500/10 text-rose-500'
                                : item.stock <= 5 || item.stockStatus === 'LIMITED'
                                ? 'bg-amber-500/10 text-amber-500 animate-pulse'
                                : 'bg-emerald-500/10 text-emerald-500'
                            }`}
                          >
                            {item.stock === 0 ? 'Out of Stock' : item.stock <= 5 ? 'Low Stock' : 'In Stock'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openEditModal(item)}
                              className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-emerald-500 transition-colors"
                              title="Edit price & quantity"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setItemToDelete(item);
                                setDeleteModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                              title="Delete medicine"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. INCOMING ORDERS TAB ──────────────────────────────────────── */}
      {activeTab === 'ORDERS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
              Patient Reservations &amp; Orders ({incomingOrders.length})
            </h2>
            <span className="text-xs text-slate-400">Real-time Patient Sync Active</span>
          </div>

          {incomingOrders.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="font-bold text-sm">No incoming orders yet</p>
              <p className="text-xs mt-1">When a patient reserves medicine from your inventory, it appears here instantly.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {incomingOrders.map((order) => (
                <div
                  key={order._id || order.id || order.orderId}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-slate-900 dark:text-white">
                          {order.orderId || order.orderNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            order.orderStatus === 'CONFIRMED'
                              ? 'bg-sky-500/15 text-sky-500'
                              : order.orderStatus === 'PREPARING'
                              ? 'bg-amber-500/15 text-amber-500'
                              : order.orderStatus === 'READY_FOR_PICKUP'
                              ? 'bg-emerald-500/15 text-emerald-500 font-extrabold'
                              : order.orderStatus === 'COMPLETED'
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              : order.orderStatus === 'CANCELLED'
                              ? 'bg-rose-500/15 text-rose-500'
                              : 'bg-rose-500/10 text-rose-500 animate-pulse'
                          }`}
                        >
                          {order.orderStatus?.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Patient: <strong className="text-slate-800 dark:text-slate-200">{order.patientName}</strong> • Phone: {order.patientPhone}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-black text-emerald-500">₹{order.totalAmount}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold">
                        {order.paymentMethod?.replace(/_/g, ' ')} ({order.paymentStatus})
                      </div>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Reserved Items:
                    </span>
                    {order.items?.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                        <span>
                          {item.medicineName} <span className="text-slate-400">({item.dosage || 'Standard'})</span> × <strong>{item.quantity}</strong>
                        </span>
                        <span className="font-bold">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Status Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {order.orderStatus === 'PENDING_CONFIRMATION' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id || order.id, 'CONFIRMED')}
                        className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Accept &amp; Confirm
                      </button>
                    )}
                    {(order.orderStatus === 'CONFIRMED' || order.orderStatus === 'PENDING_CONFIRMATION') && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id || order.id, 'PREPARING')}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <Clock className="w-3.5 h-3.5" /> Mark Preparing
                      </button>
                    )}
                    {order.orderStatus === 'PREPARING' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id || order.id, 'READY_FOR_PICKUP')}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Ready for Pickup
                      </button>
                    )}
                    {order.orderStatus === 'READY_FOR_PICKUP' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id || order.id, 'COMPLETED')}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed / Handed Over
                      </button>
                    )}
                    {order.orderStatus !== 'CANCELLED' && order.orderStatus !== 'COMPLETED' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order._id || order.id, 'CANCELLED', 'Cancelled by pharmacy')}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-bold text-xs border border-rose-500/20"
                      >
                        Reject / Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── ADD / EDIT MODAL ────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              {isEditing ? 'Edit Medicine Stock & Price' : 'Add New Medicine to Stock'}
            </h2>

            <form onSubmit={handleSaveMedicine} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paracetamol 500mg"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Generic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Acetaminophen"
                  value={formData.genericName}
                  onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Dosage Format</label>
                  <input
                    type="text"
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-bold text-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Quantity in Stock *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="prescription-req"
                  checked={formData.requiresPrescription}
                  onChange={(e) => setFormData({ ...formData, requiresPrescription: e.target.checked })}
                  className="rounded text-emerald-500"
                />
                <label htmlFor="prescription-req" className="font-semibold text-slate-700 dark:text-slate-300">
                  Requires Doctor's Prescription (Rx)
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {isEditing ? 'Save Changes' : 'Add to Live Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION MODAL ─────────────────────────────────────── */}
      {deleteModalOpen && itemToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              Remove {itemToDelete.name}?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This will remove the item from active patient search results. Historical orders that included this medicine will be preserved.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={() => {
                  setDeleteModalOpen(false);
                  setItemToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
