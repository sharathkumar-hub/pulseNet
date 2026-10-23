import React from 'react';
import { Activity, ShieldCheck, Zap, Heart, Database, Radio, Code2, Layers, CheckCircle2, ArrowRight } from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';

export const AboutPage: React.FC = () => {
  const { setActiveTab } = useEmergency();

  return (
    <div className="space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Hero Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-extrabold uppercase tracking-wider">
          <Activity className="w-4 h-4" /> CSE Final-Year Capstone Project
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Smart Emergency Healthcare Assistance System
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          Combining medicine availability discovery and verified blood donor response into a single, high-speed emergency platform.
        </p>
      </div>

      {/* Storytelling Pipeline: Problem -> Idea -> Solution -> Goal */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Box 1 */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-black">
            01
          </div>
          <h3 className="font-extrabold text-white text-base">The Problem</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            During medical emergencies, every minute spent making random phone calls or visiting multiple pharmacies increases risk and uncertainty.
          </p>
        </div>

        {/* Box 2 */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-black">
            02
          </div>
          <h3 className="font-extrabold text-white text-base">The Idea</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Connect regional pharmacies and verified blood donors into a unified, real-time emergency node signal network.
          </p>
        </div>

        {/* Box 3 */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black">
            03
          </div>
          <h3 className="font-extrabold text-white text-base">The Solution</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            One emergency-focused platform with instant search, live stock timestamps, donor privacy, and map navigation.
          </p>
        </div>

        {/* Box 4 */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-black">
            04
          </div>
          <h3 className="font-extrabold text-white text-base">The Goal</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Dramatically reduce search time and eliminate friction when critical healthcare resources are needed most.
          </p>
        </div>

      </div>

      {/* Tech Stack & System Architecture */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-rose-500" />
          <span>System Architecture & Technologies</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-bold text-emerald-400 flex items-center gap-1.5 text-sm">
              <Code2 className="w-4 h-4" /> Frontend Architecture
            </div>
            <p className="text-slate-400 leading-relaxed">
              React 18 + TypeScript + Vite + Tailwind CSS. Reactive state management via Context API for instant real-time inventory and donor updates.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-bold text-sky-400 flex items-center gap-1.5 text-sm">
              <Database className="w-4 h-4" /> Mock Data & API Layer
            </div>
            <p className="text-slate-400 leading-relaxed">
              Modular service layer mapping entities (Pharmacy, Medicine, BloodDonor, EmergencyRequest) cleanly for REST/GraphQL backend integration.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-bold text-rose-400 flex items-center gap-1.5 text-sm">
              <Radio className="w-4 h-4" /> Signal & Map Grid
            </div>
            <p className="text-slate-400 leading-relaxed">
              Custom Canvas/SVG node signal visualizer rendering patient-to-resource connection lines and real-time distance vectors.
            </p>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="text-center space-y-4 pt-4">
        <button
          onClick={() => setActiveTab('HOME')}
          className="py-3 px-8 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs inline-flex items-center gap-2 shadow-xl shadow-rose-600/30 transition-all"
        >
          <span>Try Emergency Help Demo</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
