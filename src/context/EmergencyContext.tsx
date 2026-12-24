import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useRef, useCallback } from 'react';
import { 
  Pharmacy, 
  Medicine, 
  BloodDonor, 
  EmergencyRequest, 
  ActiveUserLocation, 
  StockStatus, 
  BloodGroup,
  BloodOrder,
  BloodOrderStage,
  Hospital,
  BloodBankFacility,
  UserLocationState,
  MedicineOrder,
  MedicineOrderStatus
} from '../types';
import { 
  INITIAL_HOSPITALS,
  INITIAL_BLOOD_BANKS,
  INITIAL_PHARMACIES, 
  INITIAL_MEDICINES, 
  INITIAL_DONORS, 
  INITIAL_EMERGENCY_REQUESTS,
  INITIAL_BLOOD_ORDERS,
  SAMPLE_BLOOD_PROVIDER,
  SAMPLE_DELIVERY_PARTNER,
  SAMPLE_DELIVERY_VEHICLE
} from '../data/mockData';
import { useUserLocation } from '../hooks/useUserLocation';
import { calculateHaversineDistanceKm } from '../services/distanceService';
import { scanNearbyEmergencyResources, EmergencyScanResult } from '../services/emergencyResourceService';
import { emergencyApi } from '../services/api/emergencyApi';
import { hospitalApi } from '../services/api/hospitalApi';
import { bloodBankApi } from '../services/api/bloodBankApi';
import { pharmacyApi } from '../services/api/pharmacyApi';
import { donorApi } from '../services/api/donorApi';
import { bloodOrderApi } from '../services/api/bloodOrderApi';
import { orderApi, CreateOrderPayload } from '../services/api/orderApi';
import { paymentApi } from '../services/api/paymentApi';
import { useRealtimeStream, RealtimeEventPayload } from '../hooks/useRealtimeStream';

import { notificationApi, AppNotification } from '../services/api/notificationApi';

export type NavigationTab = 
  | 'HOME' 
  | 'MEDICINE' 
  | 'BLOOD' 
  | 'MAP' 
  | 'DONOR_PORTAL' 
  | 'PHARMACY_PORTAL' 
  | 'DASHBOARD' 
  | 'ABOUT' 
  | 'EMERGENCY_SOS' 
  | 'BLOOD_TRACKING'
  | 'ORDER_HISTORY'
  | 'HOSPITAL_PORTAL'
  | 'BLOOD_BANK_PORTAL'
  | 'ADMIN_PORTAL';

interface EmergencyContextType {
  // Navigation State
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  
  // Real-time Geolocation State & Actions
  userLocation: ActiveUserLocation;
  userLocationState: UserLocationState;
  requestUserLocation: () => void;
  setSearchRadius: (radiusKm: number) => void;
  updateUserLocation: (name: string, lat: number, lng: number) => void;
  toggleGeolocation: () => void;
  searchRadiusKm: number;
  
  // Data Collections with Dynamic Distance Updates
  hospitals: Hospital[];
  bloodBanks: BloodBankFacility[];
  pharmacies: Pharmacy[];
  medicines: Medicine[];
  donors: BloodDonor[];
  emergencyRequests: EmergencyRequest[];
  bloodOrders: BloodOrder[];
  activeTrackedOrderId: string;
  setActiveTrackedOrderId: (id: string) => void;
  
  // Medicine Orders & Razorpay Payments
  medicineOrders: MedicineOrder[];
  isOrderModalOpen: boolean;
  setIsOrderModalOpen: (open: boolean) => void;
  orderingMedicine: Medicine | null;
  setOrderingMedicine: (med: Medicine | null) => void;
  placeMedicineOrder: (payload: CreateOrderPayload) => Promise<{ success: boolean; message: string; order: MedicineOrder; paymentConfig?: any }>;
  payForMedicineOrder: (order: MedicineOrder) => Promise<boolean>;
  updateMedicineOrderStatus: (orderId: string, status: MedicineOrderStatus, note?: string) => Promise<void>;
  updateBloodBankInventory: (bankId: string, bloodGroup: BloodGroup, units: number) => Promise<void>;
  isRealtimeConnected: boolean;

  // Live Emergency SOS System
  isSosModalOpen: boolean;
  setIsSosModalOpen: (open: boolean) => void;
  isEmergencySosActive: boolean;
  setIsEmergencySosActive: (active: boolean) => void;
  triggerEmergencySos: (mode?: 'ALL' | 'MEDICINE' | 'BLOOD') => Promise<void>;
  nearbyScanResult: EmergencyScanResult;

