import React from 'react';
import { StockStatus } from '../../types';

interface BadgeProps {
  status: StockStatus | 'VERIFIED' | 'CRITICAL' | 'HIGH' | 'MEDIUM';
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'md', showPulse = true }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-semibold',
    lg: 'px-3 py-1.5 text-sm font-semibold',
  };

  const getStatusStyles = () => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'LIMITED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'URGENT':
      case 'CRITICAL':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/40 animate-pulse';
      case 'HIGH':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/40';
      case 'MEDIUM':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'VERIFIED':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'UNAVAILABLE':
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const getDotColor = () => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-400';
      case 'LIMITED':
        return 'bg-amber-400';
      case 'URGENT':
      case 'CRITICAL':
        return 'bg-rose-400';
      case 'HIGH':
        return 'bg-amber-400';
      case 'MEDIUM':
        return 'bg-blue-400';
      case 'VERIFIED':
        return 'bg-sky-400';
      case 'UNAVAILABLE':
      default:
        return 'bg-slate-500';
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${sizeClasses[size]} ${getStatusStyles()}`}
    >
      {showPulse && (
        <span className="relative flex h-2 w-2">
          {(status === 'AVAILABLE' || status === 'URGENT' || status === 'CRITICAL') && (
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${getDotColor()}`} />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${getDotColor()}`} />
        </span>
      )}
      <span>{status}</span>
    </span>
  );
};
