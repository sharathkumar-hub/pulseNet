import React from 'react';
import { 
  Activity, 
  Pill, 
  Droplet, 
  Truck, 
  Map, 
  AlertCircle, 
  FileText, 
  Store, 
  Heart, 
  Building2, 
  User,
  ShieldAlert,
  LayoutDashboard
} from 'lucide-react';
import { useEmergency, NavigationTab } from '../../context/EmergencyContext';
import { useAuth } from '../../context/AuthContext';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setIsSosModalOpen } = useEmergency();
  const { role } = useAuth();

  const getMobileTabs = () => {
    switch (role) {
      case 'PHARMACY':
        return [
          { id: 'PHARMACY_PORTAL' as NavigationTab, label: 'Inventory', icon: Store },
          { id: 'MEDICINE' as NavigationTab, label: 'Search', icon: Pill },
        ];
      case 'HOSPITAL':
        return [
          { id: 'HOSPITAL_PORTAL' as NavigationTab, label: 'Reserves', icon: Building2 },
          { id: 'BLOOD_TRACKING' as NavigationTab, label: 'Dispatch', icon: Truck },
          { id: 'ORDER_HISTORY' as NavigationTab, label: 'Logs', icon: FileText },
        ];
      case 'BLOOD_BANK':
        return [
          { id: 'BLOOD_BANK_PORTAL' as NavigationTab, label: 'Blood Stocks', icon: Droplet },
          { id: 'BLOOD' as NavigationTab, label: 'Requests', icon: AlertCircle },
        ];
      case 'DONOR':
        return [
          { id: 'DONOR_PORTAL' as NavigationTab, label: 'Donor Hub', icon: Heart },
          { id: 'BLOOD' as NavigationTab, label: 'Requests', icon: Droplet },
        ];
      case 'ADMIN':
        return [
          { id: 'ADMIN_PORTAL' as NavigationTab, label: 'Command', icon: ShieldAlert },
          { id: 'MAP' as NavigationTab, label: 'Map', icon: Map },
        ];
      case 'PATIENT':
      default:
        return [
          { id: 'DASHBOARD' as NavigationTab, label: 'Dashboard', icon: LayoutDashboard },
          { id: 'MEDICINE' as NavigationTab, label: 'Medicine', icon: Pill },
          { id: 'BLOOD' as NavigationTab, label: 'Blood', icon: Droplet },
          { id: 'ORDER_HISTORY' as NavigationTab, label: 'Orders', icon: FileText },
        ];
    }
  };

  const mobileTabs = getMobileTabs();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#080C14]/95 border-t border-slate-200 dark:border-slate-800 backdrop-blur-lg px-2 py-1.5 shadow-2xl transition-colors">
      <div className="flex items-center justify-around">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center py-1 px-2 rounded-lg transition-colors ${
                isActive ? 'text-rose-500 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-rose-500 scale-110' : 'text-slate-400'}`} />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}

        {/* SOS Floating Action Trigger for Patient */}
        {role === 'PATIENT' && (
          <button
            onClick={() => setIsSosModalOpen(true)}
            className="flex flex-col items-center py-1 px-2 text-rose-500 font-bold"
          >
            <div className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-600/40">
              <AlertCircle className="w-4 h-4" />
            </div>
            <span className="text-[10px] mt-0.5 text-rose-500 font-bold">SOS</span>
          </button>
        )}
      </div>
    </div>
  );
};
