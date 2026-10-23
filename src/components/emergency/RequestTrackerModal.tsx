import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Radio, CheckCircle2, ShieldCheck, Phone, Hospital, Pill, Droplet, ArrowRight, Loader2 } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { BloodGroup } from '../../types';

export const RequestTrackerModal: React.FC = () => {
  const { isSosModalOpen, setIsSosModalOpen, addEmergencyRequest, userLocation, setActiveTab } = useEmergency();

  const [reqType, setReqType] = useState<'BLOOD' | 'MEDICINE'>('BLOOD');
  const [patientName, setPatientName] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [medicineName, setMedicineName] = useState('');
  const [urgency, setUrgency] = useState<'CRITICAL' | 'HIGH' | 'MEDIUM'>('CRITICAL');
  const [contactPhone, setContactPhone] = useState('');

  // Tracker state
  const [isLiveTracking, setIsLiveTracking] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const handleLaunchSos = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !hospitalName || !contactPhone) return;

    addEmergencyRequest({
      requestType: reqType,
      patientName,
      bloodGroup: reqType === 'BLOOD' ? bloodGroup : undefined,
      medicineName: reqType === 'MEDICINE' ? medicineName : undefined,
      hospitalName,
      urgency,
      contactPhone,
      locationName: userLocation.name,
      lat: userLocation.lat,
      lng: userLocation.lng,
    });

    setIsLiveTracking(true);
    setStep(1);
  };

  // Simulate progress pipeline: 1 -> 2 -> 3 -> 4
  useEffect(() => {
    if (!isLiveTracking) return;

    const timer1 = setTimeout(() => setStep(2), 1200);
    const timer2 = setTimeout(() => setStep(3), 2600);
    const timer3 = setTimeout(() => setStep(4), 4000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isLiveTracking]);

  if (!isSosModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden p-6 sm:p-8">
        
        {/* Close Button */}
        <button
          onClick={() => {
            setIsSosModalOpen(false);
            setIsLiveTracking(false);
            setStep(1);
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!isLiveTracking ? (
          /* SOS Dispatch Form */
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-500 flex items-center justify-center animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-white">Emergency SOS Broadcast</h2>
                <p className="text-xs text-slate-400">
                  Instant priority broadcast to nearby verified pharmacies and active blood donors.
                </p>
              </div>
            </div>

            {/* Selector */}
            <div className="grid grid-cols-2 gap-2 mb-4 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setReqType('BLOOD')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  reqType === 'BLOOD' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Droplet className="w-3.5 h-3.5" /> Emergency Blood SOS
              </button>

              <button
                type="button"
                onClick={() => setReqType('MEDICINE')}
                className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  reqType === 'MEDICINE' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Pill className="w-3.5 h-3.5" /> Urgent Medicine SOS
              </button>
            </div>

            <form onSubmit={handleLaunchSos} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Patient Name / Ward No:
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Critical Patient, Bed 12"
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-rose-500"
                />
              </div>

              {reqType === 'BLOOD' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Required Blood Group:
                    </label>
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold text-rose-400 focus:outline-none"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(b => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                      Urgency Level:
                    </label>
                    <select
                      value={urgency}
                      onChange={(e) => setUrgency(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 font-bold focus:outline-none"
                    >
                      <option value="CRITICAL">CRITICAL (Immediate)</option>
                      <option value="HIGH">HIGH (Within 1 hr)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Medicine / Medical Supply Needed:
                  </label>
                  <input
                    type="text"
                    required
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    placeholder="e.g. Anti-Snake Venom, Oxygen Tank, Insulin..."
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Hospital Name & Location:
                </label>
                <div className="relative">
                  <Hospital className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={hospitalName}
                    onChange={(e) => setHospitalName(e.target.value)}
                    placeholder="e.g. City General Hospital, Emergency Gate 1"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Contact Phone Number:
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="e.g. +91 98765 11223"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-600 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-rose-600/30 transition-all"
              >
                <Radio className="w-4 h-4 animate-pulse" />
                <span>BROADCAST EMERGENCY SOS</span>
              </button>
            </form>
          </div>
        ) : (
          /* Live Progress Tracker Pipeline */
          <div className="py-4 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-500 border border-rose-500/40 flex items-center justify-center animate-pulse">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider bg-rose-500/10 px-2 py-0.5 rounded">
                  Request Active
                </span>
                <h3 className="text-lg font-black text-white">Emergency Request Pipeline</h3>
              </div>
            </div>

            {/* Pipeline Stage Steps */}
            <div className="space-y-4 text-xs">
              
              {/* Step 1 */}
              <div className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  step >= 1 ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step > 1 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
                </div>
                <div>
                  <div className="font-bold text-white">Broadcasting Emergency Signal</div>
                  <p className="text-slate-400">Signal dispatched across {userLocation.name} network.</p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  step >= 2 ? 'bg-emerald-500 text-white' : step === 1 ? 'bg-slate-800 text-slate-400 animate-pulse' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step > 2 ? <CheckCircle2 className="w-4 h-4" /> : step === 2 ? <Loader2 className="w-4 h-4 animate-spin text-emerald-400" /> : '2'}
                </div>
                <div>
                  <div className="font-bold text-white">Searching Nearby Resources</div>
                  <p className="text-slate-400">Scanning pharmacies & active verified donors within {userLocation.radiusKm} km.</p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  step >= 3 ? 'bg-emerald-500 text-white' : step === 2 ? 'bg-slate-800 text-slate-400 animate-pulse' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step > 3 ? <CheckCircle2 className="w-4 h-4" /> : step === 3 ? <Loader2 className="w-4 h-4 animate-spin text-emerald-400" /> : '3'}
                </div>
                <div>
                  <div className="font-bold text-white">Matching Compatible Donors / Pharmacies</div>
                  <p className="text-slate-400">
                    {step >= 3 ? '3 Compatible Matches Found & Notified!' : 'Evaluating response availability...'}
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  step >= 4 ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/40' : 'bg-slate-800 text-slate-500'
                }`}>
                  {step === 4 ? <CheckCircle2 className="w-4 h-4" /> : '4'}
                </div>
                <div>
                  <div className="font-bold text-white">Direct Contact Unlocked</div>
                  <p className="text-slate-400">Matched emergency responders can now call your contact number.</p>
                </div>
              </div>

            </div>

            {step === 4 && (
              <div className="pt-2">
                <button
                  onClick={() => {
                    setIsSosModalOpen(false);
                    setIsLiveTracking(false);
                    setActiveTab('DASHBOARD');
                  }}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/30"
                >
                  <span>Open Active Request Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};
