export const JABALPUR_CENTER = [23.158, 79.926];

export const JABALPUR_DEPOT = {
  id: 'DEPOT-JBP-01',
  name: 'Jabalpur Municipal Solid Waste Depot (Ranital Yard)',
  ward: 'Ranital',
  lat: 23.1755,
  lng: 79.9225
};

export const JABALPUR_WARDS = [
  { id: 'badanpur', name: 'Badanpur', zone: 'Zone 2 (Garha-South)', priorityFocus: true, lat: 23.1332, lng: 79.9086, households: 4200 },
  { id: 'shakti-nagar', name: 'Shakti Nagar', zone: 'Zone 2 (Rampur-West)', priorityFocus: true, lat: 23.1419, lng: 79.9145, households: 5100 },
  { id: 'madan-mahal', name: 'Madan Mahal', zone: 'Zone 3 (Central)', priorityFocus: false, lat: 23.1589, lng: 79.9219, households: 4800 },
  { id: 'sadar-bazaar', name: 'Sadar Bazaar', zone: 'Zone 4 (Cantt Market)', priorityFocus: false, lat: 23.1538, lng: 79.9510, households: 3600 },
  { id: 'napier-town', name: 'Napier Town', zone: 'Zone 3 (Central)', priorityFocus: false, lat: 23.1628, lng: 79.9389, households: 4500 },
  { id: 'wright-town', name: 'Wright Town', zone: 'Zone 3 (Central)', priorityFocus: false, lat: 23.1645, lng: 79.9284, households: 3900 },
  { id: 'civic-centre', name: 'Civic Centre & Russell Chowk', zone: 'Zone 4 (Commercial)', priorityFocus: false, lat: 23.1667, lng: 79.9348, households: 2400 },
  { id: 'garha', name: 'Garha Bazaar', zone: 'Zone 2 (West)', priorityFocus: false, lat: 23.1530, lng: 79.9045, households: 5400 },
  { id: 'vijay-nagar', name: 'Vijay Nagar', zone: 'Zone 5 (North-West)', priorityFocus: false, lat: 23.1852, lng: 79.9142, households: 6100 },
  { id: 'adhartal', name: 'Adhartal', zone: 'Zone 6 (North-East)', priorityFocus: false, lat: 23.2089, lng: 79.9472, households: 5700 },
  { id: 'gwarighat', name: 'Gwarighat', zone: 'Zone 1 (Narmada Front)', priorityFocus: false, lat: 23.1098, lng: 79.9215, households: 3100 }
];

export const HOTSPOT_TYPES = {
  collection_point: {
    label: 'Collection Point',
    color: '#16a34a',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: 'Scheduled municipal twin-bin or transfer station'
  },
  overflowing: {
    label: 'Overflowing Hotspot',
    color: '#dc2626',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
    description: 'Critical bin overflow requiring priority dispatch'
  },
  residential: {
    label: 'Residential Colony',
    color: '#2563eb',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Door-to-door residential collection cluster'
  },
  market: {
    label: 'Local Market',
    color: '#d97706',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'High-volume vegetable/commercial market zone'
  },
  reported: {
    label: 'Reported Location',
    color: '#7c3aed',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'Citizen-flagged garbage accumulation point'
  }
};

