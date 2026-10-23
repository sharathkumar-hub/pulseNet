import React, { useState, useEffect } from 'react';
import { Eye, ChevronDown, Check } from 'lucide-react';

export type AccessibilityMode = 'standard' | 'high-contrast' | 'large-text';

export const AccessibilityControls: React.FC = () => {
  const [mode, setMode] = useState<AccessibilityMode>(() => {
    return (localStorage.getItem('pulsenet_accessibility') as AccessibilityMode) || 'standard';
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('high-contrast', 'large-text');

    if (mode === 'high-contrast') {
      root.classList.add('high-contrast');
    } else if (mode === 'large-text') {
      root.classList.add('large-text');
    }

    localStorage.setItem('pulsenet_accessibility', mode);
  }, [mode]);

  const options: { id: AccessibilityMode; label: string; desc: string }[] = [
    { id: 'standard', label: 'Standard Mode', desc: 'Default emergency UI theme' },
    { id: 'high-contrast', label: 'High Contrast Mode', desc: 'Enhanced text legibility' },
    { id: 'large-text', label: 'Large Text Mode', desc: 'Increased font sizing for readability' },
  ];

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/90 dark:bg-slate-900 border border-slate-700/80 dark:border-slate-800 text-xs font-semibold text-slate-300 dark:text-slate-200 hover:text-white transition-colors"
        title="Accessibility Settings"
      >
        <Eye className="w-3.5 h-3.5 text-sky-400" />
        <span className="text-[11px] hidden xl:inline">Accessibility</span>
        <ChevronDown className="w-3 h-3 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1 border-b border-slate-100 dark:border-slate-800">
            Display Accessibility
          </div>
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                setMode(opt.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-start justify-between text-left p-2 rounded-lg text-xs transition-colors ${
                mode === opt.id
                  ? 'bg-sky-500/10 text-sky-400 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div>
                <div className="font-semibold">{opt.label}</div>
                <div className="text-[10px] text-slate-400 font-normal">{opt.desc}</div>
              </div>
              {mode === opt.id && <Check className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
