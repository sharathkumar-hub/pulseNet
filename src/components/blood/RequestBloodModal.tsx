import React, { useState } from 'react';
import { X, Droplet, ShieldAlert, CheckCircle2, Hospital, User, Phone, Send } from 'lucide-react';
import { BloodDonor } from '../../types';
import { useEmergency } from '../../context/EmergencyContext';

interface RequestBloodModalProps {
  donor: BloodDonor;
  onClose: () => void;
}

export const RequestBloodModal: React.FC<RequestBloodModalProps> = ({ donor, onClose }) => {
  const { addEmergencyRequest, setActiveTab } = useEmergency();

  const [patientName, setPatientName] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [unitsNeeded, setUnitsNeeded] = useState(2);
  const [contactPhone, setContactPhone] = useState('');
  const [urgency, setUrgency] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM'>('CRITICAL');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !hospitalName || !contactPhone) return;

    addEmergencyRequest({
      requestType: 'BLOOD',
      patientName,
      bloodGroup: donor.bloodGroup,
      unitsNeeded,
      hospitalName,
      urgency,
      contactPhone,
      locationName: donor.locality,
      lat: donor.lat,
      lng: donor.lng,
    });

    setIsSubmitted(true);
    setTimeout(() => {
      onClose();
      setActiveTab('DASHBOARD');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden p-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSubmitted ? (
          <div>
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-500 flex items-center justify-center font-black text-xl">
                {donor.bloodGroup}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Emergency Request to {donor.donorCode}</h3>
                <p className="text-xs text-slate-400">
                  Donor is {donor.distanceKm} km away in {donor.locality}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Patient Name or ID:
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Anish Kumar / Bed 14"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Units Needed:
                  </label>
                  <select
                    value={unitsNeeded}
                    onChange={(e) => setUnitsNeeded(Number(e.target.value))}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                  >
                    {[1, 2, 3, 4, 5].map((u) => (
                      <option key={u} value={u}>{u} {u === 1 ? 'Unit' : 'Units'}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Urgency Level:
                  </label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as any)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-rose-500 font-bold text-rose-400"
                  >
                    <option value="CRITICAL">CRITICAL (Immediate)</option>
                    <option value="HIGH">HIGH (Within 2 hrs)</option>
                    <option value="MEDIUM">MEDIUM (Today)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Hospital / Medical Facility Name & Ward:
                </label>
                <div className="relative">
                  <Hospital className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    placeholder="e.g. City General Hospital, ICU Ward 3"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Attendant Contact Phone:
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="e.g. +91 98765 00000"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 text-[11px] text-slate-400 space-y-1">
                <div className="text-slate-300 font-semibold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-sky-400" /> Privacy Protected Signal
                </div>
                <p>An encrypted notification SMS & system pulse will be dispatched to {donor.donorCode}.</p>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-600/30"
              >
                <Send className="w-4 h-4" /> Send Emergency Request Signal
              </button>
            </form>
          </div>
        ) : (
          <div className="py-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-white">Emergency Request Dispatched!</h3>
              <p className="text-xs text-slate-400 mt-1">
                Donor {donor.donorCode} has been alerted. Opening your Emergency Dashboard...
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
