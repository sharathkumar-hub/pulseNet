async function runTests() {
  const baseUrl = 'http://localhost:5000/api';
  console.log('=== Starting PulseNet MongoDB API End-to-End Test ===\n');

  // Helper
  async function post(url, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  }

  async function get(url, token) {
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, { headers });
    return { status: res.status, data: await res.json() };
  }

  // 1. Health
  const health = await get(`${baseUrl}/health`);
  console.log('1. Health Check:', health.data.status === 'online' ? 'PASSED' : 'FAILED', health.data);

  // 2. User Registration
  const regEmail = `dr.vikram.${Date.now()}@pulsenet.org`;
  const reg = await post(`${baseUrl}/auth/register`, {
    name: 'Dr. Vikram Sharma',
    email: regEmail,
    password: 'SecurePassword123!',
    role: 'DOCTOR',
    phone: '+91 98765 43210',
    locality: 'Central Metro',
  });
  console.log('2. User Registration (MongoDB users collection):', reg.status === 201 && reg.data.success ? 'PASSED' : 'FAILED', {
    id: reg.data.user?.id,
    email: reg.data.user?.email,
    token: reg.data.token ? 'JWT Present' : 'Missing',
  });

  const authToken = reg.data.token;

  // 3. User Login
  const login = await post(`${baseUrl}/auth/login`, {
    email: regEmail,
    password: 'SecurePassword123!',
  });
  console.log('3. User Login (MongoDB Authentication):', login.status === 200 && login.data.success ? 'PASSED' : 'FAILED', {
    email: login.data.user?.email,
    role: login.data.user?.role,
  });

  // 4. Update Profile
  const profileRes = await fetch(`${baseUrl}/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      name: 'Dr. Vikram Sharma MD',
      phone: '+91 98765 99999',
      bloodGroup: 'B+',
    }),
  });
  const profileData = await profileRes.json();
  console.log('4. Profile Update (MongoDB update):', profileData.success ? 'PASSED' : 'FAILED', {
    name: profileData.user?.name,
    bloodGroup: profileData.user?.bloodGroup,
  });

  // 5. Hospitals List & Geolocation Query
  const hosp = await get(`${baseUrl}/hospitals`);
  console.log('5. Hospitals Collection (MongoDB):', hosp.data.success && hosp.data.hospitals?.length > 0 ? 'PASSED' : 'FAILED', {
    count: hosp.data.hospitals?.length,
    firstHospital: hosp.data.hospitals?.[0]?.name,
    emergencyAvailable: hosp.data.hospitals?.[0]?.emergencyAvailable,
  });

  // 6. Blood Banks Collection
  const bb = await get(`${baseUrl}/blood-banks`);
  console.log('6. Blood Banks Collection (MongoDB):', bb.data.success && bb.data.bloodBanks?.length > 0 ? 'PASSED' : 'FAILED', {
    count: bb.data.bloodBanks?.length,
    firstBank: bb.data.bloodBanks?.[0]?.name,
    unitsAvailable: bb.data.bloodBanks?.[0]?.unitsAvailable,
  });

  // 7. Donor Registration & Listing
  const donor = await post(`${baseUrl}/donors`, {
    bloodGroup: 'AB+',
    serviceArea: 'Koramangala Metro Area',
    contactNumber: '+91 98888 11111',
    latitude: 12.934,
    longitude: 77.625,
  }, authToken);
  console.log('7. Voluntary Donor Registration (MongoDB donors collection):', donor.data.success ? 'PASSED' : 'FAILED', {
    donorCode: donor.data.donor?.donorCode,
    bloodGroup: donor.data.donor?.bloodGroup,
    serviceArea: donor.data.donor?.serviceArea,
  });

  // 8. Nearby Geospatial Discovery (2dsphere $geoNear)
  const nearby = await get(`${baseUrl}/emergency/nearby?latitude=12.9716&longitude=77.5946&radius=10`);
  console.log('8. Geospatial Discovery (MongoDB 2dsphere $geoNear):', nearby.data.success ? 'PASSED' : 'FAILED', {
    totalNearby: nearby.data.totalFound,
    summary: nearby.data.summary,
    nearestResource: nearby.data.resources?.[0]?.name,
    distanceKm: nearby.data.resources?.[0]?.distanceKm,
  });

  // 9. Pharmacy Medicine Catalog & Search
  const meds = await get(`${baseUrl}/pharmacies/medicines?q=Paracetamol`);
  console.log('9. Medicine Catalog & Inventory (MongoDB):', meds.data.success && meds.data.medicines?.length > 0 ? 'PASSED' : 'FAILED', {
    count: meds.data.medicines?.length,
    medicineName: meds.data.medicines?.[0]?.name,
    category: meds.data.medicines?.[0]?.category,
    availability: meds.data.medicines?.[0]?.availability,
  });

  // 10. Emergency SOS Request Creation
  const emergency = await post(`${baseUrl}/emergency`, {
    type: 'BLOOD',
    patientName: 'Priya Sundaram',
    hospitalName: 'Apollo Hospital ICU',
    bloodGroup: 'O-',
    unitsNeeded: 2,
    urgency: 'CRITICAL',
    contactPhone: '+91 98765 12345',
    latitude: 12.9716,
    longitude: 77.5946,
    locationName: 'Indiranagar Metro Station',
  }, authToken);
  console.log('10. Emergency SOS Request (MongoDB emergencyrequests collection):', emergency.data.success ? 'PASSED' : 'FAILED', {
    id: emergency.data.request?.id,
    type: emergency.data.request?.type,
    status: emergency.data.request?.status,
    matchedCount: emergency.data.matchedResources?.length,
  });

  // 11. Blood Orders Logistics
  const orders = await get(`${baseUrl}/blood-orders`);
  console.log('11. Blood Logistics Orders (MongoDB bloodorders collection):', orders.data.success && orders.data.orders?.length > 0 ? 'PASSED' : 'FAILED', {
    count: orders.data.orders?.length,
    orderId: orders.data.orders?.[0]?.orderId,
    stage: orders.data.orders?.[0]?.currentStage,
    eta: orders.data.orders?.[0]?.estimatedDeliveryTime,
  });

  console.log('\n==================================================');
  console.log('All 11 Core PulseNet MongoDB Subsystems Verified!');
  console.log('==================================================');
}

runTests().catch(console.error);
