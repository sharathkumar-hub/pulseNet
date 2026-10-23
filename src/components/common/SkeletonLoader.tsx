import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div className="p-5 rounded-2xl bg-slate-900/60 dark:bg-slate-900 border border-slate-800 animate-pulse space-y-4">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="w-20 h-4 bg-slate-800 rounded" />
          <div className="w-40 h-5 bg-slate-800 rounded" />
          <div className="w-28 h-3 bg-slate-800/80 rounded" />
        </div>
        <div className="w-16 h-6 bg-slate-800 rounded-full" />
      </div>

      <div className="w-full h-10 bg-slate-950/80 rounded-xl" />

      <div className="space-y-2 pt-2 border-t border-slate-800">
        <div className="w-3/4 h-3 bg-slate-800 rounded" />
        <div className="w-1/2 h-3 bg-slate-800/80 rounded" />
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2">
        <div className="h-9 bg-slate-800 rounded-xl" />
        <div className="h-9 bg-slate-800 rounded-xl" />
      </div>
    </div>
  );
};

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};
