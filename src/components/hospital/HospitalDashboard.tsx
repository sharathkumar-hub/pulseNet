import React, { useState } from 'react';
import { Building2, Droplet, Truck, Clock, ShieldCheck, Plus, CheckCircle2, User, Phone, Bike, Play, Package } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { type BloodGroup } from '../../types';
import { bloodBankApi } from '../../services/api/bloodBankApi';
import { HospitalInventory } from './HospitalInventory';

export const HospitalDashboard: React.FC = () => {
  const { bloodOrders, bloodBanks, advanceOrderStage, setActiveTrackedOrderId, setActiveTab } = useEmergency();
  const [activeSection, setActiveSection] = useState<'blood' | 'inventory'>('blood');

  // Local state for Blood Bank Inventory reserves
  const [bloodReserves, setBloodReserves] = useState<{ group: BloodGroup; units: number; status: 'AVAILABLE' | 'LIMITED' | 'CRITICAL' }[]>([
    { group: 'A+', units: 18, status: 'AVAILABLE' },
    { group: 'A-', units: 4, status: 'LIMITED' },
    { group: 'B+', units: 12, status: 'AVAILABLE' },
    { group: 'B-', units: 2, status: 'CRITICAL' },
    { group: 'O+', units: 22, status: 'AVAILABLE' },
    { group: 'O-', units: 3, status: 'CRITICAL' }, // Universal Donor
    { group: 'AB+', units: 8, status: 'AVAILABLE' },
    { group: 'AB-', units: 1, status: 'CRITICAL' },
  ]);

  const [selectedBankId, setSelectedBankId] = useState<string>(bloodBanks[0]?.id || 'bb-1');
  const currentBank = bloodBanks.find((b) => b.id === selectedBankId) || bloodBanks[0];

  const updateUnits = (group: BloodGroup, delta: number) => {
    setBloodReserves(prev => prev.map(r => {
      if (r.group === group) {
        const newUnits = Math.max(0, r.units + delta);
        // Persist to MongoDB backend with Audit Log & SSE broadcast
        const targetBankId = currentBank?.id || bloodBanks[0]?.id;
        if (targetBankId) {
          bloodBankApi.updateBloodInventory(targetBankId, group, newUnits).catch((err) => {
            console.warn('[PulseNet Blood Bank] Stock update notice:', err);
          });
        }

        return {
          ...r,
          units: newUnits,
          status: newUnits === 0 ? 'CRITICAL' : newUnits < 5 ? 'LIMITED' : 'AVAILABLE',
        };
      }
      return r;
    }));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Building2 className="w-3.5 h-3.5" /> Hospital & Blood Bank Operations Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {currentBank?.name || 'Emergency Blood Centre'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Manage regional blood reserve inventory, confirm emergency dispatches, and log clinical cross-match allocations.
          </p>
        </div>

        {/* Facility Selector */}
        <div className="w-full md:w-auto space-y-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Active Blood Bank Facility:
          </label>
          <select
            value={selectedBankId}
            onChange={(e) => setSelectedBankId(e.target.value)}
            className="w-full md:w-80 px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-sky-400 focus:outline-none focus:border-sky-500 shadow-inner"
          >
            {bloodBanks.map((bank) => (
              <option key={bank.id} value={bank.id}>
                {bank.name} ({bank.locality})
              </option>
            ))}
          </select>
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Licence: <strong className="text-white">LIC-BB-88102</strong> • {currentBank?.operatingHours || '24/7'}</span>
          </div>
        </div>
      </div>

      {/* ── Tab Navigation ─────────────────────────────────────────────── */}
      <div className="flex gap-2 border-b border-slate-800 pb-0">
        <button
          type="button"
          onClick={() => setActiveSection('blood')}
          className={`flex items-center gap-2 px-5 py-3 text-xs font-bold rounded-t-xl transition-all border-b-2 -mb-px ${
            activeSection === 'blood'
              ? 'text-rose-400 border-rose-500 bg-rose-500/10'
              : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Droplet className="w-4 h-4" /> Blood Reserves
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('inventory')}
          className={`flex items-center gap-2 px-5 py-3 text-xs font-bold rounded-t-xl transition-all border-b-2 -mb-px ${
            activeSection === 'inventory'
              ? 'text-sky-400 border-sky-500 bg-sky-500/10'
              : 'text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Package className="w-4 h-4" /> Medicine Inventory
        </button>
      </div>

      {/* ── Tab Content ───────────────────────────────────────────────────── */}
      {activeSection === 'blood' ? (
      <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Blood Reserves Inventory Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Droplet className="w-4 h-4 text-rose-500" />
              <span>Blood Reserves Stock Management</span>
            </h2>
            <span className="text-xs text-slate-400">Real-time Patient Search Sync Active</span>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[10px]">
                  <tr>
                    <th className="p-4">Blood Group</th>
                    <th className="p-4">Units Available</th>
                    <th className="p-4">Reserve Status</th>
                    <th className="p-4 text-right">Stock Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {bloodReserves.map((res) => (
                    <tr key={res.group} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-black text-base text-rose-400">
                        {res.group}
                      </td>
                      <td className="p-4 font-bold text-sm">
                        {res.units} Units
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          res.status === 'AVAILABLE'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : res.status === 'LIMITED'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse'
                        }`}>
                          {res.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => updateUnits(res.group, -1)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-bold"
                            title="Subtract 1 unit"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => updateUnits(res.group, +5)}
                            className="px-2.5 py-1 bg-sky-600/20 hover:bg-sky-600/40 text-sky-400 rounded-lg font-bold border border-sky-500/30"
                            title="Add 5 units"
                          >
                            +5 Units
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Col: Active Dispatch & Delivery Partner Assignment */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Truck className="w-4 h-4 text-sky-400" />
            <span>Emergency Dispatches</span>
          </h2>

          {bloodOrders.map((order) => (
            <div key={order.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-rose-400 uppercase bg-rose-500/10 px-2 py-0.5 rounded">
                    {order.urgencyPriority}
                  </span>
                  <div className="font-bold text-white text-sm mt-1">{order.id}</div>
                  <div className="text-xs text-slate-400">{order.patientName}</div>
                </div>

                <div className="w-9 h-9 rounded-xl bg-rose-600 text-white font-black text-sm flex items-center justify-center">
                  {order.bloodGroup}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 text-xs space-y-1">
                <div className="text-slate-400">Hospital: <strong className="text-white">{order.hospitalName}</strong></div>
                <div className="text-slate-400">Current Stage: <strong className="text-emerald-400">{order.currentStage}</strong></div>
              </div>

              {/* Delivery Partner Assigned Info */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                <div className="text-slate-400 font-semibold uppercase text-[10px] flex items-center gap-1">
                  <Bike className="w-3.5 h-3.5 text-rose-400" /> Assigned Delivery Partner:
                </div>
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{order.deliveryPartner.name}</span>
                  <span className="font-mono text-rose-400 text-xs">{order.vehicle.registrationNumber}</span>
                </div>
                <div className="text-[11px] text-slate-400">Phone: {order.deliveryPartner.phone}</div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => advanceOrderStage(order.id)}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-sky-600/20"
                >
                  <Play className="w-3.5 h-3.5" /> Advance Delivery Stage
                </button>

                <button
                  onClick={() => {
                    setActiveTrackedOrderId(order.id);
                    setActiveTab('BLOOD_TRACKING');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs"
                >
                  Map
                </button>
              </div>
            </div>
          ))}
        </div>

      </div></>
      ) : (
        <HospitalInventory />
      )}

    </div>
  );
};
