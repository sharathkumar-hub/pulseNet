import React, { useState, useEffect, useMemo } from 'react';
import {
  Droplet, AlertTriangle, CheckCircle2, Clock, RefreshCw,
  Phone, ShieldCheck, Loader2, Plus, Trash2, Radio, CheckCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { bloodBankApi } from '../../services/api/bloodBankApi';
import { useToast } from '../../context/ToastContext';
import { BloodGroup } from '../../types';

const ALL_BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const BloodBankDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [facility, setFacility] = useState<any>(null);
  const [stock, setStock] = useState<{ bloodGroup: BloodGroup; units: number }[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalGroup, setModalGroup] = useState<BloodGroup>('O+');
  const [modalUnits, setModalUnits] = useState<number>(10);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [facRes, reqRes] = await Promise.allSettled([
        bloodBankApi.getMyFacility(),
        bloodBankApi.getRequests(),
      ]);

      if (facRes.status === 'fulfilled' && facRes.value.success) {
        setFacility(facRes.value.bloodBank);
        const map = new Map(facRes.value.bloodInventory.map((i) => [i.bloodGroup, i.units]));
        setStock(
          ALL_BLOOD_GROUPS.map((g) => ({
            bloodGroup: g,
            units: map.get(g) || 0,
          }))
        );
      }

      if (reqRes.status === 'fulfilled' && reqRes.value.success) {
        setRequests(reqRes.value.emergencies || []);
      }
    } catch (err: any) {
      showToast('Failed to load blood bank data: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.id]);

  const handleUpdateStock = async (group: BloodGroup, units: number) => {
    if (!facility?.id) return;
    try {
      const res = await bloodBankApi.updateBloodInventory(facility.id, group, units);
      if (res.success) {
        showToast(res.message, 'success');
        setStock((prev) =>
          prev.map((s) => (s.bloodGroup === group ? { ...s, units: Math.max(0, units) } : s))
        );
      }
    } catch (err: any) {
      showToast('Update failed: ' + err.message, 'error');
    }
  };

  const handleZeroOut = async (group: BloodGroup) => {
    if (!window.confirm(`Mark ${group} blood reserve as depleted (0 units)?`)) return;
    if (!facility?.id) return;
    try {
      const res = await bloodBankApi.deleteOrZeroBloodGroup(facility.id, group);
      if (res.success) {
        showToast(res.message, 'success');
        setStock((prev) =>
          prev.map((s) => (s.bloodGroup === group ? { ...s, units: 0 } : s))
        );
      }
    } catch (err: any) {
      showToast('Action failed: ' + err.message, 'error');
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await handleUpdateStock(modalGroup, Number(modalUnits));
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const totalUnits = stock.reduce((s, b) => s + b.units, 0);
    const available = stock.filter((b) => b.units > 0).length;
    const critical = stock.filter((b) => b.units > 0 && b.units <= 3).length;
    const empty = stock.filter((b) => b.units === 0).length;
    return { totalUnits, available, critical, empty };
  }, [stock]);

  if (loading && !facility) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        <p className="text-xs font-semibold">Connecting to blood bank facility...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Droplet className="w-3.5 h-3.5" /> Regional Blood Bank Operations
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {facility?.name || user?.organizationName || user?.name || 'Central Blood Bank'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            {facility?.address || user?.locality || 'Central Metro Center'} • Operating: {facility?.operatingHours || '24/7 Service'}
          </p>
          {facility?.phone && (
            <p className="text-slate-400 text-xs mt-1 flex items-center gap-1">
              <Phone className="w-3 h-3" /> {facility.phone}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => {
                setModalGroup('O+');
                setModalUnits(10);
                setModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-rose-600/20 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Update Units
            </button>
          </div>
          <span className="text-[11px] font-bold text-rose-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Connected to Live Hospital Dispatch Network
          </span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Blood Units</span>
          <div className="text-2xl font-black text-rose-500 mt-1">{stats.totalUnits}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Blood Groups</span>
          <div className="text-2xl font-black text-emerald-500 mt-1">{stats.available} / 8</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Critical Reserve (≤3)</span>
          <div className="text-2xl font-black text-amber-500 mt-1">{stats.critical}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Depleted Groups (0)</span>
          <div className="text-2xl font-black text-rose-500 mt-1">{stats.empty}</div>
        </div>
      </div>

      {/* All 8 Blood Groups Inventory Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Droplet className="w-4 h-4 text-rose-500" />
            Cold-Chain Blood Stock (All 8 Groups)
          </h2>
          <span className="text-xs text-slate-400">Database-backed Real-time Sync</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stock.map((item) => {
            const status = item.units === 0 ? 'DEPLETED' : item.units <= 3 ? 'CRITICAL' : item.units <= 7 ? 'LIMITED' : 'AVAILABLE';
            return (
              <div
                key={item.bloodGroup}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-rose-500">{item.bloodGroup}</span>
                  <span
                    className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                      status === 'AVAILABLE'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : status === 'LIMITED'
                        ? 'bg-amber-500/10 text-amber-500'
                        : status === 'CRITICAL'
                        ? 'bg-rose-500/15 text-rose-500 animate-pulse'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {status}
                  </span>
                </div>

                <div>
                  <div className="text-3xl font-black text-slate-900 dark:text-white">{item.units}</div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Units in cold reserve</span>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    onClick={() => handleUpdateStock(item.bloodGroup, Math.max(0, item.units - 1))}
                    className="flex-1 py-1 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs"
                    title="Subtract 1 unit"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => handleUpdateStock(item.bloodGroup, item.units + 5)}
                    className="flex-1 py-1 px-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-bold text-xs border border-rose-500/20"
                    title="Add 5 units"
                  >
                    +5
                  </button>
                  <button
                    onClick={() => handleZeroOut(item.bloodGroup)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    title="Mark as depleted (0 units)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Incoming Blood Requests */}
      <div className="space-y-3">
        <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
          <Radio className="w-4 h-4 text-rose-500" />
          Active Hospital &amp; Patient Blood Requests ({requests.length})
        </h2>

        {requests.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            No active blood emergency requests at this moment.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req._id || req.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-500 text-white">
                      {req.bloodGroup} Blood
                    </span>
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {req.patientName} at {req.hospitalName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Requirement: {req.unitsNeeded || 1} units • Location: {req.locationName} • Contact: {req.contactPhone}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                    {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Update Blood Reserve Units
            </h2>

            <form onSubmit={handleSaveModal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Blood Group</label>
                <select
                  value={modalGroup}
                  onChange={(e) => setModalGroup(e.target.value as BloodGroup)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-black text-rose-500"
                >
                  {ALL_BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g} Blood Group
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">
                  Units in Storage *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={modalUnits}
                  onChange={(e) => setModalUnits(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-black text-rose-500 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Units
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
