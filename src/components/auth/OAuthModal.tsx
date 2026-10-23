import React, { useState, useEffect } from 'react';
import { X, Shield, Lock, AlertCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../services/api/authApi';

export const OAuthModal: React.FC = () => {
  const { 
    isOAuthModalOpen, 
    setIsOAuthModalOpen, 
    oAuthProvider,
    oAuthNotice,
    setOAuthNotice
  } = useAuth();

  const [providerConfig, setProviderConfig] = useState<{
    configured: boolean;
    name: string;
    loginUrl: string | null;
    hint: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOAuthModalOpen || !oAuthProvider) return;

    let active = true;
    setLoading(true);

    authApi.getOAuthStatus()
      .then((res) => {
        if (!active) return;
        const key = oAuthProvider.toLowerCase();
        const conf = res?.providers?.[key];
        if (conf) {
          setProviderConfig(conf);
          if (!conf.configured) {
            setOAuthNotice(
              `${oAuthProvider} OAuth is currently not configured in backend/.env. To enable real ${oAuthProvider} authentication, provide ${oAuthProvider}_CLIENT_ID and ${oAuthProvider}_CLIENT_SECRET.`
            );
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setOAuthNotice(`Unable to connect to OAuth status endpoint.`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOAuthModalOpen, oAuthProvider]);

  if (!isOAuthModalOpen || !oAuthProvider) return null;

  const handleClose = () => {
    setIsOAuthModalOpen(false);
    setOAuthNotice(null);
  };

  const handleRedirect = () => {
    if (providerConfig?.configured && providerConfig.loginUrl) {
      const backendBase = import.meta.env.VITE_API_URL
        ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')
        : 'http://localhost:5000';
      window.location.href = `${backendBase}${providerConfig.loginUrl}`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div 
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header bar */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-600/20 border border-rose-500/30 text-rose-500 flex items-center justify-center font-black text-xs">
              {oAuthProvider.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                {oAuthProvider} OAuth 2.0 / OpenID Connect
              </h3>
              <p className="text-[10px] text-slate-400">Official Provider Authentication Gateway</p>
            </div>
          </div>

          <button 
            onClick={handleClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {loading ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-8 h-8 rounded-full border-2 border-rose-500 border-t-transparent animate-spin mx-auto" />
              <p className="text-xs text-slate-400">Checking OAuth gateway configuration...</p>
            </div>
          ) : providerConfig?.configured ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>OAuth Provider Connected</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  You will now be redirected to {oAuthProvider}'s official consent screen.
                </p>
              </div>

              <div className="space-y-2 text-xs bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-rose-500" /> Required Permissions:
                </span>
                <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400 pl-4 list-disc">
                  <li>Verify your verified email address</li>
                  <li>Extract display name for emergency identification</li>
                </ul>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRedirect}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/30 flex items-center justify-center gap-1.5"
                >
                  <span>Continue to {oAuthProvider}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-2">
                <div className="font-bold text-amber-500 flex items-center gap-1.5 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Configuration Required</span>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">
                  Real {oAuthProvider} Single Sign-On requires official API client credentials.
                </p>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300">
                  <div>{oAuthProvider}_CLIENT_ID=your_client_id</div>
                  <div>{oAuthProvider}_CLIENT_SECRET=your_client_secret</div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Add these keys to <code className="text-rose-400 font-semibold">backend/.env</code> to activate live {oAuthProvider} authentication.
                </p>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
                >
                  Use Standard Email / Password Sign In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