  // Top Minimal Notification
  isTopNotificationVisible: boolean;
  dismissTopNotification: () => void;
  
  // Selection States
  selectedMedicine: Medicine | null;
  setSelectedMedicine: (med: Medicine | null) => void;
  selectedPharmacy: Pharmacy | null;
  setSelectedPharmacy: (pharm: Pharmacy | null) => void;
  selectedDonor: BloodDonor | null;
  setSelectedDonor: (donor: BloodDonor | null) => void;
  
  // Reactive Actions
  addEmergencyRequest: (request: Omit<EmergencyRequest, 'id' | 'createdAt' | 'status' | 'matchedCount'>) => Promise<EmergencyRequest>;
  updateMedicineStock: (medicineId: string, newQuantity: number, newStatus: StockStatus, pharmacyId?: string, medName?: string) => Promise<void>;
  addMedicine: (medicineData: Omit<Medicine, 'id' | 'updatedMinutesAgo'>) => Promise<void> | void;
  registerDonor: (donorData: Omit<BloodDonor, 'id' | 'donorCode' | 'isVerified' | 'totalDonations' | 'responseRate'>) => Promise<BloodDonor>;
  toggleDonorAvailability: (donorId: string) => Promise<void>;
  
  // Logistics & Demo Actions
  advanceOrderStage: (orderId: string) => void;
  createNewBloodOrder: (bloodGroup: BloodGroup, units: number, patientName: string, hospitalName: string) => BloodOrder;
  
  // Search Filters State
  medicineSearchQuery: string;
  setMedicineSearchQuery: (query: string) => void;
  selectedBloodGroup: BloodGroup | 'ALL';
  setSelectedBloodGroup: (group: BloodGroup | 'ALL') => void;

  // Real-time Notifications
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const EmergencyContext = createContext<EmergencyContextType | undefined>(undefined);

export const EmergencyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('HOME');
  
  // Real-time Geolocation hook
  const locationHook = useUserLocation();
  const [searchRadiusKm, setSearchRadiusKm] = useState<number>(5);

