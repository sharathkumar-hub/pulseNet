import React, { useState, useRef, useEffect } from 'react';
import { 
  Activity, 
  Pill, 
  Droplet, 
  Map, 
  AlertTriangle, 
  Truck, 
  FileText, 
  User, 
  LogIn, 
  Building2, 
  Heart, 
  Store, 
  LayoutDashboard, 
  MoreHorizontal, 
  MapPin, 
  ChevronDown, 
  LogOut, 
  ShieldCheck,
  Bell,
  ShieldAlert
} from 'lucide-react';
import { useEmergency, NavigationTab } from '../../context/EmergencyContext';
import { useAuth } from '../../context/AuthContext';
import { NotificationPanel } from '../common/NotificationPanel';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    setIsSosModalOpen, 
    bloodOrders, 
    userLocation,
    unreadNotificationsCount 
  } = useEmergency();
  const { user, role, logout, setIsLoginModalOpen, openAadhaarModal } = useAuth();

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isNotifPanelOpen, setIsNotifPanelOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreMenuOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const activeOrder = bloodOrders[0];

  // Primary nav items — strictly tailored to each role
  const getPrimaryItems = () => {
    switch (role) {
      case 'PHARMACY':
        return [
          { id: 'PHARMACY_PORTAL' as NavigationTab, label: 'Inventory & Orders', icon: Store },
          { id: 'MEDICINE' as NavigationTab, label: 'Search Stock', icon: Pill },
        ];
      case 'HOSPITAL':
        return [
          { id: 'HOSPITAL_PORTAL' as NavigationTab, label: 'Blood Reserves', icon: Building2 },
          { id: 'BLOOD_TRACKING' as NavigationTab, label: 'Live Dispatch', icon: Truck },
          { id: 'ORDER_HISTORY' as NavigationTab, label: 'Dispatch Logs', icon: FileText },
        ];
      case 'BLOOD_BANK':
        return [
          { id: 'BLOOD_BANK_PORTAL' as NavigationTab, label: 'Blood Bank Hub', icon: Droplet },
          { id: 'BLOOD' as NavigationTab, label: 'Blood Requests', icon: Building2 },
        ];
      case 'DONOR':
        return [
          { id: 'DONOR_PORTAL' as NavigationTab, label: 'Donor Hub', icon: Heart },
          { id: 'BLOOD' as NavigationTab, label: 'Urgent Requests', icon: Droplet },
        ];
      case 'ADMIN':
        return [
          { id: 'ADMIN_PORTAL' as NavigationTab, label: 'Command Center', icon: ShieldAlert },
          { id: 'MAP' as NavigationTab, label: 'Regional Map', icon: Map },
        ];
      case 'PATIENT':
      default:
        return [
          { id: 'DASHBOARD' as NavigationTab, label: 'Dashboard', icon: LayoutDashboard },
          { id: 'MEDICINE' as NavigationTab, label: 'Medicines', icon: Pill },
          { id: 'BLOOD' as NavigationTab, label: 'Blood & Donors', icon: Droplet },
          { id: 'ORDER_HISTORY' as NavigationTab, label: 'My Orders', icon: FileText },
          { id: 'BLOOD_TRACKING' as NavigationTab, label: 'Track Dispatch', icon: Truck },
        ];
    }
  };

  // Secondary items in "More"
  const getSecondaryItems = () => {
    if (role === 'PATIENT') {
      return [
        { id: 'MAP' as NavigationTab, label: 'Map View', icon: Map },
        { id: 'DONOR_PORTAL' as NavigationTab, label: 'Become a Donor', icon: Heart },
        { id: 'ABOUT' as NavigationTab, label: 'About PulseNet', icon: Activity },
      ];
    }
    return [
      { id: 'ABOUT' as NavigationTab, label: 'About PulseNet', icon: Activity },
    ];
  };

  const primaryItems = getPrimaryItems();
  const secondaryItems = getSecondaryItems();

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#080C14]/95 backdrop-blur-md transition-colors">
        <div className="w-full px-3 sm:px-4 lg:px-6">
          <div className="flex items-center justify-between gap-2 h-14 min-w-0">

            {/* ── LOGO ── */}
            <button
              onClick={() => {
                if (role === 'PHARMACY') setActiveTab('PHARMACY_PORTAL');
                else if (role === 'HOSPITAL') setActiveTab('HOSPITAL_PORTAL');
                else if (role === 'BLOOD_BANK') setActiveTab('BLOOD_BANK_PORTAL');
                else if (role === 'DONOR') setActiveTab('DONOR_PORTAL');
                else if (role === 'ADMIN') setActiveTab('ADMIN_PORTAL');
                else setActiveTab('HOME');
              }}
              className="flex items-center gap-2 shrink-0 group"
              aria-label="PulseNet Home"
            >
              <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/40 group-hover:border-rose-500 transition-all">
                <Activity className="w-4 h-4 text-rose-500" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white dark:border-[#080C14] animate-pulse" />
              </div>
              <span className="hidden sm:block font-black text-sm tracking-tight text-slate-900 dark:text-white">
                Pulse<span className="text-rose-500">Net</span>
              </span>
            </button>

            {/* ── PRIMARY NAV (DESKTOP) ── */}
            <nav className="hidden lg:flex items-center gap-0.5 min-w-0 flex-1 mx-2">
              {primaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const hasIndicator = item.id === 'BLOOD_TRACKING' && activeOrder;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all relative min-w-0 ${
                      isActive
                        ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-rose-500' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                    {hasIndicator && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />}
                  </button>
                );
              })}

              {/* ── MORE MENU ── */}
              {secondaryItems.length > 0 && (
                <div ref={moreRef} className="relative">
                  <button
                    onClick={() => setMoreMenuOpen(!moreMenuOpen)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      moreMenuOpen ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                    <span>More</span>
                  </button>

                  {moreMenuOpen && (
                    <div className="absolute left-0 mt-2 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                      {secondaryItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setMoreMenuOpen(false); }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-left transition-colors ${
                              isActive
                                ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>

            {/* ── RIGHT ACTIONS ── */}
            <div className="flex items-center gap-1.5 shrink-0">

              {/* Location indicator */}
              <button
                onClick={() => setActiveTab('MAP')}
                className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors max-w-[140px] xl:max-w-[200px] min-w-0"
                title={`Current Location: ${userLocation.name}`}
              >
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="truncate">{userLocation.name}</span>
              </button>

              {/* Notification Bell */}
              <button
                onClick={() => setIsNotifPanelOpen(true)}
                className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="View notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute top-1 right-1 flex items-center justify-center min-w-[14px] h-[14px] px-1 text-[9px] font-black rounded-full bg-rose-500 text-white animate-pulse">
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Profile dropdown */}
              {user && (
                <div ref={profileRef} className="relative">
                  <button
                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                    aria-label="Open profile menu"
                  >
                    <div className="relative">
                      {user.avatarUrl ? (
                        <img 
                          src={user.avatarUrl} 
                          alt={user.name} 
                          className="w-7 h-7 rounded-full object-cover border border-rose-500/40 shrink-0" 
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-rose-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                          {user.name.charAt(0)}
                        </div>
                      )}
                      {user.aadhaarVerified && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[7px] border border-white dark:border-slate-900" title="Aadhaar Verified">
                          ✓
                        </span>
                      )}
                    </div>
                    <span className="hidden md:block text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[90px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="hidden md:block w-3 h-3 text-slate-400 shrink-0" />
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                        <div className="font-bold text-xs text-slate-900 dark:text-white truncate flex items-center gap-1">
                          <span>{user.name}</span>
                          {user.aadhaarVerified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-rose-500/10 text-rose-500 uppercase">
                            {role}
                          </span>
                          {user.authProvider && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase">
                              {user.authProvider}
                            </span>
                          )}
                        </div>
                        {user.abhaId && (
                          <div className="text-[10px] font-mono text-sky-500 mt-1 truncate">
                            {user.abhaId}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          if (role === 'PHARMACY') setActiveTab('PHARMACY_PORTAL');
                          else if (role === 'HOSPITAL') setActiveTab('HOSPITAL_PORTAL');
                          else if (role === 'BLOOD_BANK') setActiveTab('BLOOD_BANK_PORTAL');
                          else if (role === 'DONOR') setActiveTab('DONOR_PORTAL');
                          else if (role === 'ADMIN') setActiveTab('ADMIN_PORTAL');
                          else setActiveTab('DASHBOARD');
                          setProfileMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {role === 'PATIENT' ? 'Emergency Profile & ABHA' : 'My Dashboard'}
                      </button>

                      {!user.aadhaarVerified && (
                        <button
                          onClick={() => { openAadhaarModal(); setProfileMenuOpen(false); }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Link Aadhaar ID (e-KYC)
                        </button>
                      )}

                      <button
                        onClick={() => { setIsLoginModalOpen(true); setProfileMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <LogIn className="w-3.5 h-3.5 text-sky-400" /> Switch Role / Account
                      </button>

                      <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                      <button
                        onClick={() => { logout(); setProfileMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!user && (
                <button
                  onClick={() => setIsLoginModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
                >
                  Sign In
                </button>
              )}

              {/* ── EMERGENCY SOS — always visible for Patient ── */}
              {role === 'PATIENT' && (
                <button
                  onClick={() => setIsSosModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 transition-all active:scale-95 shrink-0"
                  aria-label="Emergency SOS"
                >
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">SOS</span>
                </button>
              )}

            </div>
          </div>
        </div>
      </header>

      {/* Notification Panel Slideout */}
      <NotificationPanel isOpen={isNotifPanelOpen} onClose={() => setIsNotifPanelOpen(false)} />
    </>
  );
};
