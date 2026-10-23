import React, { useState } from 'react';
import {
  X,
  Pill,
  CreditCard,
  Building2,
  Phone,
  User,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Loader2,
  Truck,
  ArrowRight,
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Medicine } from '../../types';

interface OrderMedicineModalProps {
  medicine: Medicine;
  onClose: () => void;
  onOrderSuccess?: (order: any) => void;
}

export const OrderMedicineModal: React.FC<OrderMedicineModalProps> = ({
  medicine,
  onClose,
  onOrderSuccess,
}) => {
  const { placeMedicineOrder, payForMedicineOrder, userLocation, setActiveTab } = useEmergency();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [quantity, setQuantity] = useState<number>(1);
  const [patientName, setPatientName] = useState<string>(user?.name || 'Rahul Sharma');
  const [patientPhone, setPatientPhone] = useState<string>(user?.phone || '+91 98765 43210');
  const [orderType, setOrderType] = useState<'RESERVATION_PICKUP' | 'HOME_DELIVERY'>('RESERVATION_PICKUP');
  const [deliveryAddress, setDeliveryAddress] = useState<string>(
    userLocation.name || 'Station Road, Central Zone'
  );
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE_RAZORPAY' | 'PAY_ON_PICKUP'>(
    'ONLINE_RAZORPAY'
  );
  const [prescriptionAcknowledged, setPrescriptionAcknowledged] = useState<boolean>(
    !medicine.requiresPrescription
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  const maxQty = Math.max(1, medicine.stockQuantity);
  const totalPrice = medicine.price * quantity;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !patientPhone.trim()) {
      showToast('Please enter patient name and contact number.', 'error');
      return;
    }

    if (medicine.requiresPrescription && !prescriptionAcknowledged) {
      showToast('Please confirm prescription requirement compliance.', 'warning');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await placeMedicineOrder({
        pharmacyId: medicine.pharmacyId,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        deliveryAddress:
          orderType === 'HOME_DELIVERY'
            ? deliveryAddress.trim()
            : `${medicine.pharmacyName} (In-Store Pickup)`,
        orderType,
        paymentMethod,
        items: [
          {
            medicineId: (medicine as any).medicineId || medicine.id,
            medicineName: medicine.name,
            quantity,
            price: medicine.price,
          },
        ],
        prescriptionUploaded: prescriptionAcknowledged,
      });

      if (!res.success || !res.order) {
        throw new Error(res.message || 'Failed to place order');
      }

      setConfirmedOrder(res.order);

      // If Razorpay online payment was chosen, trigger checkout
      if (paymentMethod === 'ONLINE_RAZORPAY' && res.paymentConfig) {
        if (res.paymentConfig.configured) {
          showToast('Opening Razorpay Checkout...', 'info');
          await payForMedicineOrder(res.order);
        } else {
          showToast(
            'Razorpay gateway is not configured with live credentials. Order is safely confirmed as Pay-on-Pickup.',
            'warning'
          );
        }
      } else {
        showToast('Medicine order & reservation registered successfully!', 'success');
      }

      if (onOrderSuccess) onOrderSuccess(res.order);
    } catch (err: any) {
      showToast(err.message || 'Failed to place medicine order.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950/40 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
                Confirmed Inventory Order
              </span>
              <h2 className="text-xl font-black text-white mt-0.5">{medicine.name}</h2>
              <p className="text-xs text-slate-400">
                {medicine.genericName} • {medicine.dosage}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          {!confirmedOrder ? (
            <form id="medicine-order-form" onSubmit={handleOrderSubmit} className="space-y-4">
              {/* Pharmacy Info Card */}
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                    {medicine.pharmacyName}
                  </span>
                  <span className="text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                    {medicine.pharmacyDistanceKm} km away
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    {medicine.pharmacyLocality}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400">
                    <Clock className="w-3 h-3" /> Updated {medicine.updatedMinutesAgo}m ago
                  </span>
                </div>
              </div>

              {/* Quantity Selector & Price Summary */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/60 items-center">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Quantity (Units):</label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-extrabold text-sm text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= maxQty}
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                    <span className="text-[10px] text-slate-500 ml-1">
                      (Max: {medicine.stockQuantity})
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] font-semibold uppercase">
                    Total Payable
                  </span>
                  <span className="text-lg font-black text-emerald-400">₹{totalPrice}</span>
                  <span className="text-[10px] text-slate-500 block">₹{medicine.price} / unit</span>
                </div>
              </div>

              {/* Prescription Warning */}
              {medicine.requiresPrescription && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-2 text-amber-300">
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">Doctor Prescription Required (Schedule H/X)</strong>
                      <p className="text-[11px] text-amber-200/90 leading-relaxed mt-0.5">
                        In accordance with Indian Drugs & Cosmetics Act, this medicine requires a valid
                        prescription verified by the pharmacist upon collection or delivery.
                      </p>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 pt-1 border-t border-amber-500/20 text-[11px] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prescriptionAcknowledged}
                      onChange={(e) => setPrescriptionAcknowledged(e.target.checked)}
                      className="rounded border-amber-400 text-rose-600 focus:ring-0"
                    />
                    <span>I confirm I possess a valid medical prescription for this medicine.</span>
                  </label>
                </div>
              )}

              {/* Order Mode (Pickup vs Delivery) */}
              <div>
                <label className="block text-slate-300 font-semibold uppercase tracking-wider mb-1.5">
                  Fulfillment Option:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOrderType('RESERVATION_PICKUP')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      orderType === 'RESERVATION_PICKUP'
                        ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <Building2 className="w-3.5 h-3.5 text-emerald-400" /> In-Store Pickup
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Reserved at pharmacy counter</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderType('HOME_DELIVERY')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      orderType === 'HOME_DELIVERY'
                        ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <Truck className="w-3.5 h-3.5 text-sky-400" /> Priority Delivery
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Dispatched to your address</div>
                  </button>
                </div>
              </div>

              {/* Patient Details */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Patient Name:</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="Patient Full Name"
                        className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Phone Number:</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="tel"
                        required
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        placeholder="+91 Mobile Number"
                        className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {orderType === 'HOME_DELIVERY' && (
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">
                      Delivery Address / Ward:
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street, Landmark, Ward Number"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-slate-300 font-semibold uppercase tracking-wider mb-1.5">
                  Payment Mode:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ONLINE_RAZORPAY')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      paymentMethod === 'ONLINE_RAZORPAY'
                        ? 'bg-rose-500/15 border-rose-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <CreditCard className="w-3.5 h-3.5 text-rose-400" /> Online Razorpay
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">UPI, GPay, Cards, NetBanking</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('PAY_ON_PICKUP')}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      paymentMethod === 'PAY_ON_PICKUP'
                        ? 'bg-rose-500/15 border-rose-500 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Pay at Counter
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Cash / Card during pickup</div>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* Order Success View */
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                  Order Successfully Registered
                </span>
                <h3 className="text-2xl font-black text-white mt-1">{confirmedOrder.orderId}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Medicine reserved at <strong>{medicine.pharmacyName}</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-left text-xs space-y-2">
                <div className="flex justify-between text-slate-400">
                  <span>Order Total:</span>
                  <strong className="text-emerald-400 font-bold">₹{confirmedOrder.totalAmount}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Order Status:</span>
                  <strong className="text-white font-semibold">{confirmedOrder.orderStatus}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Payment Status:</span>
                  <strong className="text-sky-400 font-semibold">{confirmedOrder.paymentStatus}</strong>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Pharmacy Helpline:</span>
                  <strong className="text-slate-200 font-mono">{medicine.pharmacyPhone}</strong>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => {
                    onClose();
                    setActiveTab('ORDER_HISTORY');
                  }}
                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-600/20"
                >
                  <span>Track in My Orders</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {!confirmedOrder && (
          <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="medicine-order-form"
              disabled={isSubmitting}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/25 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Reservation...</span>
                </>
              ) : paymentMethod === 'ONLINE_RAZORPAY' ? (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Pay ₹{totalPrice} via Razorpay</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Reserve Stock (₹{totalPrice})</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
