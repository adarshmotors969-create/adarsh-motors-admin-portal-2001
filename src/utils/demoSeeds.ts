import type { AuditLogItem, BikeItem, InvoiceItem } from '../App';
import type { BookingPaymentRecord } from '../components/BookingReceiptInvoice';
import type { BotpressDispatchLog } from '../components/BotpressOffersPanel';
import type { OwnerAccount } from '../components/OwnerAndStaffAccessSection';
import {
  DEFAULT_BRANCH_ADDRESS,
  DEFAULT_BRANCH_LOCATION,
  DEFAULT_WARRANTY_BADGE,
  DEFAULT_WORKING_HOURS,
} from './sectionVisibilitySync';

/**
 * Centralized Demo Seed Data for Adarsh Motors Admin Portal & Customer Storefront.
 *
 * All demo data lives here so it renders cleanly across every section while keeping
 * normal DB/user-created records working alongside it, and can be disabled or deleted
 * cleanly in one place when requested.
 */

export const DEMO_DISMISSED_KEY = 'adarsh_dismissed_demo_ids';
export const BOTPRESS_DISPATCH_CLEARED_KEY = 'adarsh_botpress_dispatch_cleared';

export type DemoDomain =
  | 'bikes'
  | 'leads'
  | 'invoices'
  | 'booking_payments'
  | 'branches'
  | 'owners'
  | 'staff'
  | 'audit_logs';

function daysAgoIso(days: number, hoursOffset = 0, minutesOffset = 0): string {
  const ms =
    days * 24 * 60 * 60 * 1000 +
    hoursOffset * 60 * 60 * 1000 +
    minutesOffset * 60 * 1000;
  return new Date(Date.now() - ms).toISOString();
}

function daysAgoDate(days: number): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysAheadDate(days: number): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatShortSlashDate(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  const day = String(d.getDate()).padStart(2, '0');
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const y = d.getFullYear();
  return `${day}/${m}/${y}`;
}