export const INITIAL_HOTSPOTS = [
  {
    id: 'HSP-101',
    title: 'Badanpur Main Square Twin-Bin Overflow',
    ward: 'Badanpur',
    type: 'overflowing',
    lat: 23.1332,
    lng: 79.9086,
    severity: 'High',
    estimatedLoadKg: 420,
    status: 'Active',
    notes: 'High morning waste accumulation near Badanpur vegetable stalls.',
    isDemo: true,
    createdAt: '2026-12-07T07:30:00.000Z'
  },
  {
    id: 'HSP-102',
    title: 'Shakti Nagar Sector-2 Residential Cluster',
    ward: 'Shakti Nagar',
    type: 'residential',
    lat: 23.1419,
    lng: 79.9145,
    severity: 'Medium',
    estimatedLoadKg: 260,
    status: 'Active',
    notes: 'Routine morning door-to-door segregation pickup point.',
    isDemo: true,
    createdAt: '2026-12-07T08:00:00.000Z'
  },
  {
    id: 'HSP-103',
    title: 'Shakti Nagar Nala Culvert Dumping Spot',
    ward: 'Shakti Nagar',
    type: 'overflowing',
    lat: 23.1394,
    lng: 79.9182,
    severity: 'High',
    estimatedLoadKg: 380,
    status: 'Active',
    notes: 'Mixed plastic & wet waste accumulation reported near culvert.',
    isDemo: true,
    createdAt: '2026-12-07T09:15:00.000Z'
  },
  {
    id: 'HSP-104',
    title: 'Badanpur Primary School Transfer Point',
    ward: 'Badanpur',
    type: 'collection_point',
    lat: 23.1356,
    lng: 79.9041,
    severity: 'Low',
    estimatedLoadKg: 190,
    status: 'Active',
    notes: 'Designated Green/Blue twin-bin municipal collection station.',
    isDemo: true,
    createdAt: '2026-12-06T11:00:00.000Z'
  },
  {
    id: 'HSP-105',
    title: 'Sadar Bazaar Sabzi Mandi Market',
    ward: 'Sadar Bazaar',
    type: 'market',
    lat: 23.1538,
    lng: 79.9510,
    severity: 'High',
    estimatedLoadKg: 540,
    status: 'Active',
    notes: 'Heavy organic wet waste from evening fruit & vegetable market.',
    isDemo: true,
    createdAt: '2026-12-07T18:20:00.000Z'
  },
  {
    id: 'HSP-106',
    title: 'Garha Bazaar Chowk Collection Point',
    ward: 'Garha Bazaar',
    type: 'collection_point',
    lat: 23.1530,
    lng: 79.9045,
    severity: 'Medium',
    estimatedLoadKg: 295,
    status: 'Active',
    notes: 'Compactor vehicle loading bay for Garha commercial corridor.',
    isDemo: true,
    createdAt: '2026-12-06T14:40:00.000Z'
  },
  {
    id: 'HSP-107',
    title: 'Madan Mahal Railway Colony Gate',
    ward: 'Madan Mahal',
    type: 'residential',
    lat: 23.1589,
    lng: 79.9219,
    severity: 'Low',
    estimatedLoadKg: 210,
    status: 'Active',
    notes: 'Segmented housing lane with morning tipper van service.',
    isDemo: true,
    createdAt: '2026-12-06T10:10:00.000Z'
  },
  {
    id: 'HSP-108',
    title: 'Civic Centre Commercial Plaza Backlane',
    ward: 'Civic Centre & Russell Chowk',
    type: 'market',
    lat: 23.1667,
    lng: 79.9348,
    severity: 'Medium',
    estimatedLoadKg: 310,
    status: 'Active',
    notes: 'High cardboard, packaging, and dry commercial waste volume.',
    isDemo: true,
    createdAt: '2026-12-07T13:05:00.000Z'
  },
  {
    id: 'HSP-109',
    title: 'Vijay Nagar Bus Stand Corner Dump',
    ward: 'Vijay Nagar',
    type: 'reported',
    lat: 23.1852,
    lng: 79.9142,
    severity: 'High',
    estimatedLoadKg: 340,
    status: 'Active',
    notes: 'Citizen-flagged open plastic bottle and wrapper pile.',
    isDemo: true,
    createdAt: '2026-12-07T16:45:00.000Z'
  },
  {
    id: 'HSP-110',
    title: 'Napier Town Park Lane Bin Station',
    ward: 'Napier Town',
    type: 'collection_point',
    lat: 23.1628,
    lng: 79.9389,
    severity: 'Low',
    estimatedLoadKg: 175,
    status: 'Active',
    notes: 'Well-maintained dry/wet segregated bin point.',
    isDemo: true,
    createdAt: '2026-12-05T09:25:00.000Z'
  },
  {
    id: 'HSP-111',
    title: 'Gwarighat Ghat Road Pilgrim Bin Cluster',
    ward: 'Gwarighat',
    type: 'overflowing',
    lat: 23.1098,
    lng: 79.9215,
    severity: 'High',
    estimatedLoadKg: 460,
    status: 'Active',
    notes: 'Weekend pilgrim rush causing floral wet waste & plastic cup overflow.',
    isDemo: true,
    createdAt: '2026-12-07T19:10:00.000Z'
  }
];

