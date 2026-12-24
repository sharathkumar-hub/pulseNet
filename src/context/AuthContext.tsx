import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthProviderType } from '../types';
import { authApi } from '../services/api/authApi';
import { identityApi } from '../services/api/identityApi';

export type UserRole = 'PATIENT' | 'PHARMACY' | 'DONOR' | 'HOSPITAL' | 'BLOOD_BANK' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  locality?: string;
  bloodGroup?: string;
  organizationName?: string;
  licenseNo?: string;
  authProvider?: AuthProviderType | string;
  avatarUrl?: string;
  isVerified?: boolean;
  aadhaarVerified?: boolean;
  aadhaarNumber?: string;
  abhaId?: string;
  careOf?: string;
  dob?: string;
  gender?: string;
  address?: string;
  state?: string;
  pincode?: string;
  aadhaarVerificationDate?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, roleInput?: UserRole, password?: string) => Promise<{ success: boolean; message?: string; role?: UserRole }>;
  register: (data: {
    name: string;
    email: string;
    password?: string;
    role: UserRole;
    phone?: string;
    locality?: string;
    bloodGroup?: string;
    organizationName?: string;
    licenseNo?: string;
  }) => Promise<{ success: boolean; message?: string; role?: UserRole }>;
  updateProfile: (data: {
    name?: string;
    phone?: string;
    locality?: string;
    bloodGroup?: string;
    organizationName?: string;
    licenseNo?: string;
  }) => Promise<{ success: boolean; message?: string }>;
  loginWithOAuth: (provider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN', customRole?: UserRole) => Promise<void>;
  logout: () => void;
  unlinkAadhaar?: () => void;
  isLoginModalOpen: boolean;
  setIsLoginModalOpen: (open: boolean) => void;
  activeAuthView: 'LOGIN' | 'REGISTER';
  setActiveAuthView: (view: 'LOGIN' | 'REGISTER') => void;
  // OAuth modal state
  isOAuthModalOpen: boolean;
  setIsOAuthModalOpen: (open: boolean) => void;
  oAuthProvider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN' | null;
  openOAuthModal: (provider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN') => void;
  oAuthNotice: string | null;
  setOAuthNotice: (notice: string | null) => void;
  // Aadhaar modal state
  isAadhaarModalOpen: boolean;
  setIsAadhaarModalOpen: (open: boolean) => void;
  openAadhaarModal: () => void;
  identityStatus: { configured: boolean; message: string };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [activeAuthView, setActiveAuthView] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // OAuth modal & notices
  const [isOAuthModalOpen, setIsOAuthModalOpen] = useState(false);
  const [oAuthProvider, setOAuthProvider] = useState<'GOOGLE' | 'GITHUB' | 'LINKEDIN' | null>(null);
  const [oAuthNotice, setOAuthNotice] = useState<string | null>(null);

  // Aadhaar / KYC modal & status
  const [isAadhaarModalOpen, setIsAadhaarModalOpen] = useState(false);
  const [identityStatus, setIdentityStatus] = useState<{ configured: boolean; message: string }>({
    configured: false,
    message: 'Checking identity verification service...',
  });

  // Verify session with MongoDB on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await authApi.getMe();
        if (mounted && res.authenticated && res.user) {
          setUser({
            id: res.user.id,
            name: res.user.name,
            email: res.user.email,
            role: res.user.role as UserRole,
            phone: res.user.phone,
            avatarUrl: res.user.avatar,
            locality: res.user.locality || 'Central Metro Area',
            bloodGroup: res.user.bloodGroup || 'O+',
            organizationName: res.user.organizationName,
            licenseNo: res.user.licenseNo,
            authProvider: res.user.authProvider || 'LOCAL',
            isVerified: res.user.isVerified,
          });
        }
      } catch (err) {
        console.warn('[PulseNet Auth] Session check failed:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    // Check identity provider configuration
    identityApi.getStatus().then((status) => {
      if (mounted) setIdentityStatus(status);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const role: UserRole = user?.role || 'PATIENT';
  const isAuthenticated = !!user;

  const login = async (
    email: string,
    roleInput: UserRole = 'PATIENT',
    password?: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (!password) {
      return { success: false, message: 'Password is required.' };
    }
    try {
      const res = await authApi.login({
        email,
        password,
        role: roleInput,
      });

      if (res.success && res.user) {
        setUser({
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
          role: res.user.role as UserRole,
          phone: res.user.phone,
          avatarUrl: res.user.avatar,
          locality: res.user.locality || 'Central Metro Area',
          bloodGroup: res.user.bloodGroup || 'O+',
          organizationName: res.user.organizationName,
          licenseNo: res.user.licenseNo,
          authProvider: res.user.authProvider || 'LOCAL',
          isVerified: res.user.isVerified,
        });
        setIsLoginModalOpen(false);
        return { success: true, role: res.user.role as UserRole };
      }
      return { success: false, message: res.message || 'Login failed.' };
    } catch (err: any) {
      // Surface role-mismatch messages clearly (backend returns 403 with actualRole)
      const msg = err.message || 'Login error.';
      return { success: false, message: msg };
    }
  };

  const register = async (data: {
    name: string;
    email: string;
    password?: string;
    role: UserRole;
    phone?: string;
    locality?: string;
    bloodGroup?: string;
    organizationName?: string;
    licenseNo?: string;
  }): Promise<{ success: boolean; message?: string }> => {
    if (!data.password) {
      return { success: false, message: 'Password is required.' };
    }
    try {
      const res = await authApi.register(data);

      if (res.success && res.user) {
        setUser({
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
          role: res.user.role as UserRole,
          phone: res.user.phone,
          avatarUrl: res.user.avatar,
          locality: res.user.locality || 'Central Metro Area',
          bloodGroup: res.user.bloodGroup || 'O+',
          organizationName: res.user.organizationName,
          licenseNo: res.user.licenseNo,
          authProvider: 'LOCAL',
          isVerified: res.user.isVerified,
        });
        setIsLoginModalOpen(false);
        return { success: true, role: res.user.role as UserRole };
      }
      return { success: false, message: res.message || 'Registration failed.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Registration error.' };
    }
  };

  const updateProfile = async (data: {
    name?: string;
    phone?: string;
    locality?: string;
    bloodGroup?: string;
    organizationName?: string;
    licenseNo?: string;
  }): Promise<{ success: boolean; message?: string }> => {
    try {
      const res = await authApi.updateProfile(data);
      if (res.success && res.user) {
        setUser((prev) => (prev ? {
          ...prev,
          name: res.user!.name || prev.name,
          phone: res.user!.phone !== undefined ? res.user!.phone : prev.phone,
          locality: res.user!.locality || prev.locality,
          bloodGroup: res.user!.bloodGroup || prev.bloodGroup,
          organizationName: res.user!.organizationName || prev.organizationName,
          licenseNo: res.user!.licenseNo || prev.licenseNo,
        } : null));
        return { success: true };
      }
      return { success: false, message: res.message || 'Profile update failed.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Profile update error.' };
    }
  };

  const openOAuthModal = async (provider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN') => {
    setOAuthProvider(provider);
    setIsOAuthModalOpen(true);
    setOAuthNotice(null);

    try {
      const statusRes = await authApi.getOAuthStatus();
      const providerKey = provider.toLowerCase();
      const info = statusRes?.providers?.[providerKey];

      if (!info || !info.configured) {
        setOAuthNotice(
          `${provider} OAuth is not configured yet in backend/.env. Please configure ${provider}_CLIENT_ID and ${provider}_CLIENT_SECRET to enable direct single sign-on.`
        );
      }
    } catch {
      setOAuthNotice(`Unable to verify ${provider} OAuth gateway configuration.`);
    }
  };

  const loginWithOAuth = async (
    provider: 'GOOGLE' | 'GITHUB' | 'LINKEDIN',
    customRole: UserRole = 'PATIENT'
  ) => {
    const statusRes = await authApi.getOAuthStatus().catch(() => null);
    const providerKey = provider.toLowerCase();
    const info = statusRes?.providers?.[providerKey];

    if (info && info.configured && info.loginUrl) {
      // Redirect to real OAuth gateway
      window.location.href = info.loginUrl;
    } else {
      setOAuthNotice(
        `${provider} OAuth requires client credentials in backend/.env. Use local email/password registration to create an active authenticated account.`
      );
    }
  };

  const openAadhaarModal = () => {
    setIsAadhaarModalOpen(true);
  };

  const unlinkAadhaar = () => {
    if (user) {
      setUser({
        ...user,
        aadhaarVerified: false,
        aadhaarNumber: undefined,
        abhaId: undefined,
      });
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isLoading,
        login,
        register,
        updateProfile,
        loginWithOAuth,
        logout,
        unlinkAadhaar,
        isLoginModalOpen,
        setIsLoginModalOpen,
        activeAuthView,
        setActiveAuthView,
        isOAuthModalOpen,
        setIsOAuthModalOpen,
        oAuthProvider,
        openOAuthModal,
        oAuthNotice,
        setOAuthNotice,
        isAadhaarModalOpen,
        setIsAadhaarModalOpen,
        openAadhaarModal,
        identityStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