  // MongoDB Backed Collections
  const [rawHospitals, setRawHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [rawBloodBanks, setRawBloodBanks] = useState<BloodBankFacility[]>(INITIAL_BLOOD_BANKS);
  const [rawPharmacies, setRawPharmacies] = useState<Pharmacy[]>(INITIAL_PHARMACIES);
  const [rawMedicines, setMedicines] = useState<Medicine[]>(INITIAL_MEDICINES);
  const [rawDonors, setDonors] = useState<BloodDonor[]>(INITIAL_DONORS);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyRequest[]>(INITIAL_EMERGENCY_REQUESTS);
  
  const [bloodOrders, setBloodOrders] = useState<BloodOrder[]>(INITIAL_BLOOD_ORDERS);
  const [activeTrackedOrderId, setActiveTrackedOrderId] = useState<string>('#BLD-10248');

  // Medicine Orders & Razorpay State
  const [medicineOrders, setMedicineOrders] = useState<MedicineOrder[]>([]);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState<boolean>(false);
  const [orderingMedicine, setOrderingMedicine] = useState<Medicine | null>(null);

  // Emergency SOS State
  const [isSosModalOpen, setIsSosModalOpen] = useState<boolean>(false);
  const [isEmergencySosActive, setIsEmergencySosActive] = useState<boolean>(false);
  const [sosMode, setSosMode] = useState<'ALL' | 'MEDICINE' | 'BLOOD'>('ALL');

  // Top Minimal Notification state
  const [isTopNotificationVisible, setIsTopNotificationVisible] = useState<boolean>(false);
  const hasTriggeredInitialNotification = useRef<boolean>(false);

  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [selectedDonor, setSelectedDonor] = useState<BloodDonor | null>(null);
  
  const [medicineSearchQuery, setMedicineSearchQuery] = useState<string>('');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<BloodGroup | 'ALL'>('ALL');

  // Backend Nearby Results State (queried via MongoDB $geoNear)
  const [backendScanResult, setBackendScanResult] = useState<EmergencyScanResult | null>(null);

  // Real-time Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationApi.getNotifications();
      if (res.success && res.notifications) {
        setNotifications(res.notifications);
      }
    } catch {
      // offline / not logged in
    }
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  }, []);

  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  // Real-time Event Listener via SSE
  const handleRealtimeEvent = useCallback((event: RealtimeEventPayload) => {
    switch (event.type) {
      case 'NOTIFICATION_CREATED': {
        const notif: AppNotification = event.data;
        setNotifications((prev) => {
          if (prev.some((n) => n.id === notif.id)) return prev;
          return [notif, ...prev];
        });
        break;
      }
      case 'INVENTORY_UPDATED': {
        const { pharmacyId, medicineName, newQuantity, newStatus, price, genericName, category, dosage, requiresPrescription, deleted, pharmacyName } = event.data;
        if (deleted) {
          setMedicines((prev) =>
            prev.filter(
              (m) =>
                !(
                  m.name.toLowerCase() === medicineName.toLowerCase() &&
                  (!pharmacyId || m.pharmacyId === pharmacyId)
                )
            )
          );
        } else {
          setMedicines((prev) => {
            const idx = prev.findIndex(
              (m) =>
                m.name.toLowerCase() === medicineName.toLowerCase() &&
                (!pharmacyId || m.pharmacyId === pharmacyId)
            );
            if (idx >= 0) {
              const updated = [...prev];
              updated[idx] = {
                ...updated[idx],
                stockQuantity: newQuantity,
                stockStatus: newStatus,
                price: typeof price === 'number' ? price : updated[idx].price,
                genericName: genericName || updated[idx].genericName,
                dosage: dosage || updated[idx].dosage,
                category: category || updated[idx].category,
                requiresPrescription: typeof requiresPrescription === 'boolean' ? requiresPrescription : updated[idx].requiresPrescription,
                updatedMinutesAgo: 0,
              };
              return updated;
            } else if (newQuantity > 0) {
              const newItem: Medicine = {
                id: `med-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                name: medicineName,
                genericName: genericName || medicineName,
                category: category || 'Emergency Care',
                dosage: dosage || 'Standard Dosage',
                price: price || 120,
                requiresPrescription: Boolean(requiresPrescription),
                stockQuantity: newQuantity,
                stockStatus: newStatus,
                pharmacyId: pharmacyId || '',
                pharmacyName: pharmacyName || 'Verified Local Pharmacy',
                pharmacyAddress: '',
                pharmacyPhone: '',
                pharmacyLocality: 'Central Metro',
                pharmacyOperatingHours: '24/7',
                pharmacyLat: 12.972,
                pharmacyLng: 77.606,
                updatedMinutesAgo: 0,
              };
              return [newItem, ...prev];
            }
            return prev;
          });
        }
        break;
      }
      case 'BLOOD_INVENTORY_UPDATED': {
        const { bloodBankId, bloodGroup, units, deactivated } = event.data;
        setRawBloodBanks((prev) =>
          prev.map((bb) => {
            if (bb.id === bloodBankId || (!bb.id && bloodBankId)) {
              const hasGroup = bb.availableBloodGroups.includes(bloodGroup);
              let updatedGroups = bb.availableBloodGroups;
              if (units > 0 && !hasGroup && !deactivated) {
                updatedGroups = [...updatedGroups, bloodGroup];
              } else if (units === 0 || deactivated) {
                updatedGroups = updatedGroups.filter((g) => g !== bloodGroup);
              }
              return {
                ...bb,
                availableBloodGroups: updatedGroups,
                lastUpdated: 'Live updated just now',
                updatedMinutesAgo: 0,
              };
            }
            return bb;
          })
        );
        break;
      }
      case 'ORDER_CREATED': {
        const newOrder = event.data;
        setMedicineOrders((prev) => {
          if (prev.some((o) => o.orderId === newOrder.orderNumber || o.orderId === newOrder.orderId)) {
            return prev;
          }
          return [newOrder, ...prev];
        });
        break;
      }
      case 'ORDER_STATUS_UPDATED': {
        const { orderId, orderNumber, orderStatus, paymentStatus } = event.data;
        setMedicineOrders((prev) =>
          prev.map((o) => {
            if (o.orderId === orderNumber || o.id === orderId || o._id === orderId) {
              return {
                ...o,
                orderStatus: orderStatus || o.orderStatus,
                paymentStatus: paymentStatus || o.paymentStatus,
              };
            }
            return o;
          })
        );
        setBloodOrders((prev) =>
          prev.map((o) => {
            if (o.id === orderNumber || o.orderId === orderNumber) {
              return {
                ...o,
                currentStage: orderStatus || o.currentStage,
              };
            }
            return o;
          })
        );
        break;
      }
      case 'PAYMENT_UPDATED': {
        const { orderId, orderNumber, status, razorpayPaymentId } = event.data;
        setMedicineOrders((prev) =>
          prev.map((o) => {
            if (o.orderId === orderNumber || o.id === orderId || o._id === orderId) {
              return {
                ...o,
                paymentStatus: status || o.paymentStatus,
                razorpayPaymentId: razorpayPaymentId || o.razorpayPaymentId,
              };
            }
            return o;
          })
        );
        break;
      }
      case 'EMERGENCY_REQUEST_CREATED': {
        const req = event.data;
        setEmergencyRequests((prev) => [req, ...prev]);
        break;
      }
      case 'EMERGENCY_STATUS_UPDATED': {
        const { requestId, status } = event.data;
        setEmergencyRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, status } : r))
        );
        break;
      }
      case 'DONOR_AVAILABILITY_CHANGED': {
        const { donorId, isAvailable } = event.data;
        setDonors((prev) => prev.map((d) => (d.id === donorId ? { ...d, isAvailable } : d)));
        break;
      }
      default:
        break;
    }
  }, []);

  const { isConnected: isRealtimeConnected } = useRealtimeStream(handleRealtimeEvent);

  // 1. Fetch live collections from MongoDB on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [hospRes, bbRes, pharmRes, medRes, donRes, reqRes, orderRes, medOrderRes] =
          await Promise.allSettled([
            hospitalApi.getHospitals(),
            bloodBankApi.getBloodBanks(),
            pharmacyApi.getPharmacies(),
            pharmacyApi.getAllMedicines(),
            donorApi.getDonors(),
            emergencyApi.getMyEmergencyRequests(),
            bloodOrderApi.getBloodOrders(),
            orderApi.getMyOrders(),
          ]);

        if (!active) return;

        if (hospRes.status === 'fulfilled' && hospRes.value?.hospitals?.length) {
          setRawHospitals(hospRes.value.hospitals);
        }
        if (bbRes.status === 'fulfilled' && bbRes.value?.bloodBanks?.length) {
          setRawBloodBanks(bbRes.value.bloodBanks);
        }
        if (pharmRes.status === 'fulfilled' && pharmRes.value?.pharmacies?.length) {
          setRawPharmacies(pharmRes.value.pharmacies);
        }
        if (medRes.status === 'fulfilled' && medRes.value?.medicines?.length) {
          setMedicines(medRes.value.medicines);
        }
        if (donRes.status === 'fulfilled' && donRes.value?.donors?.length) {
          setDonors(donRes.value.donors);
        }
        if (reqRes.status === 'fulfilled' && reqRes.value?.requests?.length) {
          setEmergencyRequests(reqRes.value.requests);
        }
        if (orderRes.status === 'fulfilled' && orderRes.value?.orders?.length) {
          setBloodOrders(orderRes.value.orders);
          setActiveTrackedOrderId(orderRes.value.orders[0].id);
        }
        if (medOrderRes.status === 'fulfilled' && medOrderRes.value?.orders?.length) {
          setMedicineOrders(medOrderRes.value.orders);
        }

        fetchNotifications();
      } catch (err) {
        console.warn('[PulseNet Emergency] Live collections fetch error:', err);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // 2. Debounced MongoDB Nearby Query whenever GPS position or radius changes
  useEffect(() => {
    let cancel = false;
    const timer = setTimeout(async () => {
      try {
        const res = await emergencyApi.getNearbyResources({
          latitude: locationHook.latitude,
          longitude: locationHook.longitude,
          radius: searchRadiusKm,
          type: sosMode,
          bloodGroup: selectedBloodGroup !== 'ALL' ? selectedBloodGroup : undefined,
          medicine: medicineSearchQuery || undefined,
        });

        if (!cancel && res?.success) {
          setBackendScanResult({
            summary: {
              ...res.summary,
              closestHelpDistanceKm: res.summary.closestHelpDistanceKm || (res.items?.[0]?.distanceKm ?? 0),
            },
            items: res.items,
          });

          // Show top minimal emergency notification on first detection or when significant help is found
          if (!hasTriggeredInitialNotification.current && res.summary.totalNearby > 0) {
            hasTriggeredInitialNotification.current = true;
            setIsTopNotificationVisible(true);
          }
        }
      } catch {
        // Fallback gracefully to local calculation if backend is waking up
      }
    }, 350); // 350ms debounce

    return () => {
      cancel = true;
      clearTimeout(timer);
    };
  }, [
    locationHook.latitude,
    locationHook.longitude,
    searchRadiusKm,
    sosMode,
    selectedBloodGroup,
    medicineSearchQuery,
  ]);

  // Unified user location object
  const userLocation: ActiveUserLocation = useMemo(() => ({
    name: locationHook.locationName,
    lat: locationHook.latitude,
    lng: locationHook.longitude,
    radiusKm: searchRadiusKm,
    isGps: locationHook.isGps,
  }), [locationHook.locationName, locationHook.latitude, locationHook.longitude, locationHook.isGps, searchRadiusKm]);

  // Dynamically calculate Haversine distance for raw facilities relative to current GPS
  const hospitals = useMemo(() => {
    return rawHospitals.map(h => ({
      ...h,
      distanceKm: calculateHaversineDistanceKm(locationHook.latitude, locationHook.longitude, h.lat, h.lng),
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [rawHospitals, locationHook.latitude, locationHook.longitude]);

  const bloodBanks = useMemo(() => {
    return rawBloodBanks.map(bb => ({
      ...bb,
      distanceKm: calculateHaversineDistanceKm(locationHook.latitude, locationHook.longitude, bb.lat, bb.lng),
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [rawBloodBanks, locationHook.latitude, locationHook.longitude]);

  const pharmacies = useMemo(() => {
    return rawPharmacies.map(p => ({
      ...p,
      distanceKm: calculateHaversineDistanceKm(locationHook.latitude, locationHook.longitude, p.lat, p.lng),
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [rawPharmacies, locationHook.latitude, locationHook.longitude]);

  const medicines = useMemo(() => {
    return rawMedicines.map(m => {
      const parentPharm = pharmacies.find(p => p.id === m.pharmacyId);
      return {
        ...m,
        pharmacyDistanceKm: parentPharm ? parentPharm.distanceKm : m.pharmacyDistanceKm,
      };
    });
  }, [rawMedicines, pharmacies]);

  const donors = useMemo(() => {
    return rawDonors.map(d => ({
      ...d,
      distanceKm: calculateHaversineDistanceKm(locationHook.latitude, locationHook.longitude, d.lat, d.lng),
    })).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [rawDonors, locationHook.latitude, locationHook.longitude]);

  // Continuous Nearby SOS Scan Result (prioritize MongoDB geospatial aggregation & OSM)
  const nearbyScanResult: EmergencyScanResult = useMemo(() => {
    if (backendScanResult) {
      return backendScanResult;
    }
    return scanNearbyEmergencyResources(
      hospitals,
      bloodBanks,
      pharmacies,
      medicines,
      donors,
      {
        userLat: locationHook.latitude,
        userLng: locationHook.longitude,
        radiusKm: searchRadiusKm,
        mode: sosMode,
        selectedBloodGroup,
        medicineQuery: medicineSearchQuery,
      }
    );
  }, [
    backendScanResult,
    hospitals,
    bloodBanks,
    pharmacies,
    medicines,
    donors,
    locationHook.latitude,
    locationHook.longitude,
    searchRadiusKm,
    sosMode,
    selectedBloodGroup,
    medicineSearchQuery,
  ]);

  const setSearchRadius = (radiusKm: number) => {
    setSearchRadiusKm(radiusKm);
  };

  const updateUserLocation = (name: string, lat: number, lng: number) => {
    locationHook.setManualCoordinates(lat, lng, name);
  };

  const toggleGeolocation = () => {
    locationHook.requestLocation();
  };

  const dismissTopNotification = () => {
    setIsTopNotificationVisible(false);
  };

  const triggerEmergencySos = async (mode: 'ALL' | 'MEDICINE' | 'BLOOD' = 'ALL') => {
    setSosMode(mode);
    setIsEmergencySosActive(true);
    setIsSosModalOpen(true);
    setIsTopNotificationVisible(true);

    // Refresh location instantly
    locationHook.requestLocation();

    // Persist emergency broadcast to MongoDB
    try {
      await emergencyApi.createEmergencyRequest({
        type: mode === 'ALL' ? 'GENERAL' : mode,
        patientName: 'Emergency Alert',
        hospitalName: nearbyScanResult.items.find(i => i.resourceType === 'hospital')?.name || 'Nearest Trauma Center',
        bloodGroup: selectedBloodGroup !== 'ALL' ? selectedBloodGroup : 'O+',
        medicineName: medicineSearchQuery || undefined,
        urgency: 'CRITICAL',
        contactPhone: '+91 112',
        latitude: locationHook.latitude,
        longitude: locationHook.longitude,
        locationName: locationHook.locationName,
      });
    } catch (err) {
      console.warn('[PulseNet SOS] MongoDB SOS broadcast notice:', err);
    }
  };

  const addEmergencyRequest = async (
    requestData: Omit<EmergencyRequest, 'id' | 'createdAt' | 'status' | 'matchedCount'>
  ): Promise<EmergencyRequest> => {
    let persistedReq: any = null;
    try {
      const res = await emergencyApi.createEmergencyRequest({
        type: requestData.requestType,
        patientName: requestData.patientName,
        hospitalName: requestData.hospitalName,
        bloodGroup: requestData.bloodGroup,
        unitsNeeded: requestData.unitsNeeded || 2,
        medicineName: requestData.medicineName,
        urgency: requestData.urgency,
        contactPhone: requestData.contactPhone,
        latitude: requestData.lat || locationHook.latitude,
        longitude: requestData.lng || locationHook.longitude,
        locationName: requestData.locationName || locationHook.locationName,
      });
      if (res?.request) persistedReq = res.request;
    } catch {
      // ignore
    }

    const newReq: EmergencyRequest = {
      ...requestData,
      id: persistedReq?._id || `sos-${Date.now().toString().slice(-4)}`,
      createdAt: 'Just now',
      status: 'SEARCHING',
      matchedCount: Math.max(1, nearbyScanResult.summary.totalNearby),
    };
    
    setEmergencyRequests(prev => [newReq, ...prev]);

    if (requestData.requestType === 'BLOOD') {
      createNewBloodOrder(
        requestData.bloodGroup || 'O+',
        requestData.unitsNeeded || 2,
        requestData.patientName,
        requestData.hospitalName
      );
    }

    return newReq;
  };

  const createNewBloodOrder = (
    bloodGroup: BloodGroup, 
    units: number, 
    patientName: string, 
    hospitalName: string
  ): BloodOrder => {
    const tempOrderId = `#BLD-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: BloodOrder = {
      id: tempOrderId,
      bloodGroup,
      units,
      patientName,
      hospitalName,
      urgencyPriority: 'HIGH EMERGENCY',
      currentStage: 'OUT_FOR_DELIVERY',
      provider: SAMPLE_BLOOD_PROVIDER,
      deliveryPartner: SAMPLE_DELIVERY_PARTNER,
      vehicle: SAMPLE_DELIVERY_VEHICLE,
      originLat: 12.9800,
      originLng: 77.6050,
      destLat: locationHook.latitude,
      destLng: locationHook.longitude,
      vehicleLat: 12.9750,
      vehicleLng: 77.5980,
      createdAt: 'Just now',
      estimatedDeliveryTime: 'In 18 mins',
      distanceRemainingKm: 2.8,
      activityLogs: [
        { id: 'l1', timestamp: 'Just now', title: 'Order Placed', description: `Emergency request for ${units} Units of ${bloodGroup} Blood.`, completed: true },
        { id: 'l2', timestamp: '1 min ago', title: 'Request Confirmed', description: 'City Care Blood Bank accepted reserve dispatch.', completed: true },
        { id: 'l3', timestamp: '2 mins ago', title: 'Blood Prepared', description: 'Cross-matched and sealed in cold-chain box.', completed: true },
        { id: 'l4', timestamp: '3 mins ago', title: 'Picked Up', description: 'Delivery partner Rahul Kumar picked up package.', completed: true },
        { id: 'l5', timestamp: 'En route', title: 'Out for Delivery', description: 'Partner moving with vehicle KA 01 AB 1234.', completed: true },
        { id: 'l6', timestamp: 'ETA 18m', title: 'Delivered to Hospital', description: 'Attendant signature verification pending.', completed: false }
      ]
    };

    setBloodOrders(prev => [newOrder, ...prev]);
    setActiveTrackedOrderId(tempOrderId);

    // Persist to MongoDB
    bloodOrderApi.createBloodOrder({
      bloodGroup,
      units,
      patientName,
      hospitalName,
      destLat: locationHook.latitude,
      destLng: locationHook.longitude,
    }).then(res => {
      if (res?.success && res.order) {
        setBloodOrders(prev => prev.map(o => o.id === tempOrderId ? res.order : o));
        setActiveTrackedOrderId(res.order.id);
      }
    }).catch(err => {
      console.warn('[PulseNet Blood Order] MongoDB order creation notice:', err);
    });

    return newOrder;
  };

  const advanceOrderStage = (orderId: string) => {
    const stages: BloodOrderStage[] = ['PLACED', 'CONFIRMED', 'PREPARED', 'PICKED_UP', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    setBloodOrders(prev => prev.map(order => {
      if (order.id === orderId) {
        const currentIndex = stages.indexOf(order.currentStage);
        const nextIndex = Math.min(stages.length - 1, currentIndex + 1);
        const nextStage = stages[nextIndex];

        return {
          ...order,
          currentStage: nextStage,
          distanceRemainingKm: nextStage === 'DELIVERED' ? 0 : Math.max(0.5, order.distanceRemainingKm - 1.2),
          activityLogs: order.activityLogs.map((log, idx) => {
            if (idx <= nextIndex) {
              return { ...log, completed: true };
            }
            return log;
          })
        };
      }
      return order;
    }));

    // Persist stage transition to MongoDB
    bloodOrderApi.advanceOrderStage(orderId).catch(err => {
      console.warn('[PulseNet Blood Order] MongoDB stage advance notice:', err);
    });
  };

  const updateMedicineStock = async (
    medicineId: string, 
    newQuantity: number, 
    newStatus: StockStatus,
    pharmacyId?: string,
    medName?: string
  ) => {
    // 1. Optimistic local update
    setMedicines(prev => prev.map(med => {
      if (med.id === medicineId || (medName && med.name === medName)) {
        return {
          ...med,
          stockQuantity: newQuantity,
          stockStatus: newStatus,
          updatedMinutesAgo: 0,
        };
      }
      return med;
    }));

    // 2. Persist to MongoDB
    if (pharmacyId && medName) {
      try {
        await pharmacyApi.updatePharmacyInventory(pharmacyId, {
          medicineName: medName,
          quantity: newQuantity,
          stockStatus: newStatus,
        });
      } catch (err) {
        console.warn('[PulseNet Medicine Update] MongoDB inventory update notice:', err);
      }
    }
  };

  const addMedicine = async (medicineData: Omit<Medicine, 'id' | 'updatedMinutesAgo'>) => {
    const newMed: Medicine = {
      ...medicineData,
      id: `med-${Date.now().toString().slice(-4)}`,
      updatedMinutesAgo: 0,
    };
    setMedicines(prev => [newMed, ...prev]);

    // Persist new inventory item to MongoDB
    if (medicineData.pharmacyId) {
      try {
        await pharmacyApi.updatePharmacyInventory(medicineData.pharmacyId, {
          medicineName: medicineData.name,
          genericName: medicineData.genericName,
          category: medicineData.category,
          price: medicineData.price,
          quantity: medicineData.stockQuantity,
          stockStatus: medicineData.stockStatus,
        });
      } catch (err) {
        console.warn('[PulseNet Add Medicine] MongoDB persistence notice:', err);
      }
    }
  };

  const registerDonor = async (
    donorData: Omit<BloodDonor, 'id' | 'donorCode' | 'isVerified' | 'totalDonations' | 'responseRate'>
  ): Promise<BloodDonor> => {
    let savedDonorCode = `V-DONOR-${Math.floor(100 + Math.random() * 900)}`;

    try {
      const res = await donorApi.registerDonor({
        bloodGroup: donorData.bloodGroup,
        serviceArea: donorData.locality,
        contactNumber: donorData.contactNumber,
        latitude: donorData.lat,
        longitude: donorData.lng,
      });
      if (res?.donor?.donorCode) savedDonorCode = res.donor.donorCode;
    } catch {
      // ignore
    }

    const newDonor: BloodDonor = {
      ...donorData,
      id: `donor-${Date.now().toString().slice(-4)}`,
      donorCode: savedDonorCode,
      isVerified: true,
      totalDonations: 1,
      responseRate: '100% fast response',
    };
    setDonors(prev => [newDonor, ...prev]);
    return newDonor;
  };

  const toggleDonorAvailability = async (donorId: string) => {
    setDonors(prev => prev.map(d => {
      if (d.id === donorId) {
        return {
          ...d,
          isAvailable: !d.isAvailable,
          lastActiveText: !d.isAvailable ? 'Active just now' : 'Status updated just now',
        };
      }
      return d;
    }));

    donorApi.toggleAvailability(donorId).catch(() => {});
  };

  const placeMedicineOrder = async (payload: CreateOrderPayload) => {
    const res = await orderApi.createOrder(payload);
    if (res.success && res.order) {
      setMedicineOrders((prev) => [res.order, ...prev]);
    }
    return res;
  };

  const payForMedicineOrder = async (order: MedicineOrder): Promise<boolean> => {
    try {
      const orderId = order._id || order.id || '';
      const orderRes = await paymentApi.createPaymentOrder(orderId);

      if (!orderRes.configured || !orderRes.keyId || !orderRes.razorpayOrderId) {
        console.warn('[PulseNet Razorpay] Gateway credentials not configured in backend/.env');
        return false;
      }

      await paymentApi.openCheckout({
        keyId: orderRes.keyId,
        razorpayOrderId: orderRes.razorpayOrderId,
        amountPaise: orderRes.amountPaise || Math.round(order.totalAmount * 100),
        currency: orderRes.currency || 'INR',
        orderNumber: order.orderId,
        customerName: order.patientName,
        customerPhone: order.patientPhone,
        onSuccess: async (verifyPayload) => {
          const verifyRes = await paymentApi.verifyPayment(verifyPayload);
          if (verifyRes.success && verifyRes.verified) {
            setMedicineOrders((prev) =>
              prev.map((o) => {
                if (o.orderId === order.orderId || o.id === orderId || o._id === orderId) {
                  return {
                    ...o,
                    paymentStatus: 'PAID',
                    orderStatus: 'CONFIRMED',
                    razorpayPaymentId: verifyPayload.razorpayPaymentId,
                  };
                }
                return o;
              })
            );
          }
        },
      });

      return true;
    } catch (err) {
      console.error('[PulseNet Razorpay] Checkout error:', err);
      return false;
    }
  };

  const updateMedicineOrderStatus = async (
    orderId: string,
    status: MedicineOrderStatus,
    note?: string
  ) => {
    setMedicineOrders((prev) =>
      prev.map((o) => {
        if (o.orderId === orderId || o.id === orderId || o._id === orderId) {
          return { ...o, orderStatus: status };
        }
        return o;
      })
    );

    await orderApi.updateOrderStatus(orderId, status, note).catch((err) => {
      console.warn('[PulseNet Order] Status update notice:', err);
    });
  };

  const updateBloodBankInventory = async (
    bankId: string,
    bloodGroup: BloodGroup,
    units: number
  ) => {
    setRawBloodBanks((prev) =>
      prev.map((b) => {
        if (b.id === bankId) {
          return {
            ...b,
            lastUpdated: 'Live updated just now',
            updatedMinutesAgo: 0,
          };
        }
        return b;
      })
    );

    await bloodBankApi.updateBloodInventory(bankId, bloodGroup, units).catch((err: any) => {
      console.warn('[PulseNet Blood Bank] Inventory update notice:', err);
    });
  };

  return (
    <EmergencyContext.Provider value={{
      activeTab,
      setActiveTab,
      userLocation,
      userLocationState: locationHook,
      requestUserLocation: locationHook.requestLocation,
      setSearchRadius,
      updateUserLocation,
      toggleGeolocation,
      searchRadiusKm,
      hospitals,
      bloodBanks,
      pharmacies,
      medicines,
      donors,
      emergencyRequests,
      bloodOrders,
      activeTrackedOrderId,
      setActiveTrackedOrderId,
      medicineOrders,
      isOrderModalOpen,
      setIsOrderModalOpen,
      orderingMedicine,
      setOrderingMedicine,
      placeMedicineOrder,
      payForMedicineOrder,
      updateMedicineOrderStatus,
      updateBloodBankInventory,
      isRealtimeConnected,
      isSosModalOpen,
      setIsSosModalOpen,
      isEmergencySosActive,
      setIsEmergencySosActive,
      triggerEmergencySos,
      nearbyScanResult,
      isTopNotificationVisible,
      dismissTopNotification,
      selectedMedicine,
      setSelectedMedicine,
      selectedPharmacy,
      setSelectedPharmacy,
      selectedDonor,
      setSelectedDonor,
      addEmergencyRequest,
      updateMedicineStock,
      addMedicine,
      registerDonor,
      toggleDonorAvailability,
      advanceOrderStage,
      createNewBloodOrder,
      medicineSearchQuery,
      setMedicineSearchQuery,
      selectedBloodGroup,
      setSelectedBloodGroup,
      notifications,
      unreadNotificationsCount,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
    }}>
      {children}
    </EmergencyContext.Provider>
  );
};

export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
};
