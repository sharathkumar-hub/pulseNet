import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Hospital } from '../models/Hospital.js';
import { BloodBank } from '../models/BloodBank.js';
import { Pharmacy } from '../models/Pharmacy.js';
import { Medicine } from '../models/Medicine.js';
import { Inventory } from '../models/Inventory.js';
import { Donor } from '../models/Donor.js';
import { EmergencyRequest } from '../models/EmergencyRequest.js';
import { BloodOrder } from '../models/BloodOrder.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';

dotenv.config();

export async function seedDatabase(): Promise<void> {
  console.log('[PulseNet Seed] Populating MongoDB with initial healthcare records...');

  // 1. Clear existing collections if allowed
  try {
    await User.deleteMany({});
    await Hospital.deleteMany({});
    await BloodBank.deleteMany({});
    await Pharmacy.deleteMany({});
    await Medicine.deleteMany({});
    await Inventory.deleteMany({});
    await Donor.deleteMany({});
    await EmergencyRequest.deleteMany({});
    await BloodOrder.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});
  } catch (clearErr: any) {
    console.warn('[PulseNet Seed] Notice while clearing collections:', clearErr.message);
  }

  // 2. Insert Standard Accounts (passwords hashed automatically by UserSchema pre-save)
  console.log('[PulseNet Seed] Inserting initial user accounts...');
  const patientUser = new User({
    name: 'Rahul Sharma',
    email: 'patient@pulsenet.health',
    password: 'Password123!',
    role: 'PATIENT',
    phone: '+91 98765 43210',
    locality: 'Central Metro Area',
    bloodGroup: 'O+',
    isVerified: true,
  });
  await patientUser.save();

  const pharmacyUser = new User({
    name: 'MedPlus Pharmacist',
    email: 'pharmacy@pulsenet.health',
    password: 'Password123!',
    role: 'PHARMACY',
    phone: '+91 98765 22001',
    locality: 'Koramangala, Metro South',
    organizationName: 'MedPlus 24/7 Care',
    licenseNo: 'KA-PH-2024-8841',
    isVerified: true,
  });
  await pharmacyUser.save();

  const hospitalUser = new User({
    name: 'City Trauma Admin',
    email: 'hospital@pulsenet.health',
    password: 'Password123!',
    role: 'HOSPITAL',
    phone: '+91 80 2299 4400',
    locality: 'Victoria Hospital Complex',
    organizationName: 'City General Government Hospital',
    isVerified: true,
  });
  await hospitalUser.save();

  const bloodBankUser = new User({
    name: 'Rotary Blood Bank Operator',
    email: 'bloodbank@pulsenet.health',
    password: 'Password123!',
    role: 'BLOOD_BANK',
    phone: '+91 80 2528 7903',
    locality: 'New Thippasandra, HAL Stage',
    organizationName: 'Rotary Bangalore TTK Central Blood Bank',
    isVerified: true,
  });
  await bloodBankUser.save();

  const donorUser = new User({
    name: 'Vikram Rao',
    email: 'donor@pulsenet.health',
    password: 'Password123!',
    role: 'DONOR',
    phone: '+91 98450 11001',
    locality: 'Indiranagar 100ft Road',
    bloodGroup: 'O-',
    isVerified: true,
  });
  await donorUser.save();

  const adminUser = new User({
    name: 'PulseNet Super Administrator',
    email: 'admin@pulsenet.health',
    password: 'Password123!',
    role: 'ADMIN',
    phone: '+91 99000 00001',
    locality: 'Command Center Metro HQ',
    organizationName: 'PulseNet Karnataka Command Center',
    isVerified: true,
  });
  await adminUser.save();

  // 3. Insert Hospitals with GeoJSON coordinates [longitude, latitude]
  console.log('[PulseNet Seed] Inserting hospitals with 2dsphere indexing...');
  const hospitalsData = [
    {
      name: 'City General Government Hospital & Trauma Center',
      type: 'Government',
      address: 'Victoria Road, Fort Metro, Central',
      phone: '+91 80 2299 4400',
      emergencyAvailable: true,
      icuBedsAvailable: 8,
      operatingHours: '24 Hours Emergency & Trauma',
      services: ['Level 1 Trauma Care', 'ICU Resuscitation', 'Anti-Venom Center', 'Oxygen Supply'],
      isVerified: true,
      ownerId: hospitalUser._id,
      location: { type: 'Point', coordinates: [77.5850, 12.9650] }, // [lng, lat]
    },
    {
      name: 'Manipal Emergency & Multi-Specialty Hospital',
      type: 'Private Multi-Specialty',
      address: 'HAL Airport Road, Kodihalli',
      phone: '+91 80 2502 4444',
      emergencyAvailable: true,
      icuBedsAvailable: 14,
      operatingHours: '24/7 Cardiac & Trauma Emergency',
      services: ['Cardiac Resuscitation', 'Critical Care ICU', 'Emergency Surgery', 'Blood Bank On-Site'],
      isVerified: true,
      location: { type: 'Point', coordinates: [77.6480, 12.9610] },
    },
    {
      name: 'Apollo Speciality Hospital & Trauma Unit',
      type: 'Trauma & Emergency',
      address: 'Bannerghatta Main Road, JP Nagar',
      phone: '+91 80 2630 4050',
      emergencyAvailable: true,
      icuBedsAvailable: 6,
      operatingHours: '24/7 Comprehensive Emergency',
      services: ['Trauma ICU', 'Pediatric Emergency', 'Stroke Unit', 'Dialysis Support'],
      isVerified: true,
      location: { type: 'Point', coordinates: [77.5990, 12.9080] },
    },
    {
      name: 'Bowring & Lady Curzon Hospital',
      type: 'District Hospital',
      address: 'Lady Curzon Road, Shivaji Nagar',
      phone: '+91 80 2559 1325',
      emergencyAvailable: true,
      icuBedsAvailable: 4,
      operatingHours: '24 Hours Casualty & Emergency',
      services: ['Free Emergency Care', 'Casualty Ward', 'Snake Bite & Tetanus Treatment'],
      isVerified: true,
      location: { type: 'Point', coordinates: [77.6040, 12.9830] },
    },
    {
      name: 'Gadag Institute of Medical Sciences (GIMS) & District Hospital',
      type: 'Government Medical College Hospital',
      address: 'Mallasamudra, Station Road, Gadag, Karnataka 582103',
      phone: '+91 8372 238284',
      emergencyAvailable: true,
      icuBedsAvailable: 16,
      operatingHours: '24 Hours Emergency & Level 2 Trauma Care',
      services: ['Critical Care ICU', 'Anti-Venom Center', 'Oxygen Generating Plant', 'Blood Bank On-Site', 'Pediatric Emergency'],
      isVerified: true,
      location: { type: 'Point', coordinates: [75.6358, 15.4312] },
    },
    {
      name: 'K.H. Patil Cooperative Hospital & Emergency Care',
      type: 'Cooperative Multi-Specialty',
      address: 'Hulkoti-Gadag Road, Hulkoti, Karnataka 582205',
      phone: '+91 8372 284225',
      emergencyAvailable: true,
      icuBedsAvailable: 6,
      operatingHours: '24 Hours Emergency & Casualty Services',
      services: ['Casualty Resuscitation', 'Rural Emergency Response', 'Snake Bite Ward', 'Ambulance Unit'],
      isVerified: true,
      location: { type: 'Point', coordinates: [75.5244, 15.3944] },
    },
  ];

  await Hospital.insertMany(hospitalsData);

  // 4. Insert Blood Banks with dynamic blood inventory
  console.log('[PulseNet Seed] Inserting blood bank facilities...');
  const bloodBanksData = [
    {
      name: 'Rotary Bangalore TTK Central Blood Bank',
      address: 'New Thippasandra Main Road, HAL 3rd Stage',
      phone: '+91 80 2528 7903',
      location: { type: 'Point', coordinates: [77.6520, 12.9730] },
      operatingHours: '24 Hours Component Separation & Dispatch',
      isVerified: true,
      ownerId: bloodBankUser._id,
      bloodInventory: [
        { bloodGroup: 'O+', units: 28, lastUpdated: new Date() },
        { bloodGroup: 'O-', units: 6, lastUpdated: new Date() },
        { bloodGroup: 'A+', units: 19, lastUpdated: new Date() },
        { bloodGroup: 'A-', units: 4, lastUpdated: new Date() },
        { bloodGroup: 'B+', units: 24, lastUpdated: new Date() },
        { bloodGroup: 'B-', units: 5, lastUpdated: new Date() },
        { bloodGroup: 'AB+', units: 12, lastUpdated: new Date() },
        { bloodGroup: 'AB-', units: 3, lastUpdated: new Date() },
      ],
    },
    {
      name: 'Red Cross Society Regional Blood Center',
      address: 'Race Course Road, Central Metro',
      phone: '+91 80 2226 8435',
      location: { type: 'Point', coordinates: [77.5840, 12.9820] },
      operatingHours: '24/7 Voluntary Blood Bank',
      isVerified: true,
      bloodInventory: [
        { bloodGroup: 'O+', units: 35, lastUpdated: new Date() },
        { bloodGroup: 'O-', units: 8, lastUpdated: new Date() },
        { bloodGroup: 'A+', units: 22, lastUpdated: new Date() },
        { bloodGroup: 'A-', units: 6, lastUpdated: new Date() },
        { bloodGroup: 'B+', units: 30, lastUpdated: new Date() },
        { bloodGroup: 'B-', units: 4, lastUpdated: new Date() },
        { bloodGroup: 'AB+', units: 15, lastUpdated: new Date() },
        { bloodGroup: 'AB-', units: 2, lastUpdated: new Date() },
      ],
    },
    {
      name: 'Lions Blood Bank & Research Foundation',
      address: 'Jayanagar 4th Block, 11th Main Road',
      phone: '+91 80 2664 1234',
      location: { type: 'Point', coordinates: [77.5830, 12.9290] },
      operatingHours: '24 Hours Emergency Reserve',
      isVerified: true,
      bloodInventory: [
        { bloodGroup: 'O+', units: 14, lastUpdated: new Date() },
        { bloodGroup: 'O-', units: 2, lastUpdated: new Date() },
        { bloodGroup: 'A+', units: 11, lastUpdated: new Date() },
        { bloodGroup: 'A-', units: 2, lastUpdated: new Date() },
        { bloodGroup: 'B+', units: 16, lastUpdated: new Date() },
        { bloodGroup: 'B-', units: 3, lastUpdated: new Date() },
        { bloodGroup: 'AB+', units: 7, lastUpdated: new Date() },
        { bloodGroup: 'AB-', units: 1, lastUpdated: new Date() },
      ],
    },
    {
      name: 'GIMS District Hospital Blood Bank & Component Unit',
      address: 'Hospital Campus, Mallasamudra, Gadag, Karnataka 582103',
      phone: '+91 8372 238284',
      location: { type: 'Point', coordinates: [75.6340, 15.4300] },
      operatingHours: '24 Hours Emergency Cross-Matching & Dispatch',
      isVerified: true,
      bloodInventory: [
        { bloodGroup: 'O+', units: 24, lastUpdated: new Date() },
        { bloodGroup: 'O-', units: 5, lastUpdated: new Date() },
        { bloodGroup: 'A+', units: 16, lastUpdated: new Date() },
        { bloodGroup: 'A-', units: 3, lastUpdated: new Date() },
        { bloodGroup: 'B+', units: 22, lastUpdated: new Date() },
        { bloodGroup: 'B-', units: 4, lastUpdated: new Date() },
        { bloodGroup: 'AB+', units: 9, lastUpdated: new Date() },
        { bloodGroup: 'AB-', units: 2, lastUpdated: new Date() },
      ],
    },
    {
      name: 'Indian Red Cross Society Blood Center - Gadag District Branch',
      address: 'Near Deputy Commissioner Office, Gadag, Karnataka 582101',
      phone: '+91 8372 234100',
      location: { type: 'Point', coordinates: [75.6310, 15.4265] },
      operatingHours: '24 Hours Voluntary Blood Bank & Storage',
      isVerified: true,
      bloodInventory: [
        { bloodGroup: 'O+', units: 18, lastUpdated: new Date() },
        { bloodGroup: 'O-', units: 4, lastUpdated: new Date() },
        { bloodGroup: 'A+', units: 14, lastUpdated: new Date() },
        { bloodGroup: 'A-', units: 2, lastUpdated: new Date() },
        { bloodGroup: 'B+', units: 19, lastUpdated: new Date() },
        { bloodGroup: 'B-', units: 3, lastUpdated: new Date() },
        { bloodGroup: 'AB+', units: 6, lastUpdated: new Date() },
        { bloodGroup: 'AB-', units: 1, lastUpdated: new Date() },
      ],
    },
    {
      name: 'Hulkoti Community Blood Storage Center',
      address: 'Primary Healthcare Complex, Hulkoti, Karnataka 582205',
      phone: '+91 8372 284300',
      location: { type: 'Point', coordinates: [75.5260, 15.3960] },
      operatingHours: '24 Hours Emergency Cold Storage',
      isVerified: true,
      bloodInventory: [
        { bloodGroup: 'O+', units: 10, lastUpdated: new Date() },
        { bloodGroup: 'O-', units: 2, lastUpdated: new Date() },
        { bloodGroup: 'A+', units: 8, lastUpdated: new Date() },
        { bloodGroup: 'A-', units: 1, lastUpdated: new Date() },
        { bloodGroup: 'B+', units: 11, lastUpdated: new Date() },
        { bloodGroup: 'B-', units: 2, lastUpdated: new Date() },
        { bloodGroup: 'AB+', units: 4, lastUpdated: new Date() },
        { bloodGroup: 'AB-', units: 1, lastUpdated: new Date() },
      ],
    },
  ];

  await BloodBank.insertMany(bloodBanksData);

  // 5. Insert Pharmacies
  console.log('[PulseNet Seed] Inserting verified 24/7 pharmacies...');
  const pharmaciesData = [
    {
      name: 'MedPlus 24/7 Emergency Pharmacy',
      address: 'Brigade Road, Ashok Nagar',
      phone: '+91 98765 22001',
      location: { type: 'Point', coordinates: [77.6060, 12.9720] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
      ownerId: pharmacyUser._id,
    },
    {
      name: 'Apollo 24/7 Super Pharmacy',
      address: '100 Feet Road, Indiranagar',
      phone: '+91 98765 22002',
      location: { type: 'Point', coordinates: [77.6410, 12.9780] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'Sanjivani 24/7 Medicals & Critical Care Supply',
      address: '80 Feet Road, 4th Block, Koramangala',
      phone: '+91 98765 22003',
      location: { type: 'Point', coordinates: [77.6250, 12.9340] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'Trust Chemist & Emergency Surgical Store',
      address: 'Sampige Road, Malleshwaram',
      phone: '+91 98765 22004',
      location: { type: 'Point', coordinates: [77.5710, 12.9980] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'Gadag Cooperative Medical Store & 24/7 Chemist',
      address: 'Pala Badami Road, Near Old Bus Stand, Gadag, Karnataka 582101',
      phone: '+91 8372 221055',
      location: { type: 'Point', coordinates: [75.6295, 15.4360] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'Apollo Pharmacy 24/7 Gadag',
      address: 'Station Road, Opposite Municipal Office, Gadag, Karnataka 582101',
      phone: '+91 98801 54321',
      location: { type: 'Point', coordinates: [75.6340, 15.4305] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'Sanjeevani Emergency Medicals & Surgical',
      address: 'Opposite GIMS Hospital Gate 2, Mallasamudra, Gadag, Karnataka 582103',
      phone: '+91 98450 12345',
      location: { type: 'Point', coordinates: [75.6370, 15.4320] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'Hulkoti Lifecare 24/7 Medicals & Surgical',
      address: 'Main Bazaar Road, Near Bus Shelter, Hulkoti, Karnataka 582205',
      phone: '+91 94800 67890',
      location: { type: 'Point', coordinates: [75.5225, 15.3930] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
    {
      name: 'K.H. Patil Cooperative Pharmacy',
      address: 'K.H. Patil Hospital Complex, Hulkoti, Karnataka 582205',
      phone: '+91 8372 284225',
      location: { type: 'Point', coordinates: [75.5244, 15.3944] },
      operatingHours: '24 Hours Open',
      isOpen: true,
      isVerified: true,
    },
  ];

  const createdPharmacies = await Pharmacy.insertMany(pharmaciesData);

  // 6. Insert Medicines & Inventory
  console.log('[PulseNet Seed] Inserting medicines and inventory...');
  const medicinesCatalog = [
    {
      name: 'Paracetamol 500mg',
      genericName: 'Acetaminophen / Paracetamol',
      category: 'Analgesics & Antipyretic',
      dosage: '500mg Tablets (Strip of 10)',
      price: 32,
      requiresPrescription: false,
    },
    {
      name: 'Insulin NPH (Human Insulin)',
      genericName: 'Isophane Insulin IP',
      category: 'Endocrine & Diabetes',
      dosage: '100 IU/ml Vial (10ml)',
      price: 410,
      requiresPrescription: true,
    },
    {
      name: 'Salbutamol Inhaler 100mcg',
      genericName: 'Albuterol / Salbutamol Sulfate',
      category: 'Respiratory Emergency',
      dosage: '200 Metered Doses',
      price: 185,
      requiresPrescription: true,
    },
    {
      name: 'Medical Oxygen Cylinder (B-Type 10L)',
      genericName: 'Compressed Medical Gas O2',
      category: 'Respiratory Critical Care',
      dosage: '10 Liters / 1.5 cu.m',
      price: 2400,
      requiresPrescription: true,
    },
    {
      name: 'Anti-Snake Venom Polyvalent IP',
      genericName: 'Purified Equine Polyvalent Antivenin',
      category: 'Emergency Toxicology',
      dosage: '10ml Lyophilized Vial',
      price: 650,
      requiresPrescription: true,
    },
    {
      name: 'Adrenaline Injection (Epinephrine) 1mg/ml',
      genericName: 'Epinephrine Hydrochloride',
      category: 'Anaphylaxis & Resuscitation',
      dosage: '1ml Ampoule',
      price: 45,
      requiresPrescription: true,
    },
    {
      name: 'Atorvastatin 20mg',
      genericName: 'Atorvastatin Calcium',
      category: 'Cardiovascular Care',
      dosage: '20mg Strip of 15',
      price: 145,
      requiresPrescription: true,
    },
  ];

  const createdMedicines = await Medicine.insertMany(medicinesCatalog);

  // Link Inventories to Pharmacies
  const inventoryItems: any[] = [];
  for (const pharm of createdPharmacies) {
    for (const med of createdMedicines) {
      const isUrgent = med.name.includes('Snake') || med.name.includes('Adrenaline');
      const qty = isUrgent ? Math.floor(2 + Math.random() * 6) : Math.floor(12 + Math.random() * 40);
      const stockStatus = qty === 0 ? 'UNAVAILABLE' : qty <= 5 ? 'LIMITED' : 'AVAILABLE';

      inventoryItems.push({
        pharmacyId: pharm._id,
        medicineId: med._id,
        medicineName: med.name,
        genericName: med.genericName,
        category: med.category,
        dosage: med.dosage,
        price: med.price,
        quantity: qty,
        stockStatus,
        requiresPrescription: med.requiresPrescription,
        lastUpdated: new Date(),
      });
    }
  }

  await Inventory.insertMany(inventoryItems);

  // 7. Insert Voluntary Donors with GeoJSON coordinates (Anonymized privacy protection)
  console.log('[PulseNet Seed] Inserting verified voluntary donors...');
  const donorsData = [
    {
      userId: donorUser._id,
      donorCode: 'V-DONOR-101',
      bloodGroup: 'O+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Indiranagar, Metro East',
      location: { type: 'Point', coordinates: [77.6380, 12.9750] },
      availabilitySchedule: 'Weekdays & Emergency Alerts',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '2 months ago',
      totalDonations: 4,
      responseRate: '100% fast response',
      contactNumber: '+91 98765 30001',
    },
    {
      donorCode: 'V-DONOR-102',
      bloodGroup: 'O-',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Koramangala 5th Block',
      location: { type: 'Point', coordinates: [77.6200, 12.9350] },
      availabilitySchedule: '24/7 Universal Emergency Dispatch',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '4 months ago',
      totalDonations: 7,
      responseRate: '100% fast response',
      contactNumber: '+91 98765 30002',
    },
    {
      donorCode: 'V-DONOR-103',
      bloodGroup: 'A+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Jayanagar 4th Block',
      location: { type: 'Point', coordinates: [77.5850, 12.9300] },
      availabilitySchedule: 'All Days',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '1 month ago',
      totalDonations: 3,
      responseRate: '95% active response',
      contactNumber: '+91 98765 30003',
    },
    {
      donorCode: 'V-DONOR-104',
      bloodGroup: 'B+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Malleshwaram 8th Cross',
      location: { type: 'Point', coordinates: [77.5690, 12.9990] },
      availabilitySchedule: 'Weekends & Urgent Evenings',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '3 months ago',
      totalDonations: 5,
      responseRate: '98% fast response',
      contactNumber: '+91 98765 30004',
    },
    {
      donorCode: 'V-DONOR-105',
      bloodGroup: 'AB+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Whitefield Main Road',
      location: { type: 'Point', coordinates: [77.7490, 12.9690] },
      availabilitySchedule: '24/7 Plasma & Whole Blood',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '5 months ago',
      totalDonations: 6,
      responseRate: '100% fast response',
      contactNumber: '+91 98765 30005',
    },
    {
      donorCode: 'V-DONOR-GDG-101',
      bloodGroup: 'O+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Station Road, Gadag',
      location: { type: 'Point', coordinates: [75.6330, 15.4310] },
      availabilitySchedule: '24/7 Emergency Calls',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '1 month ago',
      totalDonations: 5,
      responseRate: '100% fast response',
      contactNumber: '+91 98451 11001',
    },
    {
      donorCode: 'V-DONOR-GDG-102',
      bloodGroup: 'A+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Betageri Extension, Gadag',
      location: { type: 'Point', coordinates: [75.6410, 15.4420] },
      availabilitySchedule: 'Evenings & Weekends',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '2 months ago',
      totalDonations: 3,
      responseRate: '96% active response',
      contactNumber: '+91 98451 11002',
    },
    {
      donorCode: 'V-DONOR-GDG-103',
      bloodGroup: 'B+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Pala Badami Road, Gadag',
      location: { type: 'Point', coordinates: [75.6280, 15.4350] },
      availabilitySchedule: 'All Days Emergency',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '3 months ago',
      totalDonations: 4,
      responseRate: '100% fast response',
      contactNumber: '+91 98451 11003',
    },
    {
      donorCode: 'V-DONOR-HLK-201',
      bloodGroup: 'O-',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'Main Bazaar, Hulkoti',
      location: { type: 'Point', coordinates: [75.5230, 15.3940] },
      availabilitySchedule: '24/7 Universal Emergency Dispatch',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '4 months ago',
      totalDonations: 8,
      responseRate: '100% fast response',
      contactNumber: '+91 98452 22001',
    },
    {
      donorCode: 'V-DONOR-HLK-202',
      bloodGroup: 'AB+',
      eligibilityStatus: 'ELIGIBLE',
      serviceArea: 'K.H. Patil Marg, Hulkoti',
      location: { type: 'Point', coordinates: [75.5250, 15.3955] },
      availabilitySchedule: 'Weekdays & Urgent Calls',
      isAvailable: true,
      isVerified: true,
      lastDonationDate: '1 month ago',
      totalDonations: 2,
      responseRate: '92% active response',
      contactNumber: '+91 98452 22002',
    },
  ];

  await Donor.insertMany(donorsData);

  // 8. Insert Initial Emergency SOS Request
  console.log('[PulseNet Seed] Inserting initial emergency requests...');
  const emergencyRequestsData = [
    {
      userId: patientUser._id,
      type: 'BLOOD',
      patientName: 'Emergency Trauma Patient (Bed 12)',
      hospitalName: 'City General Government Hospital & Trauma Center',
      bloodGroup: 'O-',
      unitsNeeded: 2,
      urgency: 'CRITICAL',
      contactPhone: '+91 98765 00112',
      location: { type: 'Point', coordinates: [77.5850, 12.9650] },
      locationName: 'Victoria Hospital Complex',
      status: 'MATCHING',
      matchedCount: 3,
      matchedResources: [
        {
          resourceId: 'hosp-1',
          resourceType: 'hospital',
          name: 'City General Government Hospital & Trauma Center',
          distanceMeters: 200,
          phone: '+91 80 2299 4400',
        },
      ],
    },
  ];
  await EmergencyRequest.insertMany(emergencyRequestsData);

  // 9. Insert Initial Blood Orders
  console.log('[PulseNet Seed] Inserting initial blood logistics orders...');
  const bloodOrdersData = [
    {
      orderId: '#BLD-10248',
      userId: patientUser._id,
      bloodGroup: 'A+',
      units: 2,
      patientName: 'Arun Mehta (Bed 14)',
      hospitalName: 'City General Government Hospital & Trauma Center',
      urgencyPriority: 'HIGH EMERGENCY',
      currentStage: 'OUT_FOR_DELIVERY',
      originCoordinates: [77.6520, 12.9730],
      destCoordinates: [77.5850, 12.9650],
      vehicleCoordinates: [77.6100, 12.9690],
      estimatedDeliveryTime: 'In 14 mins',
      distanceRemainingKm: 2.4,
      activityLogs: [
        { id: 'l1', timestamp: '8:32 PM', title: 'Order Placed', description: 'Emergency blood request submitted for 2 Units of A+ Blood.', completed: true },
        { id: 'l2', timestamp: '8:41 PM', title: 'Request Confirmed', description: 'Rotary Bangalore TTK Blood Bank accepted and allocated reserves.', completed: true },
        { id: 'l3', timestamp: '8:48 PM', title: 'Blood Prepared & Sealed', description: 'Blood units screened, cross-matched, and sealed in cold-chain box.', completed: true },
        { id: 'l4', timestamp: '8:54 PM', title: 'Picked Up by Delivery Partner', description: 'Medical Partner Rahul Kumar picked up cold-chain container.', completed: true },
        { id: 'l5', timestamp: '9:02 PM', title: 'Out for Emergency Delivery', description: 'Partner moving en-route with vehicle KA 01 AB 1234.', completed: true },
        { id: 'l6', timestamp: 'ETA 9:16 PM', title: 'Delivered to Hospital ICU', description: 'Handover to hospital attendant & verified receipt signature.', completed: false },
      ],
    },
  ];
  await BloodOrder.insertMany(bloodOrdersData);

  // 10. Insert Initial Role-Specific Notifications
  console.log('[PulseNet Seed] Inserting initial role-specific notifications...');
  const notificationsData = [
    {
      userId: patientUser._id,
      targetRole: 'PATIENT',
      title: 'Welcome to PulseNet Assistance',
      message: 'Your emergency health profile is active. You can search live medicine stock, nearby pharmacies, blood reserves, and track emergency dispatch.',
      type: 'SYSTEM',
      read: false,
    },
    {
      userId: patientUser._id,
      targetRole: 'PATIENT',
      title: 'Blood Dispatch En Route (#BLD-10248)',
      message: 'A+ Blood Units (2) picked up by delivery partner. ETA ~14 mins to Victoria Hospital Complex.',
      type: 'BLOOD',
      read: false,
    },
    {
      userId: pharmacyUser._id,
      targetRole: 'PHARMACY',
      title: 'Pharmacy Portal Initialized',
      message: 'MedPlus 24/7 Care is live on PulseNet. Your medicine stock updates sync immediately with patient search.',
      type: 'MEDICINE',
      read: false,
    },
    {
      userId: hospitalUser._id,
      targetRole: 'HOSPITAL',
      title: 'Hospital Emergency Desk Active',
      message: 'Connected to regional blood banks and emergency dispatch network.',
      type: 'EMERGENCY',
      read: false,
    },
    {
      userId: bloodBankUser._id,
      targetRole: 'BLOOD_BANK',
      title: 'Blood Reserves Monitoring Active',
      message: 'Rotary Bangalore TTK Blood Bank reserve management is online with real-time SSE sync.',
      type: 'BLOOD',
      read: false,
    },
    {
      userId: donorUser._id,
      targetRole: 'DONOR',
      title: 'Voluntary Donor Alerts Active',
      message: 'You are registered as an O- Universal Donor. You will receive real-time notifications when critical blood needs arise in your zone.',
      type: 'BLOOD',
      read: false,
    },
    {
      userId: adminUser._id,
      targetRole: 'ADMIN',
      title: 'System Online & Operational',
      message: 'PulseNet Super Admin panel active. Real-time audit logs and facility verification enabled.',
      type: 'SYSTEM',
      read: false,
    },
  ];
  await Notification.insertMany(notificationsData);

  console.log('[PulseNet Seed] Successfully populated all MongoDB collections!');
}

export async function seedInitialDatabaseIfEmpty(): Promise<void> {
  const hospitalCount = await Hospital.countDocuments();
  if (hospitalCount === 0) {
    console.log('[PulseNet DB] Empty database detected. Seeding initial healthcare records...');
    await seedDatabase();
  }
}

// Standalone execution when run via `npm run seed`
if (process.argv[1]?.includes('seedDatabase')) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      await disconnectDB();
      console.log('[PulseNet Seed] Database seeding finished successfully.');
      process.exit(0);
    } catch (err) {
      console.error('[PulseNet Seed] Seeding error:', err);
      process.exit(1);
    }
  })();
}