export const COMPLAINT_CATEGORIES = [
  'Overflowing Dustbin',
  'Open Garbage Dumping',
  'Uncollected Door-to-Door Waste',
  'Drain / Nala Blockage',
  'Plastic / Market Littering',
  'E-Waste / Hazardous Dumping'
];

export const INITIAL_COMPLAINTS = [
  {
    id: 'SWC-JBP-1041',
    ward: 'Badanpur',
    locationText: 'Near Badanpur Chauraha Vegetable Market',
    category: 'Overflowing Dustbin',
    description: 'Community twin-bins have been overflowing since morning; stray cattle scattering wet waste onto the road.',
    status: 'Pending',
    priority: 'High',
    alias: 'Citizen-BP14',
    photoDataUrl: null,
    isDemo: true,
    createdAt: '2026-12-08T02:15:00.000Z',
    updatedAt: '2026-12-08T02:15:00.000Z'
  },
  {
    id: 'SWC-JBP-1040',
    ward: 'Shakti Nagar',
    locationText: 'Shakti Nagar Sector 3 Park Corner',
    category: 'Open Garbage Dumping',
    description: 'Unsegregated plastic bags and garden trimmings left along the boundary wall.',
    status: 'In Progress',
    priority: 'High',
    alias: 'Resident-SN08',
    photoDataUrl: null,
    isDemo: true,
    createdAt: '2026-12-07T14:20:00.000Z',
    updatedAt: '2026-12-08T03:00:00.000Z'
  },
  {
    id: 'SWC-JBP-1039',
    ward: 'Sadar Bazaar',
    locationText: 'Sadar Main Road Lane 4',
    category: 'Plastic / Market Littering',
    description: 'Packaging cartons and single-use plastics piling up outside shop shutters after closing.',
    status: 'Pending',
    priority: 'Medium',
    alias: 'Shopkeeper-SB22',
    photoDataUrl: null,
    isDemo: true,
    createdAt: '2026-12-07T11:45:00.000Z',
    updatedAt: '2026-12-07T11:45:00.000Z'
  },
  {
    id: 'SWC-JBP-1038',
    ward: 'Badanpur',
    locationText: 'Badanpur Housing Board Lane 2',
    category: 'Uncollected Door-to-Door Waste',
    description: 'Tipper collection van skipped inner lane due to parked construction material.',
    status: 'Resolved',
    priority: 'Medium',
    alias: 'Citizen-BP03',
    photoDataUrl: null,
    isDemo: true,
    createdAt: '2026-12-06T08:10:00.000Z',
    updatedAt: '2026-12-07T10:30:00.000Z'
  },
  {
    id: 'SWC-JBP-1037',
    ward: 'Vijay Nagar',
    locationText: 'Vijay Nagar Zero Degree Road',
    category: 'E-Waste / Hazardous Dumping',
    description: 'Discarded tube lights and broken UPS battery casings dumped beside transformer.',
    status: 'In Progress',
    priority: 'High',
    alias: 'EcoVolunteer-VN1',
    photoDataUrl: null,
    isDemo: true,
    createdAt: '2026-12-06T16:50:00.000Z',
    updatedAt: '2026-12-07T15:10:00.000Z'
  },
  {
    id: 'SWC-JBP-1036',
    ward: 'Napier Town',
    locationText: 'Napier Town Bhanwartal Gate',
    category: 'Drain / Nala Blockage',
    description: 'Stormwater drain clogged with PET bottles and dry leaves.',
    status: 'Resolved',
    priority: 'Low',
    alias: 'Citizen-NT19',
    photoDataUrl: null,
    isDemo: true,
    createdAt: '2026-12-05T09:05:00.000Z',
    updatedAt: '2026-12-06T12:15:00.000Z'
  }
];

