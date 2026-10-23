import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  ShieldCheck, 
  Building2, 
  User, 
  AlertCircle, 
  ArrowRight, 
  RefreshCw,
  Info,
  HeartHandshake
} from 'lucide-react';
import { useEmergency } from '../../context/EmergencyContext';
import { DonorCard } from './DonorCard';
import { BloodBankCard } from './BloodBankCard';
import { RequestBloodModal } from './RequestBloodModal';
import { type BloodGroup, BloodBankFacility, BloodDonor } from '../../types';
import { VoiceSearchButton } from '../common/VoiceSearchButton';
import { SkeletonGrid } from '../common/SkeletonLoader';

export const BloodSearch: React.FC = () => {
  const { 
    donors, 
    bloodBanks,
    selectedBloodGroup, 
    setSelectedBloodGroup, 
    userLocation, 
    setSearchRadius,
    selectedDonor,
    setSelectedDonor,
    setIsSosModalOpen,
    isRealtimeConnected
  } = useEmergency();

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'BANKS' | 'DONORS'>('ALL');

  const bloodGroups: (BloodGroup | 'ALL')[] = ['ALL', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 250);
    return () => clearTimeout(timer);
  }, [selectedBloodGroup, userLocation.radiusKm, activeTab]);

  // Filter Donors by Blood Group and Search Radius
  const filteredDonors = donors.filter((donor) => {
    const matchesGroup = selectedBloodGroup === 'ALL' || donor.bloodGroup === selectedBloodGroup;
    const matchesRadius = donor.distanceKm <= userLocation.radiusKm;
    return matchesGroup && matchesRadius;
  });

  // Filter Authorized Blood Banks by Blood Group availability and Search Radius
  const filteredBloodBanks = bloodBanks.filter((bank) => {
    const matchesGroup =
      selectedBloodGroup === 'ALL' || bank.availableBloodGroups.includes(selectedBloodGroup);
    const matchesRadius = bank.distanceKm <= userLocation.radiusKm;
    return matchesGroup && matchesRadius;
  });

  const totalResults =
    (activeTab === 'DONORS' ? 0 : filteredBloodBanks.length) +
    (activeTab === 'BANKS' ? 0 : filteredDonors.length);

  const handleBankRequest = (facility: BloodBankFacility) => {
    // Open RequestBloodModal with facility representation
    const facilityAsDonor: BloodDonor = {
      id: facility.id,
      donorCode: facility.name,
      bloodGroup: selectedBloodGroup === 'ALL' ? (facility.availableBloodGroups[0] || 'O+') : selectedBloodGroup,
      distanceKm: facility.distanceKm,
      locality: facility.address,
      lat: facility.lat,
      lng: facility.lng,
      contactNumber: facility.phone || facility.emergencyLine || '108',
      isVerified: true,
      isAvailable: true,
      lastActiveText: '24/7 Centre',
      totalDonations: 100,
      lastDonationDate: 'Today',
      responseRate: '100%',
    };
    setSelectedDonor(facilityAsDonor);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider">
            <Droplet className="w-3.5 h-3.5" /> Authorized Blood Banks & Verified Donors
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Find Nearby Blood Banks & Voluntary Donors
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Locate licensed blood storage centres, trauma reserve units, and privacy-protected voluntary blood donors sorted by proximity in Gadag, Hulkoti, and surrounding regions.
          </p>

          {/* Blood Group Picker Grid & Voice Trigger */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Select Required Blood Group:
              </label>
              <VoiceSearchButton
                onVoiceResult={(transcript) => {
                  const matched = bloodGroups.find(g => transcript.toUpperCase().includes(g));
                  if (matched) setSelectedBloodGroup(matched);
                }}
              />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
              {bloodGroups.map((group) => {
                const isSelected = selectedBloodGroup === group;
                return (
                  <button
                    key={group}
                    onClick={() => setSelectedBloodGroup(group)}
                    className={`py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all ${
                      isSelected
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/40 border-2 border-rose-400 scale-105'
                        : 'bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Radius Selector Toolbar */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs">
        
        {/* Resource Category Toggle */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === 'ALL' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>All Resources</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/40">
              {filteredBloodBanks.length + filteredDonors.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('BANKS')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === 'BANKS' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Blood Banks ({filteredBloodBanks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('DONORS')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 ${
              activeTab === 'DONORS' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Voluntary Donors ({filteredDonors.length})</span>
          </button>
        </div>

        {/* Search Radius */}
        <div className="flex items-center gap-3 ml-auto">
          <span className="text-slate-400 font-semibold">Search Radius:</span>
          <div className="flex gap-1">
            {[1, 5, 10, 25].map((r) => (
              <button
                key={r}
                onClick={() => setSearchRadius(r)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  userLocation.radiusKm === r
                    ? 'bg-rose-500 text-white shadow-md shadow-rose-500/25'
                    : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Meta & Privacy Notice */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-400 px-1 gap-2">
        <div>
          Showing <strong className="text-rose-400 text-sm">{totalResults}</strong> facilities and donors within <strong className="text-slate-200">{userLocation.radiusKm} km</strong> of {userLocation.name}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-slate-400 font-medium">
            <RefreshCw className="w-3.5 h-3.5 text-rose-500 animate-spin" style={{ animationDuration: '8s' }} />
            <span>{isRealtimeConnected ? 'Live SSE Stream Active' : 'Live Sync Active'}</span>
          </div>
        </div>
      </div>

      {/* Regulatory & Safety Notice Card */}
      <div className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-3.5 flex items-start gap-3 text-xs text-slate-400">
        <Info className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-slate-200">
            Indian National Blood Transfusion Council (NBTC) Regulatory Standards:
          </span>
          <p className="leading-relaxed text-[11px]">
            Blood issuing, serological testing, and cross-matching decisions are performed exclusively by licensed blood centres against a valid prescription. Voluntary donor coordinates are anonymized to regional zones to safeguard donor privacy.
          </p>
        </div>
      </div>

      {/* Main Results Grid */}
      {isLoading ? (
        <SkeletonGrid count={3} />
      ) : totalResults > 0 ? (
        <div className="space-y-8">
          
          {/* Section 1: Authorized Blood Banks */}
          {(activeTab === 'ALL' || activeTab === 'BANKS') && filteredBloodBanks.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-rose-500" />
                  <span>Licensed Blood Banks & Storage Centres ({filteredBloodBanks.length})</span>
                </h2>
                <span className="text-[11px] text-slate-400">Official Storage Units</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredBloodBanks.map((facility) => (
                  <BloodBankCard
                    key={facility.id}
                    facility={facility}
                    selectedBloodGroup={selectedBloodGroup}
                    onRequestAllocation={handleBankRequest}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Verified Voluntary Donors */}
          {(activeTab === 'ALL' || activeTab === 'DONORS') && filteredDonors.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-rose-400" />
                  <span>Verified Voluntary Donors ({filteredDonors.length})</span>
                </h2>
                <span className="text-[11px] text-slate-400">Anonymized Regional Contact</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredDonors.map((donor) => (
                  <DonorCard
                    key={donor.id}
                    donor={donor}
                    onRequestBlood={(d) => setSelectedDonor(d)}
                  />
                ))}
              </div>
            </div>
          )}

        </div>
      ) : (
        /* Empathetic Empty State */
        <div className="py-16 px-6 text-center rounded-2xl bg-slate-900/60 border border-slate-800/80 max-w-xl mx-auto space-y-4">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              No matching {selectedBloodGroup !== 'ALL' ? `${selectedBloodGroup} ` : ''}facilities or donors within {userLocation.radiusKm} km
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              We couldn't find active blood stock or voluntary donors within {userLocation.radiusKm} km of {userLocation.name}. Expand the regional radius or broadcast an urgent SOS.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => setSearchRadius(25)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
            >
              Expand Search Radius to 25 km
            </button>
            <button
              onClick={() => setIsSosModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-rose-600/25"
            >
              <span>Broadcast Emergency Blood SOS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {selectedDonor && (
        <RequestBloodModal
          donor={selectedDonor}
          onClose={() => setSelectedDonor(null)}
        />
      )}

    </div>
  );
};
