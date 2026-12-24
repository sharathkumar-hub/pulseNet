import React from 'react';
import { EmergencyProvider, useEmergency } from './context/EmergencyContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { MedicineSearch } from './components/medicine/MedicineSearch';
import { BloodSearch } from './components/blood/BloodSearch';
import { CustomMapView } from './components/map/CustomMapView';
import { PharmacyPortal } from './components/pharmacy/PharmacyPortal';
import { PharmacyDashboard } from './components/pharmacy/PharmacyDashboard';
import { BloodBankDashboard } from './components/blood/BloodBankDashboard';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { AboutPage } from './components/about/AboutPage';
import { RequestTrackerModal } from './components/emergency/RequestTrackerModal';
import { BloodOrderTracker } from './components/tracking/BloodOrderTracker';
import { OrderHistory } from './components/tracking/OrderHistory';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { OAuthModal } from './components/auth/OAuthModal';
import { AadhaarAuthModal } from './components/auth/AadhaarAuthModal';
import { PatientOrders } from './components/patient/PatientOrders';
import { PatientProfile } from './components/patient/PatientProfile';
import { DonorDashboardView } from './components/donor/DonorDashboardView';
import { HospitalDashboard } from './components/hospital/HospitalDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { TopEmergencyNotification } from './components/common/TopEmergencyNotification';

const AppContent: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    isTopNotificationVisible, 
    dismissTopNotification, 
    nearbyScanResult 
  } = useEmergency();
  const { role, isAuthenticated, isLoginModalOpen, setIsLoginModalOpen, activeAuthView } = useAuth();

  // ── MANDATORY LOGIN GATE: Unauthenticated users are routed directly to Login ──
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-slate-100 font-sans selection:bg-rose-500 selection:text-white relative overflow-hidden">
        {/* Background ambient lighting */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-rose-600/15 rounded-full blur-[140px] pointer-events-none" />
        <div className="w-full max-w-md my-auto relative z-10">
          {activeAuthView === 'LOGIN' ? (
            <LoginPage />
          ) : (
            <RegisterPage />
          )}
        </div>

        {/* Auth Provider Modals */}
        <OAuthModal />
        <AadhaarAuthModal />
      </div>
    );
  }

  const renderCurrentView = () => {
    // ── Role-Specific Primary Dashboard Views ─────────────────────────────────
    // BLOOD_BANK: their dedicated blood inventory + request management dashboard
    if (role === 'BLOOD_BANK') {
      return <BloodBankDashboard />;
    }

    // PHARMACY: their inventory management dashboard (not the patient-facing search)
    if (role === 'PHARMACY' && (activeTab === 'PHARMACY_PORTAL' || activeTab === 'DASHBOARD')) {
      return <PharmacyDashboard />;
    }

    // HOSPITAL: their blood reserves + medicine inventory dashboard
    if (role === 'HOSPITAL' && activeTab === 'PHARMACY_PORTAL') {
      return <HospitalDashboard />;
    }

    // DONOR: their donor-specific portal
    if (role === 'DONOR' && activeTab === 'DONOR_PORTAL') {
      return <DonorDashboardView />;
    }

    switch (activeTab) {
      case 'MEDICINE':
        return <MedicineSearch />;
      case 'BLOOD':
        return <BloodSearch />;
      case 'BLOOD_TRACKING':
        return <BloodOrderTracker />;
      case 'ORDER_HISTORY':
        return role === 'PATIENT' ? <PatientOrders /> : <OrderHistory />;
      case 'MAP':
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Full Regional Map &amp; Resource Grid</h1>
            <CustomMapView filterMode="ALL" />
          </div>
        );
      case 'DONOR_PORTAL':
        return <DonorDashboardView />;
      case 'PHARMACY_PORTAL':
        // For PATIENT / generic users: patient-facing pharmacy search portal
        return <PharmacyPortal />;
      case 'DASHBOARD':
        return role === 'PATIENT' ? <PatientProfile /> : <UserDashboard />;
      case 'ABOUT':
        return <AboutPage />;
      case 'HOME':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#080C14] text-slate-900 dark:text-slate-100 font-sans selection:bg-rose-500 selection:text-white transition-colors">
      {/* Top Minimal Emergency Notification */}
      <TopEmergencyNotification
        visible={isTopNotificationVisible}
        hospitalsCount={nearbyScanResult.summary.hospitalsCount}
        bloodBanksCount={nearbyScanResult.summary.bloodBanksCount}
        pharmaciesCount={nearbyScanResult.summary.pharmaciesCount}
        donorsCount={nearbyScanResult.summary.donorsCount}
        closestHelpFormatted={nearbyScanResult.summary.closestHelpFormatted}
        onDismiss={dismissTopNotification}
        onViewNearby={() => {
          dismissTopNotification();
          setActiveTab('HOME');
          setTimeout(() => {
            const nearbyEl = document.getElementById('nearby-emergency-section');
            if (nearbyEl) nearbyEl.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
      />

      <Navbar />
      
      <main className="flex-1">
        {renderCurrentView()}
      </main>

      {/* Switch Account Modal when user explicitly triggers switch */}
      {isLoginModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => { if (e.target === e.currentTarget) setIsLoginModalOpen(false); }}
        >
          <div className={`w-full mx-auto my-auto ${activeAuthView === 'LOGIN' ? 'max-w-md' : 'max-w-xl'}`}>
            {activeAuthView === 'LOGIN' ? (
              <LoginPage onClose={() => setIsLoginModalOpen(false)} />
            ) : (
              <RegisterPage onClose={() => setIsLoginModalOpen(false)} />
            )}
          </div>
        </div>
      )}

      {/* Interactive Single Sign-On OAuth Dialog (Google, GitHub, LinkedIn) */}
      <OAuthModal />

      {/* Interactive Indian Government UIDAI Aadhaar e-KYC & ABHA ID Modal */}
      <AadhaarAuthModal />

      <RequestTrackerModal />
      <Footer />
      <BottomNav />
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <EmergencyProvider>
            <AppContent />
          </EmergencyProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
