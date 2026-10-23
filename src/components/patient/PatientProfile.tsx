import React from 'react';
import { 
  User, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Moon, 
  Sun, 
  Eye, 
  LogOut, 
  Settings, 
  Bell,
  Sparkles,
  CheckCircle2,
  Lock,
  HeartPulse
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { AccessibilityControls } from '../common/AccessibilityControls';
import { AadhaarCardView } from '../auth/AadhaarCardView';

export const PatientProfile: React.FC = () => {
  const { user, logout, openAadhaarModal, updateProfile } = useAuth();
  const { theme } = useTheme();

  const [isEditingProfile, setIsEditingProfile] = React.useState(false);
  const [editName, setEditName] = React.useState(user?.name || '');
  const [editPhone, setEditPhone] = React.useState(user?.phone || '');
  const [editBloodGroup, setEditBloodGroup] = React.useState(user?.bloodGroup || 'O+');
  const [editLocality, setEditLocality] = React.useState(user?.locality || '');
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditPhone(user.phone || '');
      setEditBloodGroup(user.bloodGroup || 'O+');
      setEditLocality(user.locality || '');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (updateProfile) {
        await updateProfile({
          name: editName,
          phone: editPhone,
          bloodGroup: editBloodGroup,
          locality: editLocality
        });
      }
      setIsEditingProfile(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Profile Header Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/30 border border-slate-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-rose-500/40 shadow-md"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-rose-600/20 border border-rose-500/40 text-rose-500 flex items-center justify-center font-bold text-2xl">
                <User className="w-8 h-8 text-rose-500" />
              </div>
            )}
            {user?.aadhaarVerified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center border-2 border-slate-900 text-xs" title="Aadhaar Verified">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-white">{user?.name || 'Arun Mehta'}</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 uppercase border border-rose-500/30">
                {user?.role || 'PATIENT'}
              </span>
              {user?.authProvider && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 uppercase">
                  via {user.authProvider}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <span>{user?.email || 'patient@pulsenet.org'}</span>
              <span>•</span>
              <span>{user?.locality}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={logout}
            className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-colors border border-slate-700"
          >
            <LogOut className="w-4 h-4 text-rose-400" /> Logout
          </button>
        </div>
      </div>

      {/* Official Government UIDAI Aadhaar & ABHA Health Card Component */}
      <AadhaarCardView />

      {/* Emergency Medical ID Card */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-400" /> Digital Emergency Medical ID
          </h2>
          <button
            onClick={() => setIsEditingProfile(true)}
            className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 py-1 px-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 transition-colors"
          >
            Edit Profile Data
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Blood Group</span>
            <span className="font-extrabold text-rose-400 text-base">{user?.bloodGroup || 'O+'}</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Emergency Contact</span>
            <span className="font-bold text-slate-200 text-sm">{user?.phone || '+91 98765 00000'}</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <span className="text-slate-500 block text-[10px] uppercase font-bold">Emergency Region</span>
            <span className="font-bold text-slate-200 text-sm">{user?.locality || 'Central Metro Area'}</span>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-extrabold text-white text-base">Update Medical Profile</h3>
              <button onClick={() => setIsEditingProfile(false)} className="text-slate-400 hover:text-white p-1">
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Full Name:</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Phone Number:</label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Blood Group:</label>
                  <select
                    value={editBloodGroup}
                    onChange={(e) => setEditBloodGroup(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-rose-400 font-bold"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Emergency Region:</label>
                  <input
                    type="text"
                    value={editLocality}
                    onChange={(e) => setEditLocality(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3 mt-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                {isSaving ? 'Saving to MongoDB...' : 'Save Changes to MongoDB'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Settings & Preferences Section */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6 shadow-xl">
        <h2 className="text-sm font-extrabold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Settings className="w-4 h-4 text-rose-500" /> Account Settings & Preferences
        </h2>

        {/* Theme Settings */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-rose-400" /> Theme Appearance
            </div>
            <p className="text-slate-400 text-[11px] mt-0.5">Switch between Light Mode, Dark Mode, or System default.</p>
          </div>
          <ThemeSwitcher />
        </div>

        {/* Accessibility Settings */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-400" /> Display Accessibility
            </div>
            <p className="text-slate-400 text-[11px] mt-0.5">Toggle High Contrast or Large Text mode for emergency situations.</p>
          </div>
          <AccessibilityControls />
        </div>

        {/* Notification Preferences */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
          <div>
            <div className="font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-400" /> Emergency Notifications
            </div>
            <p className="text-slate-400 text-[11px] mt-0.5">Receive SMS & app alerts for active order status updates.</p>
          </div>
          <input type="checkbox" defaultChecked className="w-4 h-4 accent-rose-600 rounded" />
        </div>

      </div>

    </div>
  );
};
