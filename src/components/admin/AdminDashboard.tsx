import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Building2,
  Store,
  Droplet,
  Radio,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Loader2,
  ShieldCheck,
  ChevronRight,
  Activity,
  Layers
} from 'lucide-react';
import { adminApi, AdminOverviewStats, AdminUserRecord, AdminFacilitiesPayload, AuditLogRecord } from '../../services/api/adminApi';
import { useToast } from '../../context/ToastContext';

export const AdminDashboard: React.FC = () => {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'USERS' | 'FACILITIES' | 'AUDIT_LOGS'>('OVERVIEW');
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<AdminOverviewStats | null>(null);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [facilities, setFacilities] = useState<AdminFacilitiesPayload | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [facilityTypeFilter, setFacilityTypeFilter] = useState<'ALL' | 'PHARMACY' | 'HOSPITAL' | 'BLOOD_BANK'>('ALL');

  const loadData = async () => {
    setLoading(true);
    try {
      const [ovRes, usrRes, facRes, logRes] = await Promise.allSettled([
        adminApi.getOverview(),
        adminApi.getUsers(),
        adminApi.getFacilities(),
        adminApi.getAuditLogs(),
      ]);

      if (ovRes.status === 'fulfilled' && ovRes.value.success) {
        setOverview(ovRes.value.overview);
      }
      if (usrRes.status === 'fulfilled' && usrRes.value.success) {
        setUsers(usrRes.value.users);
      }
      if (facRes.status === 'fulfilled' && facRes.value.success) {
        setFacilities(facRes.value.facilities);
      }
      if (logRes.status === 'fulfilled' && logRes.value.success) {
        setAuditLogs(logRes.value.logs);
      }
    } catch (err: any) {
      showToast('Failed to load admin telemetry: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const res = await adminApi.updateUserRoleOrStatus(userId, { role: newRole });
      if (res.success) {
        showToast(`User role updated to ${newRole}`, 'success');
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      }
    } catch (err: any) {
      showToast('Role update failed: ' + err.message, 'error');
    }
  };

  const handleUserVerifyToggle = async (userId: string, currentStatus: boolean) => {
    try {
      const res = await adminApi.updateUserRoleOrStatus(userId, { isVerified: !currentStatus });
      if (res.success) {
        showToast(`User verification toggled`, 'success');
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isVerified: !currentStatus } : u))
        );
      }
    } catch (err: any) {
      showToast('Verification update failed: ' + err.message, 'error');
    }
  };

  const handleFacilityVerifyToggle = async (type: 'pharmacy' | 'hospital' | 'blood-bank', facilityId: string) => {
    try {
      const res = await adminApi.toggleFacilityVerification(type, facilityId);
      if (res.success) {
        showToast(res.message, 'success');
        if (facilities) {
          if (type === 'pharmacy') {
            setFacilities({
              ...facilities,
              pharmacies: facilities.pharmacies.map((p) =>
                p.id === facilityId ? { ...p, isVerified: res.isVerified } : p
              ),
            });
          } else if (type === 'hospital') {
            setFacilities({
              ...facilities,
              hospitals: facilities.hospitals.map((h) =>
                h.id === facilityId ? { ...h, isVerified: res.isVerified } : h
              ),
            });
          } else if (type === 'blood-bank') {
            setFacilities({
              ...facilities,
              bloodBanks: facilities.bloodBanks.map((b) =>
                b.id === facilityId ? { ...b, isVerified: res.isVerified } : b
              ),
            });
          }
        }
      }
    } catch (err: any) {
      showToast('Facility verification failed: ' + err.message, 'error');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    const q = userSearchQuery.toLowerCase();
    const matchQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.organizationName || '').toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Admin Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> Super Administrator Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            PulseNet Command &amp; Control
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            System-wide user permissions, hospital &amp; pharmacy licensing, real-time dispatch monitoring, and immutable audit logs.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 transition-all border border-slate-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Telemetry
        </button>
      </div>

      {/* Admin Tab Switcher */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('OVERVIEW')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'OVERVIEW'
              ? 'bg-rose-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" /> System Overview
        </button>
        <button
          onClick={() => setActiveTab('USERS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'USERS'
              ? 'bg-rose-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" /> Users &amp; Roles ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('FACILITIES')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'FACILITIES'
              ? 'bg-rose-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" /> Facilities &amp; Licenses
        </button>
        <button
          onClick={() => setActiveTab('AUDIT_LOGS')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
            activeTab === 'AUDIT_LOGS'
              ? 'bg-rose-500 text-white shadow-md'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" /> Audit Logs ({auditLogs.length})
        </button>
      </div>

      {loading && !overview ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
          <p className="text-xs font-semibold">Loading system telemetry...</p>
        </div>
      ) : null}

      {/* ── 1. OVERVIEW TAB ─────────────────────────────────────────────── */}
      {activeTab === 'OVERVIEW' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Registered Users</span>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                {overview.totalUsers}
              </div>
              <div className="text-[11px] text-emerald-500 font-semibold mt-1">
                Active across 6 roles
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Pharmacies &amp; Stock</span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-500 mt-1">
                {overview.totalPharmacies}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {overview.totalMedicinesStock} medicine SKUs
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Hospitals &amp; Blood Banks</span>
              <div className="text-2xl sm:text-3xl font-black text-sky-500 mt-1">
                {overview.totalHospitals + overview.totalBloodBanks}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {overview.totalBloodBanks} cold-chain banks
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase block">Active Emergencies</span>
              <div className="text-2xl sm:text-3xl font-black text-rose-500 mt-1">
                {overview.activeEmergencies}
              </div>
              <div className="text-[11px] text-rose-400 mt-1 font-semibold">
                {overview.totalEmergencies} total dispatches
              </div>
            </div>
          </div>

          {/* User distribution breakdown */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-rose-500" />
              Role Distribution
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {['PATIENT', 'PHARMACY', 'HOSPITAL', 'BLOOD_BANK', 'DONOR', 'ADMIN'].map((r) => (
                <div key={r} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{r}</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {overview.usersByRole[r] || 0}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 2. USERS & ROLES TAB ────────────────────────────────────────── */}
      {activeTab === 'USERS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by user name, email, organization..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <option value="ALL">All Roles</option>
                <option value="PATIENT">Patient</option>
                <option value="PHARMACY">Pharmacy Chemist</option>
                <option value="HOSPITAL">Hospital Facility</option>
                <option value="BLOOD_BANK">Blood Bank</option>
                <option value="DONOR">Blood Donor</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800 text-[10px]">
                  <tr>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Assigned Role</th>
                    <th className="p-3.5">Contact / Locality</th>
                    <th className="p-3.5">Organization</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900 dark:text-white">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="p-3.5">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="px-2 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                        >
                          <option value="PATIENT">PATIENT</option>
                          <option value="PHARMACY">PHARMACY</option>
                          <option value="HOSPITAL">HOSPITAL</option>
                          <option value="BLOOD_BANK">BLOOD_BANK</option>
                          <option value="DONOR">DONOR</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td className="p-3.5">
                        <div>{u.phone || '—'}</div>
                        <div className="text-[11px] text-slate-400">{u.locality || 'Metro'}</div>
                      </td>
                      <td className="p-3.5">
                        <span className="text-xs">{u.organizationName || 'Individual'}</span>
                        {u.licenseNo && (
                          <div className="text-[10px] font-mono text-emerald-400">Lic: {u.licenseNo}</div>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.isVerified
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {u.isVerified ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                          {u.isVerified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleUserVerifyToggle(u.id, u.isVerified)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                            u.isVerified
                              ? 'border-rose-500/30 text-rose-500 hover:bg-rose-500/10'
                              : 'border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10'
                          }`}
                        >
                          {u.isVerified ? 'Revoke Verification' : 'Verify Account'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── 3. FACILITIES TAB ───────────────────────────────────────────── */}
      {activeTab === 'FACILITIES' && facilities && (
        <div className="space-y-6">
          {/* Pharmacies */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Store className="w-4 h-4 text-emerald-500" />
              Verified Pharmacies ({facilities.pharmacies.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {facilities.pharmacies.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{p.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{p.address}</p>
                    <p className="text-xs text-slate-400 mt-0.5">📞 {p.phone}</p>
                  </div>
                  <button
                    onClick={() => handleFacilityVerifyToggle('pharmacy', p.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 border ${
                      p.isVerified
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    }`}
                  >
                    {p.isVerified ? '✓ Verified' : 'Unverified'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Hospitals */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-sky-500" />
              Hospitals &amp; Trauma Centers ({facilities.hospitals.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {facilities.hospitals.map((h) => (
                <div key={h.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{h.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{h.address}</p>
                    <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded mt-1 inline-block">
                      {h.type} • {h.icuBedsAvailable} ICU Beds
                    </span>
                  </div>
                  <button
                    onClick={() => handleFacilityVerifyToggle('hospital', h.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 border ${
                      h.isVerified
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    }`}
                  >
                    {h.isVerified ? '✓ Verified' : 'Unverified'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Blood Banks */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Droplet className="w-4 h-4 text-rose-500" />
              Blood Bank Centers ({facilities.bloodBanks.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {facilities.bloodBanks.map((b) => (
                <div key={b.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{b.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{b.address}</p>
                    <p className="text-xs text-rose-400 font-bold mt-1">{b.units} Blood Units Available</p>
                  </div>
                  <button
                    onClick={() => handleFacilityVerifyToggle('blood-bank', b.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 border ${
                      b.isVerified
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    }`}
                  >
                    {b.isVerified ? '✓ Verified' : 'Unverified'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 4. AUDIT LOGS TAB ───────────────────────────────────────────── */}
      {activeTab === 'AUDIT_LOGS' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-rose-500" />
              Immutable System Activity Audit Trail
            </h2>
            <span className="text-xs text-slate-400">Showing last {auditLogs.length} events</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-semibold border-b border-slate-200 dark:border-slate-800 text-[10px]">
                <tr>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Action</th>
                  <th className="p-3.5">Actor</th>
                  <th className="p-3.5">Target</th>
                  <th className="p-3.5">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                {auditLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold">{log.actorName}</div>
                      <div className="text-[10px] text-rose-500 uppercase font-semibold">{log.actorRole}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="text-slate-400 font-mono text-[11px]">{log.targetType || 'System'}</span>
                    </td>
                    <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                      {log.ipAddress || '127.0.0.1'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

