import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  Droplet, 
  Truck, 
  ShieldCheck, 
  Plus, 
  CheckCircle2, 
  Clock, 
  RefreshCw, 
  AlertTriangle,
  Radio,
  Phone,
  Loader2,
  Trash2
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { useAuth } from '../../context/AuthContext';
import { type BloodGroup } from '../../types';
import { bloodBankApi } from '../../services/api/bloodBankApi';
import { useToast } from '../../context/ToastContext';

const ALL_BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const HospitalDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { bloodOrders, advanceOrderStage, emergencyRequests } = useEmergency();

  const [activeTab, setActiveTab] = useState<'BLOOD_RESERVES' | 'DISPATCHES' | 'EMERGENCIES'>('BLOOD_RESERVES');
  const [facility, setFacility] = useState<any>(null);
  const [bloodInventory, setBloodInventory] = useState<{ bloodGroup: BloodGroup; units: number; lastUpdated?: string }[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit / Add modal
  const [editGroupModalOpen, setEditGroupModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup>('O+');
  const [unitsInput, setUnitsInput] = useState<number>(10);
  const [saving, setSaving] = useState(false);

  const fetchFacilityData = async () => {
    setLoading(true);
    try {
      const res = await bloodBankApi.getMyFacility();
      if (res.success && res.bloodBank) {
        setFacility(res.bloodBank);
        // Map all 8 blood groups ensuring full representation
        const existingMap = new Map(res.bloodInventory.map((i) => [i.bloodGroup, i.units]));
        const fullInventory = ALL_BLOOD_GROUPS.map((group) => ({
          bloodGroup: group,
          units: existingMap.get(group) || 0,
        }));
        setBloodInventory(fullInventory);
      }
    } catch (err: any) {
      showToast('Failed to load hospital facility reserves: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacilityData();
  }, [user?.id]);

  const handleUpdateUnits = async (group: BloodGroup, units: number) => {
    const targetFacilityId = facility?.id;
    if (!targetFacilityId) return;

    try {
      const res = await bloodBankApi.updateBloodInventory(targetFacilityId, group, units);
      if (res.success) {
        showToast(res.message, 'success');
        setBloodInventory((prev) =>
          prev.map((i) => (i.bloodGroup === group ? { ...i, units: Math.max(0, units) } : i))
        );
      }
    } catch (err: any) {
      showToast('Update failed: ' + err.message, 'error');
    }
  };

  const handleZeroOut = async (group: BloodGroup) => {
    if (!window.confirm(`Mark ${group} blood reserve as depleted (0 units)?`)) return;
    const targetFacilityId = facility?.id;
    if (!targetFacilityId) return;

    try {
      const res = await bloodBankApi.deleteOrZeroBloodGroup(targetFacilityId, group);
      if (res.success) {
        showToast(res.message, 'success');
        setBloodInventory((prev) =>
          prev.map((i) => (i.bloodGroup === group ? { ...i, units: 0 } : i))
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
      await handleUpdateUnits(selectedGroup, Number(unitsInput));
      setEditGroupModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const stats = useMemo(() => {
    const totalUnits = bloodInventory.reduce((acc, curr) => acc + curr.units, 0);
    const availableGroups = bloodInventory.filter((i) => i.units > 0).length;
    const criticalGroups = bloodInventory.filter((i) => i.units > 0 && i.units <= 3).length;
    const depletedGroups = bloodInventory.filter((i) => i.units === 0).length;
    return { totalUnits, availableGroups, criticalGroups, depletedGroups };
  }, [bloodInventory]);

  if (loading && !facility) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
        <p className="text-xs font-semibold">Connecting to hospital reserves database...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Building2 className="w-3.5 h-3.5" /> Hospital Facility &amp; Blood Operations
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {facility?.name || user?.organizationName || user?.name || 'Emergency Trauma Center'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            {facility?.address || user?.locality || 'Victoria Complex, Metro Central'} • Operating: {facility?.operatingHours || '24/7 Trauma'}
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
              onClick={fetchFacilityData}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => {
                setSelectedGroup('O+');
                setUnitsInput(10);
                setEditGroupModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-sky-600/20 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Update Group Units
            </button>
          </div>
          <span className="text-[11px] font-bold text-sky-400 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Live Patient Search Synchronized (All 8 Groups)
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('BLOOD_RESERVES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'BLOOD_RESERVES'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Droplet className="w-4 h-4" /> Blood Reserves ({stats.totalUnits} Units)
        </button>
        <button
          onClick={() => setActiveTab('DISPATCHES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'DISPATCHES'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Truck className="w-4 h-4" /> Emergency Dispatches ({bloodOrders.length})
        </button>
        <button
          onClick={() => setActiveTab('EMERGENCIES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'EMERGENCIES'
              ? 'bg-sky-600 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Radio className="w-4 h-4" /> Active SOS Signals ({emergencyRequests.length})
        </button>
      </div>

      {/* ── 1. BLOOD RESERVES TAB ───────────────────────────────────────── */}
      {activeTab === 'BLOOD_RESERVES' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Available Units</span>
              <div className="text-2xl font-black text-sky-500 mt-1">{stats.totalUnits}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Active Blood Groups</span>
              <div className="text-2xl font-black text-emerald-500 mt-1">{stats.availableGroups} / 8</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Critical Reserve (≤3)</span>
              <div className="text-2xl font-black text-amber-500 mt-1">{stats.criticalGroups}</div>
            </div>
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Depleted Groups (0)</span>
              <div className="text-2xl font-black text-rose-500 mt-1">{stats.depletedGroups}</div>
            </div>
          </div>

          {/* All 8 Blood Groups Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {bloodInventory.map((item) => {
              const status = item.units === 0 ? 'DEPLETED' : item.units <= 3 ? 'CRITICAL' : item.units <= 7 ? 'LIMITED' : 'AVAILABLE';
              return (
                <div
                  key={item.bloodGroup}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3 relative group"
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
                    <span className="text-[10px] uppercase font-bold text-slate-400">Cold-chain Units</span>
                  </div>

                  <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <button
                      onClick={() => handleUpdateUnits(item.bloodGroup, Math.max(0, item.units - 1))}
                      className="flex-1 py-1 px-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs"
                      title="Subtract 1 unit"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => handleUpdateUnits(item.bloodGroup, item.units + 5)}
                      className="flex-1 py-1 px-2 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-500 font-bold text-xs border border-sky-500/20"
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
      )}

      {/* ── 2. DISPATCHES TAB ───────────────────────────────────────────── */}
      {activeTab === 'DISPATCHES' && (
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Cold-Chain Blood Transit Logs
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bloodOrders.map((order) => (
              <div
                key={order.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-rose-500 uppercase bg-rose-500/10 px-2 py-0.5 rounded">
                      {order.urgencyPriority}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                      {order.patientName} • {order.hospitalName}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-rose-600 text-white font-black text-sm flex items-center justify-center">
                    {order.bloodGroup}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Order Ref:</span>
                    <strong className="text-slate-900 dark:text-white">{order.id}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Units:</span>
                    <strong className="text-rose-400">{order.units} Units</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Current Stage:</span>
                    <span className="font-bold text-sky-400">{order.currentStage?.replace(/_/g, ' ')}</span>
                  </div>
                </div>

                <button
                  onClick={() => advanceOrderStage(order.id)}
                  className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5" /> Advance Logistics Stage
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 3. EMERGENCIES TAB ─────────────────────────────────────────── */}
      {activeTab === 'EMERGENCIES' && (
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Incoming Regional Emergency SOS Requests
          </h2>

          <div className="space-y-3">
            {emergencyRequests.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-rose-500 uppercase bg-rose-500/10 px-2 py-0.5 rounded">
                      {req.urgency} EMERGENCY
                    </span>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-1">
                      {req.patientName} at {req.hospitalName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Location: {req.locationName} • Phone: {req.contactPhone}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                      {req.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MODAL: UPDATE GROUP UNITS ────────────────────────────────────── */}
      {editGroupModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Update Blood Reserve
            </h2>

            <form onSubmit={handleSaveModal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Blood Group</label>
                <select
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value as BloodGroup)}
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
                  Units Available in Cold Storage *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={unitsInput}
                  onChange={(e) => setUnitsInput(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-black text-sky-500 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditGroupModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center gap-1.5"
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
