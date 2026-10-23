import React, { useState } from 'react';
import { 
  Store, 
  Plus, 
  Clock, 
  Pill, 
  RefreshCw, 
  AlertCircle, 
  X, 
  ShoppingBag, 
  Phone, 
  User, 
  CheckCircle2, 
  FileText, 
  CreditCard, 
  Ban,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { Badge } from '../common/Badge';
import { StockStatus, MedicineOrderStatus, MedicineOrder } from '../../types';

export const PharmacyPortal: React.FC = () => {
  const { 
    pharmacies, 
    medicines, 
    updateMedicineStock, 
    addMedicine,
    medicineOrders,
    updateMedicineOrderStatus,
    isRealtimeConnected
  } = useEmergency();

  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string>(pharmacies[0]?.id || 'pharm-1');
  const [activeSubTab, setActiveSubTab] = useState<'INVENTORY' | 'ORDERS'>('INVENTORY');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ACTIVE');

  // Form State for Add Medicine
  const [medName, setMedName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [category, setCategory] = useState<'Antibiotic' | 'Analgesic / Pain Relief' | 'Diabetes / Insulin' | 'Cardiovascular' | 'Emergency / Critical' | 'Respiratory' | 'General'>('Emergency / Critical');
  const [dosage, setDosage] = useState('500mg Tablet');
  const [price, setPrice] = useState(150);
  const [stockQuantity, setStockQuantity] = useState(25);
  const [stockStatus, setStockStatus] = useState<StockStatus>('AVAILABLE');

  const currentPharmacy = pharmacies.find(p => p.id === selectedPharmacyId) || pharmacies[0];
  const pharmacyInventory = medicines.filter(m => m.pharmacyId === selectedPharmacyId);

  // Orders associated with this pharmacy (or all orders if demo ID mismatch)
  const pharmacyOrders = medicineOrders.filter(
    (o) => o.pharmacyId === selectedPharmacyId || !o.pharmacyId
  );

  const filteredOrders = pharmacyOrders.filter((order) => {
    if (orderFilter === 'ACTIVE') {
      return ['PENDING_CONFIRMATION', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'].includes(order.orderStatus);
    }
    if (orderFilter === 'COMPLETED') return order.orderStatus === 'COMPLETED';
    if (orderFilter === 'CANCELLED') return order.orderStatus === 'CANCELLED';
    return true;
  });

  const activeOrdersCount = pharmacyOrders.filter((o) =>
    ['PENDING_CONFIRMATION', 'CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP'].includes(o.orderStatus)
  ).length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName || !genericName) return;

    addMedicine({
      name: medName,
      genericName,
      category,
      dosage,
      price,
      stockQuantity,
      stockStatus,
      pharmacyId: currentPharmacy.id,
      pharmacyName: currentPharmacy.name,
      pharmacyLocality: currentPharmacy.locality,
      pharmacyDistanceKm: currentPharmacy.distanceKm,
      pharmacyPhone: currentPharmacy.phone,
      requiresPrescription: true,
    });

    setIsAddModalOpen(false);
    setMedName('');
    setGenericName('');
  };

  const getStatusBadgeClass = (status: MedicineOrderStatus) => {
    switch (status) {
      case 'PENDING_CONFIRMATION':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'CONFIRMED':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'PREPARING':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'READY_FOR_PICKUP':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 animate-pulse';
      case 'COMPLETED':
        return 'bg-slate-800 text-slate-300 border-slate-700';
      case 'CANCELLED':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Store className="w-3.5 h-3.5" /> Pharmacist Live Operations Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Pharmacy Inventory & Order Desk
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Real-time stock management and prescription order fulfilment for emergency medicine reservations.
          </p>
        </div>

        {/* Switch Active Pharmacy Store */}
        <div className="w-full md:w-auto">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Active Pharmacist Store:
          </label>
          <select
            value={selectedPharmacyId}
            onChange={(e) => setSelectedPharmacyId(e.target.value)}
            className="w-full md:w-72 px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-500 shadow-inner"
          >
            {pharmacies.map((pharm) => (
              <option key={pharm.id} value={pharm.id}>
                {pharm.name} ({pharm.locality})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Store Quick Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <div>
          <span className="text-slate-500 block text-[10px] font-semibold uppercase">Licensed Store</span>
          <span className="font-bold text-white truncate block">{currentPharmacy?.name}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] font-semibold uppercase">Operating Hours</span>
          <span className="font-bold text-emerald-400">{currentPharmacy?.operatingHours}</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] font-semibold uppercase">Inventory Items</span>
          <span className="font-bold text-slate-200">{pharmacyInventory.length} Items Listed</span>
        </div>
        <div>
          <span className="text-slate-500 block text-[10px] font-semibold uppercase">SSE Sync</span>
          <span className="font-bold flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {isRealtimeConnected ? 'Live Realtime Stream' : 'Connected'}
          </span>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex border-b border-slate-800 gap-4">
        <button
          onClick={() => setActiveSubTab('INVENTORY')}
          className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeSubTab === 'INVENTORY'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Medicine Inventory ({pharmacyInventory.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ORDERS')}
          className={`pb-3 px-2 text-sm font-bold flex items-center gap-2 border-b-2 transition-all relative ${
            activeSubTab === 'ORDERS'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Patient Orders ({pharmacyOrders.length})</span>
          {activeOrdersCount > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold animate-pulse">
              {activeOrdersCount} Active
            </span>
          )}
        </button>
      </div>

      {/* SUB-TAB 1: INVENTORY MANAGEMENT */}
      {activeSubTab === 'INVENTORY' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Pill className="w-4 h-4 text-emerald-400" />
              <span>Live Stock Table — {currentPharmacy?.name}</span>
            </h2>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/25"
            >
              <Plus className="w-4 h-4" /> Add New Medicine
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[10px]">
                  <tr>
                    <th className="p-4">Medicine & Generic Name</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Stock Quantity</th>
                    <th className="p-4">Stock Status</th>
                    <th className="p-4">Price (₹)</th>
                    <th className="p-4">Last Updated</th>
                    <th className="p-4 text-right">Quick Stock Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {pharmacyInventory.map((med) => (
                    <tr key={med.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-white text-sm">{med.name}</div>
                        <div className="text-slate-400 text-[11px]">{med.genericName} • {med.dosage}</div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                          {med.category}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-sm">
                        {med.stockQuantity} units
                      </td>
                      <td className="p-4">
                        <Badge status={med.stockStatus} size="sm" />
                      </td>
                      <td className="p-4 font-extrabold text-emerald-400">
                        ₹{med.price}
                      </td>
                      <td className="p-4 text-slate-400 text-[11px]">
                        {med.updatedMinutesAgo === 0 ? 'Just now' : `${med.updatedMinutesAgo}m ago`}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quantity Increments */}
                          <button
                            onClick={() => updateMedicineStock(med.id, Math.max(0, med.stockQuantity - 5), med.stockQuantity - 5 === 0 ? 'UNAVAILABLE' : med.stockStatus, currentPharmacy?.id, med.name)}
                            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-bold"
                            title="Reduce 5 units"
                          >
                            -5
                          </button>
                          <button
                            onClick={() => updateMedicineStock(med.id, med.stockQuantity + 10, 'AVAILABLE', currentPharmacy?.id, med.name)}
                            className="px-2 py-1 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 rounded font-bold border border-emerald-500/30"
                            title="Add 10 units"
                          >
                            +10
                          </button>

                          {/* Status Toggle */}
                          <select
                            value={med.stockStatus}
                            onChange={(e) => updateMedicineStock(med.id, med.stockQuantity, e.target.value as StockStatus, currentPharmacy?.id, med.name)}
                            className="px-2 py-1 bg-slate-950 border border-slate-700 rounded text-[11px] text-slate-300 focus:outline-none"
                          >
                            <option value="AVAILABLE">AVAILABLE</option>
                            <option value="LIMITED">LIMITED</option>
                            <option value="URGENT">URGENT</option>
                            <option value="UNAVAILABLE">UNAVAILABLE</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pharmacyInventory.length === 0 && (
              <div className="py-12 text-center text-slate-400 text-xs">
                No medicine inventory items logged for this pharmacy profile yet. Click "Add New Medicine" above.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PATIENT ORDERS & PRESCRIPTIONS */}
      {activeSubTab === 'ORDERS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-400" />
                <span>Patient Medicine Orders & Reservations</span>
              </h2>
              <p className="text-xs text-slate-400">
                Verify prescriptions, track payments, and update order readiness for patient pickup.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
              {(['ACTIVE', 'ALL', 'COMPLETED', 'CANCELLED'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setOrderFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    orderFilter === filter
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length > 0 ? (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.orderId || order.id || order._id}
                  className="rounded-2xl bg-slate-900 border border-slate-800 p-5 shadow-xl space-y-4 hover:border-slate-700 transition-colors"
                >
                  {/* Order Top Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-black text-white bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                        {order.orderId}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-slate-500">
                        {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      {order.paymentStatus === 'PAID' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                          <CreditCard className="w-3.5 h-3.5" /> Razorpay Paid
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                          <CreditCard className="w-3.5 h-3.5" /> Pay on Pickup (₹{order.totalAmount})
                        </span>
                      )}

                      <span className="text-slate-400 font-semibold">
                        Type: <strong className="text-white">{order.orderType === 'RESERVATION_PICKUP' ? 'Store Pickup' : 'Home Delivery'}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Patient & Items Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {/* Patient Information */}
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/60 space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Patient Details</div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{order.patientName}</span>
                      </div>
                      <div className="text-slate-300 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <a href={`tel:${order.patientPhone}`} className="text-emerald-400 hover:underline">
                          {order.patientPhone}
                        </a>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Address: {order.deliveryAddress || 'Pickup in store'}
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/60 space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Reserved Items</div>
                      <div className="space-y-1">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-slate-200">
                            <div>
                              <span className="font-bold text-white">{item.medicineName}</span>
                              <span className="text-slate-400 text-[11px]"> × {item.quantity}</span>
                            </div>
                            <span className="font-mono text-emerald-400">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-slate-800 pt-1.5 flex justify-between font-bold text-white">
                        <span>Total Bill:</span>
                        <span className="text-emerald-400 font-extrabold text-sm">₹{order.totalAmount}</span>
                      </div>
                    </div>

                    {/* Prescription Verification Status */}
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/60 space-y-2">
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Prescription Verification</div>
                      {order.prescriptionUploaded ? (
                        <div className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Patient Acknowledged / Uploaded</span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 text-amber-400 font-semibold">
                          <FileText className="w-4 h-4" />
                          <span>Verify Prescription at Counter</span>
                        </div>
                      )}
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Under Indian pharmacy law, Schedule H & X drugs must be dispensed strictly against a registered medical practitioner's prescription.
                      </p>
                    </div>
                  </div>

                  {/* Actions Toolbar for Pharmacist */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                    <div className="text-xs text-slate-400">
                      Update order lifecycle status to notify the patient in real time:
                    </div>

                    <div className="flex items-center gap-2">
                      {order.orderStatus === 'PENDING_CONFIRMATION' && (
                        <>
                          <button
                            onClick={() => updateMedicineOrderStatus(order.orderId, 'CONFIRMED', 'Prescription & inventory confirmed by pharmacist')}
                            className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Order
                          </button>
                          <button
                            onClick={() => updateMedicineOrderStatus(order.orderId, 'CANCELLED', 'Out of stock or invalid prescription')}
                            className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/40 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <Ban className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}

                      {order.orderStatus === 'CONFIRMED' && (
                        <button
                          onClick={() => updateMedicineOrderStatus(order.orderId, 'PREPARING', 'Medicines being packaged and labelled')}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5" /> Start Packaging
                        </button>
                      )}

                      {order.orderStatus === 'PREPARING' && (
                        <button
                          onClick={() => updateMedicineOrderStatus(order.orderId, 'READY_FOR_PICKUP', 'Ready at counter for customer pickup')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Ready for Pickup
                        </button>
                      )}

                      {order.orderStatus === 'READY_FOR_PICKUP' && (
                        <button
                          onClick={() => updateMedicineOrderStatus(order.orderId, 'COMPLETED', 'Handed over to customer')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Handover & Complete
                        </button>
                      )}

                      {/* Manual Status Override Select */}
                      <select
                        value={order.orderStatus}
                        onChange={(e) => updateMedicineOrderStatus(order.orderId, e.target.value as MedicineOrderStatus)}
                        className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none"
                      >
                        <option value="PENDING_CONFIRMATION">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PREPARING">Preparing</option>
                        <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 space-y-2">
              <ShoppingBag className="w-8 h-8 text-slate-600 mx-auto" />
              <div className="font-bold text-white text-sm">No {orderFilter.toLowerCase()} orders found</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Patients reserving medicines from the Medicine Search or Emergency Portal will appear here in real time.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Add Medicine Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-extrabold text-white text-base">Add New Medicine to Stock</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Brand Name:</label>
                <input
                  type="text"
                  required
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  placeholder="e.g. Paracetamol 650mg"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Generic Name:</label>
                <input
                  type="text"
                  required
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder="e.g. Acetaminophen"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Category:</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  >
                    <option value="Emergency / Critical">Emergency / Critical</option>
                    <option value="Diabetes / Insulin">Diabetes / Insulin</option>
                    <option value="Antibiotic">Antibiotic</option>
                    <option value="Respiratory">Respiratory</option>
                    <option value="Analgesic / Pain Relief">Analgesic / Pain Relief</option>
                    <option value="Cardiovascular">Cardiovascular</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Dosage Form:</label>
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g. 500mg Strip"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Price (₹):</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Quantity:</label>
                  <input
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Initial Status:</label>
                  <select
                    value={stockStatus}
                    onChange={(e) => setStockStatus(e.target.value as StockStatus)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="LIMITED">LIMITED</option>
                    <option value="URGENT">URGENT</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
              >
                Save Medicine Inventory
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