export function getDismissedDemoIds(domain: DemoDomain): Set<string> {
  try {
    const raw = localStorage.getItem(DEMO_DISMISSED_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    const list = parsed?.[domain];
    return Array.isArray(list) ? new Set(list.map((v: any) => String(v))) : new Set();
  } catch {
    return new Set();
  }
}

export function dismissDemoId(domain: DemoDomain, id: string | number | undefined | null): void {
  if (id === undefined || id === null) return;
  try {
    const raw = localStorage.getItem(DEMO_DISMISSED_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const existing: string[] = Array.isArray(parsed[domain])
      ? parsed[domain].map((v: any) => String(v))
      : [];
    const target = String(id);
    if (!existing.includes(target)) {
      parsed[domain] = [...existing, target];
      localStorage.setItem(DEMO_DISMISSED_KEY, JSON.stringify(parsed));
    }
  } catch {}
}

export function clearDismissedDemoIds(domain?: DemoDomain): void {
  try {
    if (!domain) {
      localStorage.removeItem(DEMO_DISMISSED_KEY);
      return;
    }
    const raw = localStorage.getItem(DEMO_DISMISSED_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    delete parsed[domain];
    localStorage.setItem(DEMO_DISMISSED_KEY, JSON.stringify(parsed));
  } catch {}
}

/**
 * Merges demo seeds with real DB / user items cleanly without duplicates,
 * while respecting any demo IDs the user explicitly deleted.
 */
export function mergeWithDemoSeeds<T extends { id?: any }>(
  domain: DemoDomain,
  realItems: T[],
  demoItems: T[],
  normalizeFn?: (item: T) => T,
  extraDedupeKey?: (item: T) => string
): T[] {
  const dismissed = getDismissedDemoIds(domain);
  const safeReal = Array.isArray(realItems) ? realItems.map((it) => (normalizeFn ? normalizeFn(it) : it)) : [];
  const seenIds = new Set(safeReal.map((it) => String(it?.id ?? '')));
  const seenKeys = extraDedupeKey
    ? new Set(safeReal.map((it) => extraDedupeKey(it)).filter(Boolean))
    : new Set<string>();

  const activeDemos: T[] = [];
  for (const demo of demoItems) {
    const idStr = String(demo?.id ?? '');
    if (dismissed.has(idStr)) continue;
    if (seenIds.has(idStr)) continue;
    if (extraDedupeKey) {
      const k = extraDedupeKey(demo);
      if (k && seenKeys.has(k)) continue;
    }
    activeDemos.push(normalizeFn ? normalizeFn(demo) : demo);
  }

  // Real/user-added items first when present, followed by active demo records
  return [...safeReal, ...activeDemos];
}

// ---------------------------------------------------------------------------
// 1. DEMO BIKES (Superbikes + Luxury + Adventure + Cruisers + Mid-Range + Scooters)
// Includes Own & Park & Sale stock, valid reg numbers, and varied P&L ROI bands & dates
// ---------------------------------------------------------------------------
export const DEMO_BIKES: BikeItem[] = [
  {
    id: 900001,
    name: 'Ducati Diavel V4',
    brand: 'Ducati',
    category: 'Superbikes',
    price: 2890000,
    year: 2025,
    km: 1112,
    image_url: '/assets/aistudio/Screenshot_2026-10-27_171108_18bf6569.png',
    gallery_urls: [
      '/assets/aistudio/Screenshot_2026-10-27_171108_18bf6569.png',
      '/assets/aistudio/Screenshot_2026-10-27_171056_6ccfcea2.png',
      '/assets/aistudio/Screenshot_2026-10-27_171123_5ece9d25.png',
    ],
    status: 'Available',
    displacement_cc: '1158 cc',
    engine_type: 'V4 1158 cc Granturismo',
    max_power: '168 hp',
    acceleration: '3.1s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Muscular stance with superbike heart.',
    colorways: [
      { name: 'Ducati Red', hex: '#DC2626' },
      { name: 'Solar Orange', hex: '#EA580C' },
      { name: 'Dark Stealth', hex: '#334155' },
    ],
    addon_gear_name: 'Ducati Corse Riding Leather',
    addon_gear_price: 38500,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS09FG4411',
    purchase_cost: 2290000,
    repair_cost: 42000,
    procurement_date: daysAgoDate(0),
    repairs_note: '150-point Ducati DESMO diagnostic check, Pirelli Diablo Rosso IV rear tire, ceramic coating.',
    created_at: daysAgoIso(0, 3),
  },
  {
    id: 900002,
    name: 'Kawasaki Ninja Z900',
    brand: 'Kawasaki',
    category: 'Superbikes',
    price: 920000,
    year: 2024,
    km: 1456,
    image_url: '/assets/aistudio/image_f4045ab9.png',
    gallery_urls: [
      '/assets/aistudio/image_f4045ab9.png',
      '/assets/aistudio/Screenshot_2026-10-27_171056_6ccfcea2.png',
    ],
    status: 'Available',
    displacement_cc: '948 cc',
    engine_type: '948 cc Inline-4',
    max_power: '125 hp',
    acceleration: '3.4s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Aggressive sugomi streetfighter presence with screaming 4-cylinder acoustics.',
    colorways: [
      { name: 'Lime Green', hex: '#16A34A' },
      { name: 'Metallic Spark Black', hex: '#0F172A' },
    ],
    addon_gear_name: 'KRT Dainese Racing Gloves',
    addon_gear_price: 14500,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS08EV9001',
    purchase_cost: 775000,
    repair_cost: 24000,
    procurement_date: daysAgoDate(2),
    repairs_note: 'Motul 300V synthetic flush, fork seal refresh & dyno calibration.',
    created_at: daysAgoIso(2, 4),
  },
  {
    id: 900003,
    name: 'BMW S1000RR M-Sport',
    brand: 'BMW',
    category: 'Luxury',
    price: 2350000,
    year: 2024,
    km: 3200,
    image_url: '/assets/aistudio/Screenshot_2026-10-27_171056_6ccfcea2.png',
    gallery_urls: [
      '/assets/aistudio/Screenshot_2026-10-27_171056_6ccfcea2.png',
      '/assets/aistudio/image_f4045ab9.png',
    ],
    status: 'Booked',
    displacement_cc: '999 cc',
    engine_type: '999 cc ShiftCam',
    max_power: '205 hp',
    acceleration: '2.9s',
    fuel_type: 'Petrol',
    location: 'Hyderabad — Madhapur Tech-Hub Studio',
    tagline: 'Motorsport winglets and dynamic traction with racetrack apex telemetry.',
    colorways: [
      { name: 'M Light White Motorsport', hex: '#F8FAFC' },
      { name: 'Black Storm Metallic', hex: '#1E293B' },
    ],
    addon_gear_name: 'BMW Motorrad Carbon Full Face Helmet',
    addon_gear_price: 52000,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'park_and_sale',
    registration_number: 'TS07HW1000',
    seller_name: 'Vikramaditya Rao',
    seller_phone: '9849055112',
    seller_email: 'vikram.rao@hyderabadmotors.in',
    seller_address: 'Villa 24, Jayabheri Pine Valley, Gachibowli, Hyderabad',
    purchase_cost: 2180000,
    repair_cost: 35000,
    procurement_date: daysAgoDate(5),
    repairs_note: 'Park & Sale consignment — BMW official service record verified, carbon fairing polish.',
    created_at: daysAgoIso(5, 2),
  },
  {
    id: 900004,
    name: 'Ducati Panigale V2',
    brand: 'Ducati',
    category: 'Superbikes',
    price: 2000000,
    year: 2024,
    km: 1800,
    image_url: '/assets/aistudio/Screenshot_2026-10-27_171123_5ece9d25.png',
    gallery_urls: [
      '/assets/aistudio/Screenshot_2026-10-27_171123_5ece9d25.png',
      '/assets/aistudio/Screenshot_2026-10-27_171108_18bf6569.png',
    ],
    status: 'Sold',
    displacement_cc: '955 cc',
    engine_type: 'Superquadro Twin 955 cc',
    max_power: '155 hp',
    acceleration: '3.3s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Unmistakable Italian aerodynamic silhouette with pure cornering poise.',
    colorways: [
      { name: 'Ducati Red', hex: '#DC2626' },
      { name: 'White Star Silk', hex: '#F1F5F9' },
    ],
    addon_gear_name: 'Ducati Corse Alpinestars Boots',
    addon_gear_price: 26000,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'KA03MW2200',
    purchase_cost: 1595000,
    repair_cost: 38000,
    procurement_date: daysAgoDate(9),
    repairs_note: 'Brembo M4.32 pad replacement, chain & sprocket clean, delivered with zero-dep policy.',
    created_at: daysAgoIso(9, 5),
  },
  {
    id: 900005,
    name: 'KTM 1290 Super Duke R',
    brand: 'KTM',
    category: 'Adventure',
    price: 1850000,
    year: 2023,
    km: 1845,
    image_url: '/assets/aistudio/image_b40a39bd.png',
    gallery_urls: [
      '/assets/aistudio/image_b40a39bd.png',
      '/assets/aistudio/image_f4045ab9.png',
    ],
    status: 'Available',
    displacement_cc: '1301 cc',
    engine_type: '1301 cc LC8 V-Twin',
    max_power: '180 hp',
    acceleration: '3.2s',
    fuel_type: 'Petrol',
    location: 'Bengaluru — Indiranagar Experience Center',
    tagline: 'The Beast: uncompromising torque with ultra-light trellis frame.',
    colorways: [
      { name: 'Electric Orange', hex: '#F97316' },
      { name: 'Stealth Matt Black', hex: '#18181B' },
    ],
    addon_gear_name: 'KTM PowerParts Carbon Akrapovič Slip-On',
    addon_gear_price: 68000,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'park_and_sale',
    registration_number: 'TS09PX1290',
    seller_name: 'Karthikeya Reddy',
    seller_phone: '9989112244',
    seller_email: 'karthik.reddy@bengalururiders.in',
    seller_address: '12th Main, HAL 2nd Stage, Indiranagar, Bengaluru',
    purchase_cost: 1845000,
    repair_cost: 62000,
    procurement_date: daysAgoDate(14),
    repairs_note: 'High-cost WP Apex suspension rebuild & new Metzeler M9 RR rubber (price adjusted for quick clearance).',
    created_at: daysAgoIso(14, 1),
  },
  {
    id: 900006,
    name: 'Triumph Street Triple 765 RS',
    brand: 'Triumph',
    category: 'Cruisers',
    price: 1120000,
    year: 2024,
    km: 2450,
    image_url: '/assets/aistudio/image_4a57413d.png',
    gallery_urls: ['/assets/aistudio/image_4a57413d.png'],
    status: 'Sold',
    displacement_cc: '765 cc',
    engine_type: '765 cc Moto2 Triple',
    max_power: '128 hp',
    acceleration: '3.4s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Razor-sharp British middleweight naked with Ohlins & Brembo Stylema.',
    colorways: [
      { name: 'Cosmic Yellow', hex: '#EAB308' },
      { name: 'Silver Ice', hex: '#CBD5E1' },
    ],
    addon_gear_name: 'Triumph Quickshifter & Frame Protectors',
    addon_gear_price: 22500,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS08JR0765',
    purchase_cost: 960000,
    repair_cost: 22000,
    procurement_date: daysAgoDate(24),
    repairs_note: 'Annual service, Triumph ECU diagnostic scan & clutch cable calibration.',
    created_at: daysAgoIso(24, 6),
  },
  // --- BUDGET BIKES & COMMUTERS / SCOOTERS ---
  {
    id: 900007,
    name: 'Royal Enfield Classic 350 Signals',
    brand: 'Royal Enfield',
    category: 'Mid-Range',
    price: 195000,
    year: 2025,
    km: 3100,
    image_url: '/assets/aistudio/image_5cecd00f.png',
    gallery_urls: ['/assets/aistudio/image_5cecd00f.png'],
    status: 'Available',
    displacement_cc: '349 cc',
    engine_type: 'J-Series 349 cc Single',
    max_power: '20.2 hp',
    acceleration: '6.8s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Timeless thump with dual-channel ABS and zero-rattle refined J-series engine.',
    colorways: [
      { name: 'Marsh Grey', hex: '#64748B' },
      { name: 'Desert Sand', hex: '#D6B88D' },
    ],
    addon_gear_name: 'RE Touring Seat & Sump Guard',
    addon_gear_price: 6800,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS07KM3501',
    purchase_cost: 152000,
    repair_cost: 7500,
    procurement_date: daysAgoDate(1),
    repairs_note: 'Engine oil & air filter change, battery load test & chrome detailing.',
    created_at: daysAgoIso(1, 2),
  },
  {
    id: 900008,
    name: 'Yamaha YZF-R15 V4 Racing Blue',
    brand: 'Yamaha',
    category: 'Mid-Range',
    price: 168000,
    year: 2025,
    km: 2400,
    image_url: '/assets/aistudio/image_691c939f.png',
    gallery_urls: ['/assets/aistudio/image_691c939f.png'],
    status: 'Available',
    displacement_cc: '155 cc',
    engine_type: '155 cc LC4V VVA',
    max_power: '18.4 hp',
    acceleration: '5.6s',
    fuel_type: 'Petrol',
    location: 'Hyderabad — Madhapur Tech-Hub Studio',
    tagline: 'Track-bred supersport geometry with quickshifter and traction control.',
    colorways: [
      { name: 'Racing Blue', hex: '#2563EB' },
      { name: 'Dark Knight', hex: '#1E293B' },
    ],
    addon_gear_name: 'MT Thunder 4 SV Racing Helmet',
    addon_gear_price: 8900,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'park_and_sale',
    registration_number: 'TS08RB0155',
    seller_name: 'Sai Kiran Goud',
    seller_phone: '9701456780',
    seller_email: 'saikiran.goud@gmail.com',
    seller_address: 'Flat 304, Pearl Heights, Kukatpally, Hyderabad',
    purchase_cost: 139000,
    repair_cost: 5200,
    procurement_date: daysAgoDate(3),
    repairs_note: 'Park & Sale verified — chain tension, coolant top-up & fairing buffing.',
    created_at: daysAgoIso(3, 4),
  },
  {
    id: 900009,
    name: 'KTM 390 Duke Gen-3',
    brand: 'KTM',
    category: 'Mid-Range',
    price: 295000,
    year: 2025,
    km: 1950,
    image_url: '/assets/aistudio/image_f4045ab9.png',
    gallery_urls: ['/assets/aistudio/image_f4045ab9.png'],
    status: 'Booked',
    displacement_cc: '399 cc',
    engine_type: 'LC4c 399 cc Single',
    max_power: '45.3 hp',
    acceleration: '4.9s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Corner rocket with bi-directional quickshifter and launch control.',
    colorways: [
      { name: 'Electronic Orange', hex: '#F97316' },
      { name: 'Atlantic Blue', hex: '#1D4ED8' },
    ],
    addon_gear_name: 'KTM Tank Bag & Crash Bobbins',
    addon_gear_price: 7500,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS09DK0390',
    purchase_cost: 248000,
    repair_cost: 9500,
    procurement_date: daysAgoDate(6),
    repairs_note: 'First KTM service stamped, brake fluid bleed & TFT software updated.',
    created_at: daysAgoIso(6, 3),
  },
  {
    id: 900010,
    name: 'Honda Activa 6G Premium',
    brand: 'Honda',
    category: 'Scooters',
    price: 85000,
    year: 2026,
    km: 1800,
    image_url: '/assets/aistudio/image_b40a39bd.png',
    gallery_urls: ['/assets/aistudio/image_b40a39bd.png'],
    status: 'Sold',
    displacement_cc: '110 cc',
    engine_type: 'PGM-FI 4-Stroke',
    max_power: '7.8 hp',
    acceleration: '7.9s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'India’s highest selling reliable smart scooter with eSP technology.',
    colorways: [
      { name: 'Matte Axis Grey', hex: '#475569' },
      { name: 'Pearl Siren Blue', hex: '#1E40AF' },
    ],
    addon_gear_name: 'Studds Ninja Elite Flip-up Helmet',
    addon_gear_price: 2400,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS09EQ4200',
    purchase_cost: 65000,
    repair_cost: 3500,
    procurement_date: daysAgoDate(8),
    repairs_note: 'Full scooter inspection, CVT belt lubrication & fresh seat cover.',
    created_at: daysAgoIso(8, 2),
  },
  {
    id: 900011,
    name: 'TVS Ntorq 125 Race XT',
    brand: 'TVS',
    category: 'Scooters',
    price: 94000,
    year: 2025,
    km: 2150,
    image_url: '/assets/aistudio/image_691c939f.png',
    gallery_urls: ['/assets/aistudio/image_691c939f.png'],
    status: 'Available',
    displacement_cc: '125 cc',
    engine_type: 'RT-Fi 3-Valve 124.8 cc',
    max_power: '9.4 hp',
    acceleration: '7.1s',
    fuel_type: 'Petrol',
    location: 'Hyderabad — Madhapur Tech-Hub Studio',
    tagline: 'SmartXonnect split-screen cockpit with punchy Race mode exhaust note.',
    colorways: [
      { name: 'Neon Blue', hex: '#0EA5E9' },
      { name: 'Race Red', hex: '#EF4444' },
    ],
    addon_gear_name: 'TVS Genuine Floor Mat & Guard Kit',
    addon_gear_price: 2100,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'park_and_sale',
    registration_number: 'TS07NT1250',
    seller_name: 'Meghana Sharma',
    seller_phone: '9652345671',
    seller_email: 'meghana.s@outlook.com',
    seller_address: 'Apt 5B, Cyber Nest, Kondapur, Hyderabad',
    purchase_cost: 76000,
    repair_cost: 4000,
    procurement_date: daysAgoDate(12),
    repairs_note: 'Park & Sale verified — spark plug replacement & front disc pad service.',
    created_at: daysAgoIso(12, 5),
  },
  {
    id: 900012,
    name: 'Royal Enfield Hunter 350 Dapper Ash',
    brand: 'Royal Enfield',
    category: 'Mid-Range',
    price: 175000,
    year: 2025,
    km: 2900,
    image_url: '/assets/aistudio/image_5cecd00f.png',
    gallery_urls: ['/assets/aistudio/image_5cecd00f.png'],
    status: 'Sold',
    displacement_cc: '349 cc',
    engine_type: 'J-Series 349 cc Single',
    max_power: '20.2 hp',
    acceleration: '6.5s',
    fuel_type: 'Petrol',
    location: DEFAULT_BRANCH_LOCATION,
    tagline: 'Nimble urban roadster with Tripper navigation & alloy wheels.',
    colorways: [
      { name: 'Dapper Ash', hex: '#64748B' },
      { name: 'Rebel Black', hex: '#0F172A' },
    ],
    addon_gear_name: 'RE Bar End Mirrors & Engine Guard',
    addon_gear_price: 4900,
    warranty_badge: DEFAULT_WARRANTY_BADGE,
    inventory_source: 'own',
    registration_number: 'TS07HK1122',
    purchase_cost: 141000,
    repair_cost: 6000,
    procurement_date: daysAgoDate(18),
    repairs_note: 'Full polish, brake fluid change & RTO NOC readiness verified.',
    created_at: daysAgoIso(18, 3),
  },
];

// ---------------------------------------------------------------------------
// 2. DEMO LEADS (General Showroom CRM + 4 Specialized Lead Desks + Cancellations)
// ---------------------------------------------------------------------------
export const DEMO_LEADS: any[] = [
  // General Showroom CRM (Varied Statuses & Interest Tiers)
  {
    id: 'demo_lead_1',
    customer_name: 'Kiran Varma',
    phone: '9848012345',
    email: 'kiran.varma@gmail.com',
    bike_interested: 'Kawasaki Ninja Z900',
    service_type: 'Test Ride & Finance',
    branch: DEFAULT_BRANCH_LOCATION,
    license_status: 'Valid Heavy Motorcycle License',
    preferred_date: daysAheadDate(2),
    message: 'Enquiring about immediate delivery for Lime Green Z900 with 50% down payment token.',
    status: 'High Interest',
    captured_by: 'Suresh Kumar',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(0, 1, 15),
  },
  {
    id: 'demo_lead_2',
    customer_name: 'Arjun Mehta',
    phone: '9700088991',
    email: 'arjun.mehta@techhyd.in',
    bike_interested: 'Ducati Diavel V4',
    service_type: 'Purchase Booking',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Ready for immediate delivery token transfer if ceramic polish is completed by Friday.',
    status: 'New',
    captured_by: 'Website Portal',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(0, 3, 20),
  },
  {
    id: 'demo_lead_3',
    customer_name: 'Aditya Singhania',
    phone: '9820011223',
    bike_interested: 'BMW S1000RR M-Sport',
    service_type: 'Superbike Inspection',
    branch: 'Hyderabad — Madhapur Tech-Hub Studio',
    message: 'Wants master technician dyno compression printout before locking booking.',
    status: 'Contacted',
    captured_by: 'Suresh Kumar',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(1, 4),
  },
  {
    id: 'demo_lead_4',
    customer_name: 'Rahul Nair',
    phone: '9940123450',
    bike_interested: 'Royal Enfield Classic 350 Signals',
    service_type: 'Test Ride',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Comparing Classic 350 Signals vs Hunter 350 for daily Jubilee Hills commute.',
    status: 'Follow-up',
    captured_by: 'Ramesh Naidu',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(2, 6),
  },
  {
    id: 'demo_lead_5',
    customer_name: 'Pradeep Teja',
    phone: '9550012398',
    bike_interested: 'KTM 1290 Super Duke R',
    service_type: 'Bike Inquiry',
    branch: 'Bengaluru — Indiranagar Experience Center',
    message: 'Just browsing price range; wants callback next month after appraisal.',
    status: 'Low Interest',
    captured_by: 'Website Portal',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(4, 2),
  },
  {
    id: 'demo_lead_6',
    customer_name: 'Ananya Deshmukh',
    phone: '9123456789',
    bike_interested: 'Honda Activa 6G Premium',
    service_type: 'Purchase Booking',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Full payment done via UPI; Delivery Note #4347 generated.',
    status: 'Closed',
    captured_by: 'Ramesh Naidu',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(6, 5),
  },
  // Booking Cancelled leads (for Overview Canceled Bookings widget & Donut Rejected slice)
  {
    id: 'demo_lead_cancel_1',
    customer_name: 'Devansh Kulkarni',
    phone: '9885123098',
    bike_interested: 'Yamaha YZF-R15 V4 Racing Blue',
    service_type: 'Booking Cancelled',
    branch: 'Hyderabad — Madhapur Tech-Hub Studio',
    message: 'BOOKING CANCELLED — Reason: Customer relocating to Pune next week. Refunded ₹15,000 token and returned bike to Available.',
    status: 'Booking Cancelled',
    captured_by: 'Ramesh Naidu',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(0, 5),
  },
  {
    id: 'demo_lead_cancel_2',
    customer_name: 'Nikhil Bhaskar',
    phone: '9347890123',
    bike_interested: 'KTM 390 Duke Gen-3',
    service_type: 'Booking Cancelled',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'BOOKING CANCELLED — Reason: Buyer opted for higher-capacity Z900 upgrade instead.',
    status: 'Rejected',
    captured_by: 'Suresh Kumar',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(3, 7),
  },

  // --- Exchange / Sell Valuation Leads (tab: exchange_leads) ---
  {
    id: 'demo_exch_1',
    customer_name: 'Srikanth Rao',
    phone: '9121234345',
    bike_interested: '2022 Triumph Street Triple RS (Upgrade to Diavel V4)',
    service_type: 'Sell / Exchange Valuation',
    year: '2022',
    km: '9,400 km',
    expected_price: '₹8,80,000',
    condition: 'Mint Condition · Single Owner',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Wants instant 15-min showroom valuation and swap against Ducati Diavel V4.',
    status: 'New',
    captured_by: 'Website Portal',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(0, 2),
  },
  {
    id: 'demo_exch_2',
    customer_name: 'Harish Kalyan',
    phone: '9632145678',
    bike_interested: '2021 Royal Enfield Interceptor 650',
    service_type: 'Exchange Quotation',
    year: '2021',
    km: '14,200 km',
    expected_price: '₹2,35,000',
    condition: 'Good · Full Service History',
    branch: 'Hyderabad — Madhapur Tech-Hub Studio',
    message: 'Selling outright or exchanging for KTM 390 Duke Gen-3.',
    status: 'Contacted',
    captured_by: 'Suresh Kumar',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(2, 3),
  },
  {
    id: 'demo_exch_3',
    customer_name: 'Sameer Qureshi',
    phone: '9000445566',
    bike_interested: '2023 Kawasaki Ninja 400 KRT',
    service_type: 'Sell Bike Trade-In',
    year: '2023',
    km: '6,800 km',
    expected_price: '₹4,45,000',
    condition: 'Showroom Mint · Zero Accidents',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Scheduled physical valuation inspection at Jubilee Hills bay.',
    status: 'Follow-up',
    captured_by: 'Ramesh Naidu',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(5, 1),
  },

  // --- Loan & Finance Leads (tab: loan_leads) ---
  {
    id: 'demo_loan_1',
    customer_name: 'Siddharth Malhotra',
    phone: '9849887766',
    bike_interested: 'Ducati Diavel V4',
    service_type: 'Loan & Finance Application',
    loan_amount: '₹22,00,000',
    tenure: '48 Months',
    employment_type: 'IT Director / Salaried',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Requested HDFC Superbike Prime loan quote @ 8.5% ROI with zero foreclosure option.',
    status: 'New',
    captured_by: 'Website Portal',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(0, 4),
  },
  {
    id: 'demo_loan_2',
    customer_name: 'Pranav Chaitanya',
    phone: '9704561234',
    bike_interested: 'Kawasaki Ninja Z900',
    service_type: 'Finance EMI Plan',
    loan_amount: '₹7,00,000',
    tenure: '36 Months',
    employment_type: 'Business Owner (ITR Available)',
    branch: 'Hyderabad — Madhapur Tech-Hub Studio',
    message: 'CIBIL score 795; KYC & 6-month bank statement ready for same-day sanction.',
    status: 'Contacted',
    captured_by: 'Ramesh Naidu',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(1, 5),
  },
  {
    id: 'demo_loan_3',
    customer_name: 'Deepak Chowdary',
    phone: '9912340987',
    bike_interested: 'Royal Enfield Classic 350 Signals',
    service_type: 'Loan & Finance',
    loan_amount: '₹1,45,000',
    tenure: '24 Months',
    employment_type: 'Salaried',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'IDFC First Bank approval completed; waiting for delivery slot.',
    status: 'Closed',
    captured_by: 'Ramesh Naidu',
    handled_by: 'Ramesh Naidu',
    created_at: daysAgoIso(4, 3),
  },

  // --- Workshop & Dyno Service Leads (tab: service_leads) ---
  {
    id: 'demo_svc_1',
    customer_name: 'Varun Tej',
    phone: '9866112200',
    bike_interested: 'Kawasaki Ninja ZX-10R (2023)',
    service_type: 'Workshop & Dyno Service',
    registration_number: 'TS09ZX1000',
    preferred_date: daysAheadDate(1),
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Book service slot for full Motul 300V oil flush, brake bleed & ECU dyno map check.',
    status: 'New',
    captured_by: 'Website Portal',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(0, 2, 45),
  },
  {
    id: 'demo_svc_2',
    customer_name: 'Abhinav Reddy',
    phone: '9949001122',
    bike_interested: 'Ducati Multistrada V4S',
    service_type: '150-Point PDI & Ceramic Coat',
    registration_number: 'TS08MS0044',
    preferred_date: daysAheadDate(3),
    branch: 'Hyderabad — Madhapur Tech-Hub Studio',
    message: 'Desmo interval inspection + DID gold chain kit installation requested.',
    status: 'Contacted',
    captured_by: 'Suresh Kumar',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(2, 2),
  },
  {
    id: 'demo_svc_3',
    customer_name: 'Tarun Kumar',
    phone: '9490123456',
    bike_interested: 'BMW G310RR',
    service_type: 'Workshop Repair & Detailing',
    registration_number: 'KA01BM3100',
    preferred_date: daysAheadDate(4),
    branch: 'Bengaluru — Indiranagar Experience Center',
    message: 'Annual fork oil refresh and ceramic coat renewal before monsoon ride.',
    status: 'Follow-up',
    captured_by: 'Website Portal',
    handled_by: 'Suresh Kumar',
    created_at: daysAgoIso(3, 6),
  },

  // --- Accessories & Riding Gear Leads (tab: accessories_leads) ---
  {
    id: 'demo_acc_1',
    customer_name: 'Mohammed Farhan',
    phone: '9885544332',
    bike_interested: 'Dainese Misano 2 D-Air Wireless Airbag Suit',
    service_type: 'Accessories & Gear Enquiry',
    branch: DEFAULT_BRANCH_LOCATION,
    message: 'Enquiring about European Size 52 fitting and Ducati Panigale V2 Akrapovic exhaust bundle.',
    status: 'New',
    captured_by: 'Website Portal',
    handled_by: 'Priya Menon',
    created_at: daysAgoIso(0, 1, 30),
  },
  {
    id: 'demo_acc_2',
    customer_name: 'Rohan Malhotra',
    phone: '9848077889',
    bike_interested: 'Akrapovič Titanium Slip-On Racing Exhaust',
    service_type: 'Riding Gear & Exhaust Fitment',
    branch: 'Hyderabad — Madhapur Tech-Hub Studio',
    message: 'Needs workshop fitment quote for Kawasaki Z900 slip-on & Evotech frame sliders.',
    status: 'Contacted',
    captured_by: 'Priya Menon',
    handled_by: 'Priya Menon',
    created_at: daysAgoIso(1, 6),
  },
  {
    id: 'demo_acc_3',
    customer_name: 'Sneha Rao',
    phone: '9177665544',
    bike_interested: 'AGV Pista GP RR Carbon Helmet',
    service_type: 'Accessories Catalogue Order',
    branch: 'Bengaluru — Indiranagar Experience Center',
    message: 'Ordered Medium shell with iridium visor via express air dispatch.',
    status: 'Closed',
    captured_by: 'Priya Menon',
    handled_by: 'Priya Menon',
    created_at: daysAgoIso(5, 4),
  },
];

// ---------------------------------------------------------------------------
// 3. DEMO INVOICES / DELIVERY NOTES (Digital Billing + Customer Ownership Hub)
// ---------------------------------------------------------------------------
export const DEMO_INVOICES: InvoiceItem[] = [
  {
    id: 900101,
    invoice_number: '4347',
    customer_name: 'Ananya Deshmukh',
    mobile: '9123456789',
    vehicle: 'Honda Activa 6G Premium (Matte Axis Grey)',
    reg_number: 'TS 09 EQ 4200',
    price: 85000,
    payment_mode: 'UPI',
    has_echarger: true,
    echarger_details: 'Activa Smart Fast Charger (3.3kW Portable Kit)',
    show_price_view: true,
    show_price_public: true,
    delivery_note: {
      note_no: '4347',
      delivery_time: '11:30 AM',
      delivery_date: formatShortSlashDate(1),
      vehicle_category: 'Scooter',
      owner_name: 'Ananya Deshmukh',
      owner_so: 'D/o. Prakash Deshmukh',
      owner_ro: 'Madhapur, Hyderabad',
      class_of_vehicle: 'Scooter (2-Wheeler)',
      chassis_number: 'ME4JF505AM8124901',
      engine_number: 'JF50E81124901',
      makers_name: 'Honda Motorcycle & Scooter India',
      mfg_month_year: '08/2025',
      body_type: 'Solo Scooter',
      colour: 'Matte Axis Grey',
      seller_name: 'Adarsh Motors',
      seller_so: 'Showroom Stock',
      seller_ro: 'Jubilee Hills, Hyderabad',
      seller_phone: '9014540489',
      dealer_name: 'Adarsh Motors',
      dealer_ms: 'Adarsh Motors Dealership Pvt Ltd',
      purchaser_name: 'Ananya Deshmukh',
      purchaser_so: 'D/o. Prakash Deshmukh',
      purchaser_address: 'Flat 402, Signature Towers, Madhapur, Hyderabad',
    },
    documents: [
      { name: 'RC_Card_TS09EQ4200.jpg', url: '/assets/aistudio/image_f4045ab9.png', type: 'rc', size: '380 KB' },
      { name: 'Bajaj_Allianz_Policy_2026.pdf', url: '/assets/aistudio/image_f4045ab9.png', type: 'insurance', size: '620 KB' },
      { name: 'Vehicle_Handover_Keys_Photo.jpg', url: '/assets/aistudio/image_b40a39bd.png', type: 'photo', size: '910 KB' },
      { name: 'ECharger_Warranty_Card.jpg', url: '/assets/aistudio/image_f4045ab9.png', type: 'echarger', size: '290 KB' },
    ],
    notes: 'Delivery kit, smart charger & Studds helmet provided.',
    created_at: daysAgoIso(1),
  },
  {
    id: 900102,
    invoice_number: '4348',
    customer_name: 'Rajesh Goud',
    mobile: '9440122334',
    vehicle: 'Royal Enfield Hunter 350 Dapper Ash',
    reg_number: 'TS 07 HK 1122',
    price: 175000,
    payment_mode: 'Bank Transfer',
    has_echarger: false,
    show_price_view: true,
    show_price_public: false,
    delivery_note: {
      note_no: '4348',
      delivery_time: '03:45 PM',
      delivery_date: formatShortSlashDate(3),
      vehicle_category: 'M.Cycle',
      owner_name: 'Rajesh Goud',
      owner_so: 'S/o. Mallesh Goud',
      owner_ro: 'Jubilee Hills, Hyderabad',
      class_of_vehicle: 'M.Cycle (Solo)',
      chassis_number: 'ME3J3B5FBK2098741',
      engine_number: 'J3A5FB2098741',
      makers_name: 'Royal Enfield',
      mfg_month_year: '05/2025',
      body_type: 'Motorcycle',
      colour: 'Dapper Ash',
      seller_name: 'Kiran Kumar',
      seller_so: 'S/o. Satyanarayana',
      seller_ro: 'Ameerpet, Hyderabad',
      seller_phone: '9848011223',
      dealer_name: 'Adarsh Motors',
      dealer_ms: 'Adarsh Motors Dealership Pvt Ltd',
      purchaser_name: 'Rajesh Goud',
      purchaser_so: 'S/o. Mallesh Goud',
      purchaser_address: 'House 12-4/A, Jubilee Enclave, Road No. 36, Hyderabad',
    },
    documents: [
      { name: 'RTO_Form_29_30_SmartRC.pdf', url: '/assets/aistudio/image_f4045ab9.png', type: 'rc', size: '450 KB' },
      { name: 'National_Comprehensive_Insurance.pdf', url: '/assets/aistudio/image_f4045ab9.png', type: 'insurance', size: '510 KB' },
      { name: 'Delivery_Ceremony_Photo.jpg', url: '/assets/aistudio/image_b40a39bd.png', type: 'photo', size: '840 KB' },
    ],
    notes: 'RTO transfer Form 29/30 submitted at TS-07 Kondapur.',
    created_at: daysAgoIso(3),
  },
  {
    id: 900103,
    invoice_number: '4349',
    customer_name: 'Gautam Kashyap',
    mobile: '9849556677',
    vehicle: 'Ducati Panigale V2 (Ducati Red)',
    reg_number: 'KA 03 MW 2200',
    price: 2000000,
    payment_mode: 'Finance',
    has_echarger: false,
    show_price_view: true,
    show_price_public: true,
    delivery_note: {
      note_no: '4349',
      delivery_time: '05:15 PM',
      delivery_date: formatShortSlashDate(6),
      vehicle_category: 'M.Cycle',
      owner_name: 'Gautam Kashyap',
      owner_so: 'S/o. Ramesh Kashyap',
      owner_ro: 'Nanakramguda, Hyderabad',
      class_of_vehicle: 'M.Cycle (Superbike)',
      chassis_number: 'ZDMHA01AA0B045312',
      engine_number: 'ZDM955W4A45312',
      makers_name: 'Ducati Motor Holding',
      mfg_month_year: '04/2024',
      body_type: 'Superbike Fairing',
      colour: 'Ducati Red',
      seller_name: 'Adarsh Motors',
      seller_so: 'Certified Showroom Stock',
      seller_ro: 'Jubilee Hills, Hyderabad',
      seller_phone: '9014540489',
      dealer_name: 'Adarsh Motors',
      dealer_ms: 'Adarsh Motors Dealership Pvt Ltd',
      purchaser_name: 'Gautam Kashyap',
      purchaser_so: 'S/o. Ramesh Kashyap',
      purchaser_address: 'Villa 18, Palm Meadows, Nanakramguda, Hyderabad',
    },
    documents: [
      { name: 'Panigale_V2_Smart_RC.jpg', url: '/assets/aistudio/Screenshot_2026-10-27_171123_5ece9d25.png', type: 'rc', size: '410 KB' },
      { name: 'HDFC_Superbike_Loan_NOC.pdf', url: '/assets/aistudio/image_f4045ab9.png', type: 'other', size: '320 KB' },
      { name: 'Showroom_Delivery_Bay.jpg', url: '/assets/aistudio/Screenshot_2026-10-27_171108_18bf6569.png', type: 'photo', size: '890 KB' },
    ],
    notes: 'HDFC Two-Wheeler Superbike Prime Finance sanctioned. Zero-dep insurance active.',
    created_at: daysAgoIso(6),
  },
];

// ---------------------------------------------------------------------------
// 4. DEMO BOOKED PAYMENTS (All 4 booking statuses represented)
// ---------------------------------------------------------------------------
export const DEMO_BOOKING_PAYMENTS: BookingPaymentRecord[] = [
  {
    id: 'demo_bk_1',
    receipt_number: 'BK-2026-301',
    customer_name: 'Karthik Rao',
    mobile: '9849011223',
    city: 'Hyderabad',
    vehicle_name: 'BMW S1000RR M-Sport',
    reg_number: 'TS07HW1000',
    vehicle_category: 'Superbikes',
    total_price: 2350000,
    advance_amount: 350000,
    balance_amount: 2000000,
    payment_mode: 'IMPS / Bank Transfer',
    transaction_ref: 'HDFC9021884122',
    expected_delivery_date: daysAheadDate(4),
    status: 'Advance Paid',
    notes: 'Token locked for BMW S1000RR M-Sport after dyno compression report check.',
    photos: [
      {
        id: 'demo_bk_p1',
        name: 'BMW_Booking_Handover.jpg',
        url: '/assets/aistudio/Screenshot_2026-10-27_171056_6ccfcea2.png',
        label: 'Vehicle Inspection Photo',
      },
    ],
    created_by: 'Suresh Kumar',
    created_at: daysAgoIso(0, 6),
    updated_at: daysAgoIso(0, 6),
  },
  {
    id: 'demo_bk_2',
    receipt_number: 'BK-2026-302',
    customer_name: 'Rishabh Verma',
    mobile: '9912345670',
    city: 'Hyderabad',
    vehicle_name: 'KTM 390 Duke Gen-3',
    reg_number: 'TS09DK0390',
    vehicle_category: 'Mid-Range',
    total_price: 295000,
    advance_amount: 50000,
    balance_amount: 245000,
    payment_mode: 'UPI',
    transaction_ref: 'UPI-632189045112',
    expected_delivery_date: daysAheadDate(2),
    status: 'Balance Pending',
    notes: 'Waiting for IDFC bank disbursement confirmation for ₹2,45,000 balance.',
    photos: [
      {
        id: 'demo_bk_p2',
        name: 'Duke390_UPI_Slip.jpg',
        url: '/assets/aistudio/image_f4045ab9.png',
        label: 'Payment Proof',
      },
    ],
    created_by: 'Ramesh Naidu',
    created_at: daysAgoIso(2, 3),
    updated_at: daysAgoIso(1, 5),
  },
  {
    id: 'demo_bk_3',
    receipt_number: 'BK-2026-298',
    customer_name: 'Gautam Kashyap',
    mobile: '9849556677',
    city: 'Hyderabad',
    vehicle_name: 'Ducati Panigale V2',
    reg_number: 'KA03MW2200',
    vehicle_category: 'Superbikes',
    total_price: 2000000,
    advance_amount: 500000,
    balance_amount: 1500000,
    payment_mode: 'IMPS / Bank Transfer',
    transaction_ref: 'ICICI441098234',
    expected_delivery_date: daysAgoDate(6),
    status: 'Converted to Delivery',
    notes: 'Full balance settled and converted to Delivery Note #4349.',
    photos: [
      {
        id: 'demo_bk_p3',
        name: 'Panigale_V2_Receipt.jpg',
        url: '/assets/aistudio/Screenshot_2026-10-27_171123_5ece9d25.png',
        label: 'Delivery Converted',
      },
    ],
    created_by: 'Adarsh Gupta (Owner)',
    created_at: daysAgoIso(9, 4),
    updated_at: daysAgoIso(6, 2),
  },
  {
    id: 'demo_bk_4',
    receipt_number: 'BK-2026-295',
    customer_name: 'Devansh Kulkarni',
    mobile: '9885123098',
    city: 'Secunderabad',
    vehicle_name: 'Yamaha YZF-R15 V4 Racing Blue',
    reg_number: 'TS08RB0155',
    vehicle_category: 'Mid-Range',
    total_price: 168000,
    advance_amount: 15000,
    balance_amount: 153000,
    payment_mode: 'UPI',
    transaction_ref: 'UPI-REFUND-88901',
    expected_delivery_date: daysAgoDate(1),
    status: 'Cancelled / Refunded',
    notes: 'Customer relocated to Pune; advance token refunded via IMPS.',
    photos: [],
    created_by: 'Ramesh Naidu',
    created_at: daysAgoIso(5, 2),
    updated_at: daysAgoIso(0, 5),
  },
];

// ---------------------------------------------------------------------------
// 5. DEMO SHOWROOM BRANCHES
// ---------------------------------------------------------------------------
export const DEMO_BRANCHES = [
  {
    id: 900201,
    city: 'Hyderabad',
    branch_name: DEFAULT_BRANCH_LOCATION,
    address: DEFAULT_BRANCH_ADDRESS,
    timings: DEFAULT_WORKING_HOURS,
    phone: '+91 9014540489',
    maps_url: 'https://maps.google.com/?q=Jubilee+Hills+Hyderabad',
    maps_query: 'https://maps.google.com/?q=Jubilee+Hills+Hyderabad',
    status: 'Active',
  },
  {
    id: 900202,
    city: 'Hyderabad',
    branch_name: 'Hyderabad — Madhapur Tech-Hub Studio',
    address: 'Opp. Cyber Towers, Hitec City, Madhapur, Hyderabad, Telangana 500081',
    timings: 'Mon–Sat: 10:00 AM – 8:30 PM | Sun: 11:00 AM – 6:00 PM',
    phone: '+91 9014540489',
    maps_url: 'https://maps.google.com/?q=Madhapur+Hyderabad',
    maps_query: 'https://maps.google.com/?q=Madhapur+Hyderabad',
    status: 'Active',
  },
  {
    id: 900203,
    city: 'Bengaluru',
    branch_name: 'Bengaluru — Indiranagar Experience Center',
    address: '100ft Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
    timings: 'Mon–Sat: 10:00 AM – 8:00 PM | Sun: 10:30 AM – 5:30 PM',
    phone: '+91 9876543210',
    maps_url: 'https://maps.google.com/?q=Indiranagar+Bengaluru',
    maps_query: 'https://maps.google.com/?q=Indiranagar+Bengaluru',
    status: 'Active',
  },
  {
    id: 900204,
    city: 'Mumbai',
    branch_name: 'Mumbai — Bandra West Studio',
    address: 'Hill Road, Bandra West, Mumbai, Maharashtra 400050',
    timings: 'Opening Soon — Pre-Bookings Open',
    phone: '+91 9876543210',
    maps_url: 'https://maps.google.com/?q=Bandra+West+Mumbai',
    maps_query: 'https://maps.google.com/?q=Bandra+West+Mumbai',
    status: 'Coming Soon',
  },
];

// ---------------------------------------------------------------------------
// 6. DEMO OWNERS & STAFF ACCOUNTS
// ---------------------------------------------------------------------------
export const DEMO_OWNERS: OwnerAccount[] = [
  {
    id: 'owner_primary',
    name: 'Adarsh Gupta',
    phone: '9014540489',
    relation: 'Primary Owner',
    email: 'kannapavan30@gmail.com',
    altPhone: '+91 9014540489',
    address: 'Plot 48, Road No. 36, Jubilee Hills, Hyderabad',
    personalNotes: 'Managing Director & Primary Super Admin',
    status: 'Active',
    isPrimary: true,
  },
  {
    id: 'demo_owner_family_1',
    name: 'Adarsh Rao (Co-Owner)',
    phone: '9848099887',
    relation: 'Co-Founder & Family Partner',
    email: 'adarsh.rao@adarshmotors.in',
    altPhone: '+91 9848099887',
    address: 'Road No. 45, Jubilee Hills, Hyderabad',
    personalNotes: 'Oversees Superbike Procurement, Park & Sale Approvals & P&L Audits',
    status: 'Active',
    isPrimary: false,
  },
];

export const DEMO_STAFF = [
  {
    id: 900301,
    name: 'Suresh Kumar',
    phone: '9876543210',
    pin: '2026',
    role: 'staff',
    permissions: ['leads', 'exchange_leads', 'service_leads', 'inventory', 'booked_payments'],
    status: 'Active',
  },
  {
    id: 900302,
    name: 'Ramesh Naidu',
    phone: '9849112233',
    pin: '4321',
    role: 'staff',
    permissions: ['leads', 'loan_leads', 'billing', 'booked_payments', 'customers', 'budget_bikes'],
    status: 'Active',
  },
  {
    id: 900303,
    name: 'Priya Menon',
    phone: '9123400112',
    pin: '7788',
    role: 'staff',
    permissions: ['accessories', 'accessories_leads', 'leads', 'section_controls'],
    status: 'Active',
  },
];

// ---------------------------------------------------------------------------
// 7. DEMO AUDIT LOGS (Comprehensive across every module)
// ---------------------------------------------------------------------------
export const DEMO_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'demo_log_1',
    timestamp: daysAgoIso(0, 0, 18),
    staff_name: 'Suresh Kumar',
    staff_phone: '9876543210',
    role: 'staff',
    action_type: 'lead_call',
    module: 'Leads CRM',
    description: 'Called Kiran Varma regarding Kawasaki Ninja Z900 test ride & 50% down payment slot',
    target_id: 'demo_lead_1',
    target_name: 'Kiran Varma (9848012345)',
    details: {
      channel: 'Call',
      handled_by: 'Suresh Kumar',
      customer_phone: '9848012345',
      notes: 'Customer confirmed Jubilee Hills visit this weekend.',
    },
  },
  {
    id: 'demo_log_2',
    timestamp: daysAgoIso(0, 1, 5),
    staff_name: 'Ramesh Naidu',
    staff_phone: '9849112233',
    role: 'staff',
    action_type: 'billing_create',
    module: 'Booked Payments',
    description: 'Updated advance booking receipt BK-2026-302 for Rishabh Verma (₹50,000 via UPI)',
    target_id: 'demo_bk_2',
    target_name: 'BK-2026-302 · KTM 390 Duke Gen-3',
    details: {
      advance_amount: 50000,
      balance_amount: 245000,
      payment_mode: 'UPI',
      handled_by: 'Ramesh Naidu',
    },
  },
  {
    id: 'demo_log_3',
    timestamp: daysAgoIso(0, 2, 10),
    staff_name: 'Adarsh Gupta (Owner)',
    staff_phone: '9014540489',
    role: 'owner',
    action_type: 'inventory_add',
    module: 'Inventory',
    description: 'Added Ducati Diavel V4 (Own Stock · TS09FG4411) to Superbike Fleet',
    target_id: 900001,
    target_name: 'Ducati Diavel V4',
    details: {
      field: 'asking_price',
      after: '₹28,90,000',
      notes: '150-point inspection passed; live on public showroom website.',
    },
  },
  {
    id: 'demo_log_4',
    timestamp: daysAgoIso(0, 4, 25),
    staff_name: 'Priya Menon',
    staff_phone: '9123400112',
    role: 'staff',
    action_type: 'lead_whatsapp',
    module: 'Leads CRM',
    description: 'Sent WhatsApp size chart & fitting invite to Mohammed Farhan for Dainese Misano 2',
    target_id: 'demo_acc_1',
    target_name: 'Mohammed Farhan (9885544332)',
    details: {
      channel: 'WhatsApp',
      handled_by: 'Priya Menon',
      notes: 'Shared Euro 52 availability & workshop installation details.',
    },
  },
  {
    id: 'demo_log_5',
    timestamp: daysAgoIso(1, 3, 15),
    staff_name: 'Ramesh Naidu',
    staff_phone: '9849112233',
    role: 'staff',
    action_type: 'billing_create',
    module: 'Billing',
    description: 'Generated official GST Delivery Note #4347 for Ananya Deshmukh (TS 09 EQ 4200)',
    target_id: '4347',
    target_name: 'Honda Activa 6G Premium',
    details: {
      notes: 'Uploaded 4 verified documents including Smart RC, Bajaj Allianz Insurance & E-Charger card.',
    },
  },
  {
    id: 'demo_log_6',
    timestamp: daysAgoIso(2, 1, 40),
    staff_name: 'Adarsh Gupta (Owner)',
    staff_phone: '9014540489',
    role: 'owner',
    action_type: 'branch_edit',
    module: 'Branches',
    description: 'Updated showroom operating timings for Madhapur Tech-Hub Studio & Indiranagar Center',
    target_id: 900202,
    target_name: 'Hyderabad — Madhapur Tech-Hub Studio',
    details: {
      field: 'timings',
      after: 'Mon–Sat: 10:00 AM – 8:30 PM | Sun: 11:00 AM – 6:00 PM',
    },
  },
  {
    id: 'demo_log_7',
    timestamp: daysAgoIso(3, 5),
    staff_name: 'Adarsh Gupta (Owner)',
    staff_phone: '9014540489',
    role: 'owner',
    action_type: 'settings_edit',
    module: 'Botpress Offers',
    description: 'Enabled Festive Superbike Carnival (ADARSHFEST) automated Botpress & Login offer',
    target_id: 'bp_offer_festive_1',
    target_name: 'Festive Superbike Carnival',
    details: {
      notes: 'Auto-Login: ON, Auto-Chat: ON',
    },
  },
  {
    id: 'demo_log_8',
    timestamp: daysAgoIso(4, 2),
    staff_name: 'Adarsh Gupta (Owner)',
    staff_phone: '9014540489',
    role: 'owner',
    action_type: 'staff_edit',
    module: 'Staff Access',
    description: 'Assigned Accessories & Section Controls permissions to Priya Menon',
    target_id: 900303,
    target_name: 'Priya Menon (+91 9123400112)',
    details: {
      field: 'permissions',
      after: 'accessories, accessories_leads, leads, section_controls',
    },
  },
];

// ---------------------------------------------------------------------------
// 8. DEMO BOTPRESS DISPATCH LOGS
// ---------------------------------------------------------------------------
export const DEMO_BOTPRESS_DISPATCH_LOGS: BotpressDispatchLog[] = [
  {
    id: 'demo_bp_log_1',
    timestamp: daysAgoIso(0, 1, 10),
    trigger: 'customer_login',
    customerPhone: '+91 9848012345',
    offerTitle: 'Festive Superbike Carnival (ADARSHFEST)',
    status: 'Dispatched',
    detail: 'Auto-delivered 0% Loan Processing Fee + 1-Year Free RSA banner upon OTP sign-in.',
  },
  {
    id: 'demo_bp_log_2',
    timestamp: daysAgoIso(0, 4, 30),
    trigger: 'botpress_chat',
    customerPhone: '+91 9121234345',
    offerTitle: 'Weekend Upgrade & Exchange Bonus (UPGRADE15K)',
    status: 'Dispatched',
    detail: 'Triggered inside Botpress chat when visitor asked about Superbike trade-in.',
  },
];