export const REWARD_RATES = {
  'Plastic Waste': { pointsPerKg: 25, co2SavedPerKg: 1.8 },
  'Recyclable Waste': { pointsPerKg: 20, co2SavedPerKg: 1.5 },
  'Dry Waste': { pointsPerKg: 15, co2SavedPerKg: 1.1 },
  'E-Waste': { pointsPerKg: 60, co2SavedPerKg: 4.2 },
  'Wet Waste': { pointsPerKg: 10, co2SavedPerKg: 0.7 }
};

export const INITIAL_RECYCLING_LOGS = [
  {
    id: 'REC-204',
    citizenAlias: 'You (Active Citizen)',
    ward: 'Shakti Nagar',
    wasteType: 'Plastic Waste',
    weightKg: 3.5,
    points: 88,
    dropPoint: 'Shakti Nagar Swachh Kiosk',
    isDemo: true,
    createdAt: '2026-12-07T10:15:00.000Z'
  },
  {
    id: 'REC-203',
    citizenAlias: 'You (Active Citizen)',
    ward: 'Badanpur',
    wasteType: 'E-Waste',
    weightKg: 1.2,
    points: 72,
    dropPoint: 'Badanpur Collection Center',
    isDemo: true,
    createdAt: '2026-12-05T16:40:00.000Z'
  },
  {
    id: 'REC-202',
    citizenAlias: 'You (Active Citizen)',
    ward: 'Shakti Nagar',
    wasteType: 'Recyclable Waste',
    weightKg: 4.0,
    points: 80,
    dropPoint: 'Madan Mahal MRF Booth',
    isDemo: true,
    createdAt: '2026-12-03T11:20:00.000Z'
  }
];

export const DEMO_LEADERBOARD = [
  { rank: 1, alias: 'Aarav K. (Demo)', ward: 'Shakti Nagar', points: 640, kgRecycled: 28.4 },
  { rank: 2, alias: 'Priya S. (Demo)', ward: 'Badanpur', points: 525, kgRecycled: 22.1 },
  { rank: 3, alias: 'Narmada Eco Club (Demo)', ward: 'Gwarighat', points: 480, kgRecycled: 24.0 },
  { rank: 4, alias: 'Rohan V. (Demo)', ward: 'Vijay Nagar', points: 390, kgRecycled: 17.5 },
  { rank: 5, alias: 'Meera D. (Demo)', ward: 'Napier Town', points: 315, kgRecycled: 15.2 }
];

export const INITIAL_CLASSIFICATION_STATS = [
  { category: 'Wet Waste', count: 42, isDemo: true },
  { category: 'Plastic Waste', count: 38, isDemo: true },
  { category: 'Dry Waste', count: 29, isDemo: true },
  { category: 'Recyclable Waste', count: 24, isDemo: true },
  { category: 'E-Waste', count: 11, isDemo: true },
  { category: 'Hazardous Waste', count: 7, isDemo: true }
];

export const WEEKLY_COLLECTION_SERIES = [
  { day: 'Mon', collectedTons: 18.4, recycledTons: 5.2 },
  { day: 'Tue', collectedTons: 19.1, recycledTons: 5.8 },
  { day: 'Wed', collectedTons: 17.8, recycledTons: 6.1 },
  { day: 'Thu', collectedTons: 20.5, recycledTons: 6.9 },
  { day: 'Fri', collectedTons: 21.2, recycledTons: 7.4 },
  { day: 'Sat', collectedTons: 23.6, recycledTons: 8.5 },
  { day: 'Sun', collectedTons: 22.1, recycledTons: 8.1 }
];
