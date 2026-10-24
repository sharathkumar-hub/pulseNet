import React, { useState, useEffect, useMemo } from 'react';
import {
  Droplet, Activity, AlertTriangle, CheckCircle2, Clock, RefreshCw,
  Users, Phone, MapPin, ShieldCheck, WifiOff, Package,
  TrendingUp, TrendingDown, Building2, BarChart3, Bell,
  ClipboardList, Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api/apiClient';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

interface BloodStock {
  group: BloodGroup;
  units: number;
  lastDonation?: string;
  expiryRisk?: boolean;
}

interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodGroup;
  units: number;
  urgency: 'CRITICAL' | 'HIGH' | 'NORMAL';
  status: 'PENDING' | 'FULFILLED' | 'CANCELLED';
  hospital?: string;
  requestedAt: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Demo data
// ─────────────────────────────────────────────────────────────────────────────

const DEMO_STOCK: BloodStock[] = [
  { group: 'A+',  units: 28, lastDonation: '2026-10-22', expiryRisk: false },
  { group: 'A-',  units: 4,  lastDonation: '2026-10-18', expiryRisk: false },
  { group: 'B+',  units: 16, lastDonation: '2026-10-23', expiryRisk: false },
  { group: 'B-',  units: 2,  lastDonation: '2026-10-10', expiryRisk: true  },
  { group: 'AB+', units: 9,  lastDonation: '2026-10-20', expiryRisk: false },
  { group: 'AB-', units: 0,  lastDonation: '2026-09-30', expiryRisk: false },
  { group: 'O+',  units: 35, lastDonation: '2026-10-24', expiryRisk: false },
  { group: 'O-',  units: 6,  lastDonation: '2026-10-15', expiryRisk: true  },
];

const DEMO_REQUESTS: BloodRequest[] = [
  { id: 'br-001', patientName: 'Rajesh K.',  bloodGroup: 'O-',  units: 2, urgency: 'CRITICAL', status: 'PENDING',   hospital: 'Apollo Trauma Centre', requestedAt: '2026-10-24T08:30:00Z' },
  { id: 'br-002', patientName: 'Meena P.',   bloodGroup: 'B+',  units: 3, urgency: 'HIGH',     status: 'PENDING',   hospital: 'City General Hospital',  requestedAt: '2026-10-24T07:15:00Z' },
  { id: 'br-003', patientName: 'Arjun S.',   bloodGroup: 'A+',  units: 1, urgency: 'NORMAL',   status: 'FULFILLED', hospital: 'Fortis ICU',             requestedAt: '2026-10-23T22:00:00Z' },
  { id: 'br-004', patientName: 'Kavitha R.', bloodGroup: 'AB+', units: 2, urgency: 'HIGH',     status: 'PENDING',   hospital: 'Manipal Emergency',      requestedAt: '2026-10-24T06:45:00Z' },
  { id: 'br-005', patientName: 'Suresh M.',  bloodGroup: 'B-',  units: 1, urgency: 'CRITICAL', status: 'CANCELLED', hospital: 'City General Hospital',  requestedAt: '2026-10-23T18:30:00Z' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

const UrgencyBadge: React.FC<{ urgency: BloodRequest['urgency'] }> = ({ urgency }) => {
  const map = {
    CRITICAL: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
    HIGH:     'bg-amber-500/20 text-amber-400 border-amber-500/40',
    NORMAL:   'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${map[urgency]}`}>
      {urgency}
    </span>
  );
};

const StatusBadge: React.FC<{ status: BloodRequest['status'] }> = ({ status }) => {
  const map = {
    PENDING:   'bg-amber-500/15 text-amber-400',
    FULFILLED: 'bg-emerald-500/10 text-emerald-400',
    CANCELLED: 'bg-slate-700 text-slate-400',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${map[status]}`}>
      {status}
    </span>
  );
};

const BloodGroupCard: React.FC<{ stock: BloodStock }> = ({ stock }) => {
  const level = stock.units === 0 ? 'empty' : stock.units <= 3 ? 'critical' : stock.units <= 8 ? 'low' : 'ok';
  const colors = {
    empty:    { bg: 'bg-slate-900', border: 'border-slate-700', text: 'text-slate-500', badge: 'bg-slate-800 text-slate-400' },
    critical: { bg: 'bg-rose-950/40', border: 'border-rose-500/50', text: 'text-rose-400', badge: 'bg-rose-500/20 text-rose-400' },
    low:      { bg: 'bg-amber-950/30', border: 'border-amber-500/40', text: 'text-amber-400', badge: 'bg-amber-500/15 text-amber-400' },
    ok:       { bg: 'bg-slate-900', border: 'border-emerald-500/20', text: 'text-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400' },
  };
  const c = colors[level];
  return (
    <div className={`rounded-2xl ${c.bg} border ${c.border} p-5 flex flex-col items-center gap-2 relative overflow-hidden shadow transition-all hover:scale-105`}>
      <Droplet className={`w-5 h-5 ${c.text}`} />
      <div className="text-2xl font-black text-white">{stock.group}</div>
      <div className={`text-3xl font-black ${c.text}`}>{stock.units}</div>
      <div className="text-[10px] text-slate-500 uppercase font-semibold">Units</div>
      {stock.expiryRisk && (
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" /> Expiry Risk
        </span>
      )}
      {level === 'empty' && (
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">Unavailable</span>
      )}
      {level === 'critical' && (
        <span className={`text-[9px] px-2 py-0.5 rounded-full ${c.badge} font-bold flex items-center gap-1`}>
          <AlertTriangle className="w-3 h-3" /> Critical
        </span>
      )}
      {level === 'low' && (
        <span className={`text-[9px] px-2 py-0.5 rounded-full ${c.badge} font-bold flex items-center gap-1`}>
          <TrendingDown className="w-3 h-3" /> Low
        </span>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

export const BloodBankDashboard: React.FC = () => {
  const { user } = useAuth();

  const [stock, setStock] = useState<BloodStock[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any>(`/blood-banks/${user?.id}`);
      if (res?.bloodInventory && res.bloodInventory.length > 0) {
        setStock(res.bloodInventory.map((inv: any) => ({
          group: inv.bloodGroup,
          units: inv.units || inv.quantity || 0,
          expiryRisk: false,
        })));
        setIsDemo(false);
      } else {
        throw new Error('No inventory data');
      }
    } catch {
      setStock(DEMO_STOCK);
      setRequests(DEMO_REQUESTS);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const stats = useMemo(() => {
    const totalUnits = stock.reduce((s, b) => s + b.units, 0);
    const available = stock.filter((b) => b.units > 0).length;
    const critical = stock.filter((b) => b.units > 0 && b.units <= 3).length;
    const empty = stock.filter((b) => b.units === 0).length;
    const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
    return { totalUnits, available, critical, empty, pendingRequests };
  }, [stock, requests]);

  const handleFulfill = (id: string) => {
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'FULFILLED' } : r));
  };
  const handleCancel = (id: string) => {
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'CANCELLED' } : r));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-rose-500" />
        <p className="text-sm font-semibold">Loading blood bank data…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Droplet className="w-3.5 h-3.5" /> Blood Bank Operations Centre
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {user?.organizationName || user?.name || 'Blood Bank'}
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Manage blood group inventory, donation records, and dispatch requests.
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
          <div className={`text-[11px] px-3 py-1 rounded-full font-bold ${isDemo ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
            {isDemo ? '⚠ Demo Mode' : '● Live Database'}
          </div>
          <button
            type="button"
            onClick={fetchData}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors border border-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Demo Banner */}
      {isDemo && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div>
            <strong className="font-extrabold text-amber-200 block mb-0.5">⚠ Demonstration Data</strong>
            Backend offline or no live blood bank data found for this account. Displaying sample demo records.
            Start the backend server at port 5000 to use live data.
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-2xl font-black text-rose-400">{stats.totalUnits}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Units</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 text-center shadow">
          <span className="text-2xl font-black text-emerald-400">{stats.available}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Groups Available</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.critical > 0 ? 'bg-rose-500/10 border-rose-500/30' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.critical > 0 ? 'text-rose-400' : 'text-slate-300'}`}>{stats.critical}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Critical Low</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.empty > 0 ? 'bg-slate-800 border-slate-700' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.empty > 0 ? 'text-slate-400' : 'text-slate-300'}`}>{stats.empty}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Groups Empty</p>
        </div>
        <div className={`p-4 rounded-2xl border space-y-1 text-center shadow ${stats.pendingRequests > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-slate-900 border-slate-800'}`}>
          <span className={`text-2xl font-black ${stats.pendingRequests > 0 ? 'text-amber-400' : 'text-slate-300'}`}>{stats.pendingRequests}</span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pending Requests</p>
        </div>
      </div>

      {/* Blood Group Inventory Grid */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-rose-400" />
          <h2 className="text-lg font-extrabold text-white">Blood Group Availability</h2>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3">
          {stock.map((s) => <BloodGroupCard key={s.group} stock={s} />)}
        </div>
      </div>

      {/* Blood Requests Table */}
      {requests.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-extrabold text-white">Blood Requests</h2>
            {stats.pendingRequests > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">
                {stats.pendingRequests} Pending
              </span>
            )}
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[620px]">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[10px]">
                  <tr>
                    <th className="p-4">Patient</th>
                    <th className="p-4">Blood Group</th>
                    <th className="p-4 text-right">Units</th>
                    <th className="p-4">Urgency</th>
                    <th className="p-4">Hospital</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-200">
                  {requests.map((req) => (
                    <tr key={req.id} className={`hover:bg-slate-800/30 transition-colors ${req.urgency === 'CRITICAL' && req.status === 'PENDING' ? 'border-l-2 border-rose-500' : ''}`}>
                      <td className="p-4 font-bold text-slate-100">{req.patientName}</td>
                      <td className="p-4">
                        <span className="font-black text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-lg text-xs border border-rose-500/20">
                          {req.bloodGroup}
                        </span>
                      </td>
                      <td className="p-4 text-right font-bold text-slate-100">{req.units}</td>
                      <td className="p-4"><UrgencyBadge urgency={req.urgency} /></td>
                      <td className="p-4 text-slate-400">{req.hospital || '—'}</td>
                      <td className="p-4"><StatusBadge status={req.status} /></td>
                      <td className="p-4">
                        {req.status === 'PENDING' && (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleFulfill(req.id)}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600 hover:text-white border border-emerald-500/20 transition-colors"
                            >
                              Fulfill
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancel(req.id)}
                              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-rose-600/10 text-rose-400 hover:bg-rose-600 hover:text-white border border-rose-500/20 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                        {req.status !== 'PENDING' && <span className="text-slate-600 text-[10px]">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
