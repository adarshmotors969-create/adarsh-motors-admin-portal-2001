export type AutoFillCategory = 'Superbike' | 'Supercar' | 'Budget Bike';

export interface VehicleSpecRecord {
  brand: string;
  model: string;
  aliases?: string[];
  displacement_cc: string;
  max_power: string;
  mileage: string;
  fuel_type: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  engine_type: string;
  acceleration: string;
  category: AutoFillCategory;
  tagline?: string;
  suggested_price?: number;
}

export interface RCLookupDetails {
  source: 'live_api' | 'demo_fill';
  registration_number: string;
  brand: string;
  model: string;
  year: number;
  fuel_type: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  owner_name?: string;
  rto_office?: string;
  chassis_number?: string;
  engine_number?: string;
  displacement_cc?: string;
  max_power?: string;
  mileage?: string;
  engine_type?: string;
  acceleration?: string;
  category?: AutoFillCategory;
  tagline?: string;
  suggested_price?: number;
}

export interface RCLookupResponse {
  ok: boolean;
  data?: RCLookupDetails;
  message: string;
  requiresDemoOrEndpoint?: boolean;
}

export interface AutoFillSpecResponse {
  ok: boolean;
  source: 'master_dictionary' | 'gemini_ai' | 'heuristic';
  specs?: VehicleSpecRecord;
  message: string;
}

/**
 * Built-in Master Specification Dictionary for instant offline/zero-latency auto-fill.
 * Covers India's top Superbikes, Budget Bikes/Scooters, and Luxury Supercars.
 */
export const VEHICLE_SPEC_DICTIONARY: VehicleSpecRecord[] = [
  // ================= KAWASAKI =================
  {
    brand: 'Kawasaki',
    model: 'Ninja Z900',
    aliases: ['z900', 'kawasaki z900', 'ninja z900'],
    displacement_cc: '948 cc',
    max_power: '125 hp',
    mileage: '17 km/l',
    fuel_type: 'Petrol',
    engine_type: '948 cc Liquid-Cooled Inline-4',
    acceleration: '3.4s',
    category: 'Superbike',
    tagline: 'Raw inline-4 symphony with aggressive Sugomi attitude.',
    suggested_price: 920000,
  },
  {
    brand: 'Kawasaki',
    model: 'Ninja ZX-10R',
    aliases: ['zx10r', 'zx-10r', 'ninja zx10r'],
    displacement_cc: '998 cc',
    max_power: '203 hp',
    mileage: '15 km/l',
    fuel_type: 'Petrol',
    engine_type: '998 cc WSBK Spec Inline-4',
    acceleration: '2.9s',
    category: 'Superbike',
    tagline: 'WSBK championship pedigree built to dominate track days.',
    suggested_price: 1680000,
  },
  {
    brand: 'Kawasaki',
    model: 'Ninja 650',
    aliases: ['ninja 650', 'z650'],
    displacement_cc: '649 cc',
    max_power: '68 hp',
    mileage: '21 km/l',
    fuel_type: 'Petrol',
    engine_type: '649 cc Parallel-Twin DOHC',
    acceleration: '4.1s',
    category: 'Superbike',
    tagline: 'Balanced twin-cylinder sport tourer for street and highway.',
    suggested_price: 680000,
  },
  {
    brand: 'Kawasaki',
    model: 'Ninja 300',
    aliases: ['ninja 300', 'ninja 400'],
    displacement_cc: '296 cc',
    max_power: '39 hp',
    mileage: '28 km/l',
    fuel_type: 'Petrol',
    engine_type: '296 cc Parallel-Twin Liquid-Cooled',
    acceleration: '5.6s',
    category: 'Superbike',
    tagline: 'Iconic entry supersport with twin-cylinder refinement.',
    suggested_price: 340000,
  },
  // ================= BMW =================
  {
    brand: 'BMW',
    model: 'S1000RR',
    aliases: ['s1000rr', 's1000rr m-sport', 's 1000 rr', 'm1000rr'],
    displacement_cc: '999 cc',
    max_power: '205 hp',
    mileage: '15.6 km/l',
    fuel_type: 'Petrol',
    engine_type: '999 cc ShiftCam Inline-4',
    acceleration: '2.9s',
    category: 'Superbike',
    tagline: 'Track weapon with aerodynamic carbon winglets and ShiftCam tech.',
    suggested_price: 2350000,
  },
  {
    brand: 'BMW',
    model: 'R1250GS Adventure',
    aliases: ['r1250gs', '1250gs', 'r 1250 gs', 'r1300gs'],
    displacement_cc: '1254 cc',
    max_power: '136 hp',
    mileage: '20 km/l',
    fuel_type: 'Petrol',
    engine_type: '1254 cc ShiftCam Boxer Twin',
    acceleration: '3.6s',
    category: 'Superbike',
    tagline: 'Transcontinental adventure flagship built for every terrain.',
    suggested_price: 2150000,
  },
  {
    brand: 'BMW',
    model: 'G310RR',
    aliases: ['g310rr', 'g310r', 'g 310 rr'],
    displacement_cc: '312 cc',
    max_power: '34 hp',
    mileage: '30 km/l',
    fuel_type: 'Petrol',
    engine_type: '312 cc Reverse-Inclined Single',
    acceleration: '6.2s',
    category: 'Budget Bike',
    tagline: 'Sharp motorsport ergonomics with accessible everyday agility.',
    suggested_price: 285000,
  },
  // ================= DUCATI =================
  {
    brand: 'Ducati',
    model: 'Panigale V4',
    aliases: ['panigale v4', 'panigale v4s', 'v4s', 'streetfighter v4'],
    displacement_cc: '1103 cc',
    max_power: '215 hp',
    mileage: '13 km/l',
    fuel_type: 'Petrol',
    engine_type: '1103 cc Desmosedici Stradale V4',
    acceleration: '2.8s',
    category: 'Superbike',
    tagline: 'Pure MotoGP-derived Italian aerodynamics and Desmo V4 scream.',
    suggested_price: 2950000,
  },
  {
    brand: 'Ducati',
    model: 'Panigale V2',
    aliases: ['panigale v2', 'v2'],
    displacement_cc: '955 cc',
    max_power: '155 hp',
    mileage: '16 km/l',
    fuel_type: 'Petrol',
    engine_type: '955 cc Superquadro L-Twin',
    acceleration: '3.3s',
    category: 'Superbike',
    tagline: 'Unmistakable Italian silhouette with razor-sharp cornering poise.',
    suggested_price: 2000000,
  },
  {
    brand: 'Ducati',
    model: 'Diavel V4',
    aliases: ['diavel v4', 'diavel', 'xdiavel'],
    displacement_cc: '1158 cc',
    max_power: '168 hp',
    mileage: '15.5 km/l',
    fuel_type: 'Petrol',
    engine_type: '1158 cc V4 Granturismo',
    acceleration: '3.1s',
    category: 'Superbike',
    tagline: 'Muscular cruiser stance paired with a superbike V4 heart.',
    suggested_price: 2890000,
  },
  {
    brand: 'Ducati',
    model: 'Multistrada V4',
    aliases: ['multistrada', 'multistrada v4'],
    displacement_cc: '1158 cc',
    max_power: '170 hp',
    mileage: '15 km/l',
    fuel_type: 'Petrol',
    engine_type: '1158 cc V4 Granturismo',
    acceleration: '3.4s',
    category: 'Superbike',
    tagline: 'Radar-assisted grand touring capability with V4 thrust.',
    suggested_price: 2450000,
  },
  // ================= HONDA =================
  {
    brand: 'Honda',
    model: 'CBR1000RR-R Fireblade',
    aliases: ['cbr1000rr', 'cbr1000rr-r', 'fireblade', 'cbr 1000'],
    displacement_cc: '999 cc',
    max_power: '214 hp',
    mileage: '15 km/l',
    fuel_type: 'Petrol',
    engine_type: '999 cc Titanium-Rod Inline-4',
    acceleration: '2.9s',
    category: 'Superbike',
    tagline: 'Born for the circuit with MotoGP RC213V engineering.',
    suggested_price: 2450000,
  },
  {
    brand: 'Honda',
    model: 'CBR650R',
    aliases: ['cbr650r', 'cb650r', 'cbr 650'],
    displacement_cc: '649 cc',
    max_power: '94 hp',
    mileage: '20 km/l',
    fuel_type: 'Petrol',
    engine_type: '649 cc Liquid-Cooled Inline-4',
    acceleration: '3.8s',
    category: 'Superbike',
    tagline: 'Silky four-cylinder sports tourer with everyday comfort.',
    suggested_price: 940000,
  },
  {
    brand: 'Honda',
    model: 'Activa 6G',
    aliases: ['activa', 'activa 6g', 'activa 125', 'dio'],
    displacement_cc: '109.5 cc',
    max_power: '7.8 hp',
    mileage: '50 km/l',
    fuel_type: 'Petrol',
    engine_type: '109.5 cc eSP Fan-Cooled PGM-FI',
    acceleration: '8.2s',
    category: 'Budget Bike',
    tagline: 'India’s trusted silent-start commuter scooter with clean papers.',
    suggested_price: 82000,
  },
  {
    brand: 'Honda',
    model: 'CB350RS',
    aliases: ['cb350', 'hness', 'cb350rs', 'unicorn', 'shine'],
    displacement_cc: '348.3 cc',
    max_power: '21 hp',
    mileage: '35 km/l',
    fuel_type: 'Petrol',
    engine_type: '348.3 cc Air-Cooled Single',
    acceleration: '7.5s',
    category: 'Budget Bike',
    tagline: 'Refined thump and timeless modern-classic road presence.',
    suggested_price: 195000,
  },
  // ================= ROYAL ENFIELD =================
  {
    brand: 'Royal Enfield',
    model: 'Classic 350',
    aliases: ['classic 350', 'bullet 350', 'meteor 350', 'hunter 350'],
    displacement_cc: '349 cc',
    max_power: '20.2 hp',
    mileage: '36 km/l',
    fuel_type: 'Petrol',
    engine_type: '349 cc J-Series SOHC Single',
    acceleration: '8.5s',
    category: 'Budget Bike',
    tagline: 'Timeless British-era silhouette with refined J-Series torque.',
    suggested_price: 185000,
  },
  {
    brand: 'Royal Enfield',
    model: 'Continental GT 650',
    aliases: ['continental gt', 'gt 650', 'interceptor 650', 'super meteor 650'],
    displacement_cc: '648 cc',
    max_power: '47 hp',
    mileage: '25 km/l',
    fuel_type: 'Petrol',
    engine_type: '648 cc Parallel-Twin Air-Oil Cooled',
    acceleration: '5.4s',
    category: 'Superbike',
    tagline: 'Authentic twin-cylinder cafe racer with unmistakable rumble.',
    suggested_price: 340000,
  },
  {
    brand: 'Royal Enfield',
    model: 'Himalayan 450',
    aliases: ['himalayan 450', 'himalayan', 'scram 411'],
    displacement_cc: '452 cc',
    max_power: '40 hp',
    mileage: '30 km/l',
    fuel_type: 'Petrol',
    engine_type: '452 cc Sherpa Liquid-Cooled Single',
    acceleration: '5.9s',
    category: 'Budget Bike',
    tagline: 'Purpose-built adventure tourer engineered for high passes.',
    suggested_price: 285000,
  },
  // ================= TRIUMPH / YAMAHA / KTM / SUZUKI / HARLEY =================
  {
    brand: 'Triumph',
    model: 'Street Triple RS',
    aliases: ['street triple', 'triple rs', 'daytona', 'tiger 900'],
    displacement_cc: '765 cc',
    max_power: '128 hp',
    mileage: '19 km/l',
    fuel_type: 'Petrol',
    engine_type: '765 cc Inline-3 Moto2 Derived',
    acceleration: '3.2s',
    category: 'Superbike',
    tagline: 'Razor-sharp British triple with Moto2-derived telemetry.',
    suggested_price: 1120000,
  },
  {
    brand: 'Triumph',
    model: 'Speed 400',
    aliases: ['speed 400', 'scrambler 400x'],
    displacement_cc: '398 cc',
    max_power: '39.5 hp',
    mileage: '28 km/l',
    fuel_type: 'Petrol',
    engine_type: '398 cc TR-Series Liquid-Cooled',
    acceleration: '5.7s',
    category: 'Budget Bike',
    tagline: 'Premium British craftsmanship in an agile 400cc roadster.',
    suggested_price: 235000,
  },
  {
    brand: 'Yamaha',
    model: 'YZF-R1',
    aliases: ['r1', 'yzf r1', 'yzf-r1', 'mt09', 'mt-09'],
    displacement_cc: '998 cc',
    max_power: '200 hp',
    mileage: '14.5 km/l',
    fuel_type: 'Petrol',
    engine_type: '998 cc Crossplane CP4 Inline-4',
    acceleration: '2.9s',
    category: 'Superbike',
    tagline: 'Crossplane CP4 soundtrack with six-axis IMU track mastery.',
    suggested_price: 2100000,
  },
  {
    brand: 'Yamaha',
    model: 'YZF-R15 V4',
    aliases: ['r15', 'r15 v4', 'mt15', 'mt-15'],
    displacement_cc: '155 cc',
    max_power: '18.4 hp',
    mileage: '45 km/l',
    fuel_type: 'Petrol',
    engine_type: '155 cc VVA Liquid-Cooled Single',
    acceleration: '9.5s',
    category: 'Budget Bike',
    tagline: 'Track-inspired VVA sports machine with exceptional efficiency.',
    suggested_price: 168000,
  },
  {
    brand: 'KTM',
    model: '1290 Super Duke R',
    aliases: ['1290', 'super duke', '1390 super duke'],
    displacement_cc: '1301 cc',
    max_power: '180 hp',
    mileage: '14 km/l',
    fuel_type: 'Petrol',
    engine_type: '1301 cc LC8 75° V-Twin',
    acceleration: '3.2s',
    category: 'Superbike',
    tagline: 'The Beast: ferocious V-twin torque in a surgical trellis frame.',
    suggested_price: 1850000,
  },
  {
    brand: 'KTM',
    model: 'Duke 390',
    aliases: ['duke 390', 'rc 390', 'adventure 390', 'duke 250'],
    displacement_cc: '398.6 cc',
    max_power: '45.3 hp',
    mileage: '28 km/l',
    fuel_type: 'Petrol',
    engine_type: '398.6 cc LC4c Liquid-Cooled Single',
    acceleration: '5.2s',
    category: 'Budget Bike',
    tagline: 'Corner rocket packed with quickshifter and cornering ABS.',
    suggested_price: 295000,
  },
  {
    brand: 'Suzuki',
    model: 'Hayabusa',
    aliases: ['hayabusa', 'gsx1300r', 'busa'],
    displacement_cc: '1340 cc',
    max_power: '190 hp',
    mileage: '16 km/l',
    fuel_type: 'Petrol',
    engine_type: '1340 cc DOHC Inline-4',
    acceleration: '3.0s',
    category: 'Superbike',
    tagline: 'Legendary hyperbike icon engineered for effortless 299 km/h poise.',
    suggested_price: 1690000,
  },
  {
    brand: 'Suzuki',
    model: 'Access 125',
    aliases: ['access 125', 'burgman', 'avenis'],
    displacement_cc: '124 cc',
    max_power: '8.7 hp',
    mileage: '48 km/l',
    fuel_type: 'Petrol',
    engine_type: '124 cc SEP Air-Cooled Single',
    acceleration: '8.0s',
    category: 'Budget Bike',
    tagline: 'Refined family scooter with peppy 125cc city pick-up.',
    suggested_price: 78000,
  },
  // ================= BAJAJ / TVS / HARLEY / EV =================
  {
    brand: 'Bajaj',
    model: 'Pulsar NS200',
    aliases: ['pulsar', 'ns200', 'rs200', 'dominar 400', 'pulsar 150'],
    displacement_cc: '199.5 cc',
    max_power: '24.5 hp',
    mileage: '36 km/l',
    fuel_type: 'Petrol',
    engine_type: '199.5 cc Triple-Spark DTS-i',
    acceleration: '7.4s',
    category: 'Budget Bike',
    tagline: 'Perimeter-frame streetfighter delivering punchy city thrills.',
    suggested_price: 135000,
  },
  {
    brand: 'TVS',
    model: 'Apache RR 310',
    aliases: ['apache', 'rr310', 'rtr 160', 'rtr 200', 'jupiter'],
    displacement_cc: '312.2 cc',
    max_power: '34 hp',
    mileage: '32 km/l',
    fuel_type: 'Petrol',
    engine_type: '312.2 cc Reverse-Inclined DOHC',
    acceleration: '6.3s',
    category: 'Budget Bike',
    tagline: 'Wind-tunnel sculpted Indian supersport with ride modes.',
    suggested_price: 255000,
  },
  {
    brand: 'Harley-Davidson',
    model: 'Fat Boy 114',
    aliases: ['fat boy', 'sportster', 'breakout', 'heritage classic', 'x440'],
    displacement_cc: '1868 cc',
    max_power: '94 hp',
    mileage: '16 km/l',
    fuel_type: 'Petrol',
    engine_type: '1868 cc Milwaukee-Eight 114 V-Twin',
    acceleration: '4.4s',
    category: 'Superbike',
    tagline: 'Heavyweight chrome icon powered by Milwaukee-Eight 114 torque.',
    suggested_price: 2250000,
  },
  {
    brand: 'Ather',
    model: '450X',
    aliases: ['ather 450x', 'ola s1', 'chetak', 'iqube'],
    displacement_cc: '6.4 kW PMSM',
    max_power: '8.6 hp',
    mileage: '115 km/charge',
    fuel_type: 'Electric',
    engine_type: '3.7 kWh Li-Ion Electric Drive',
    acceleration: '3.3s (0-40)',
    category: 'Budget Bike',
    tagline: 'Smart connected electric scooter with warp-mode acceleration.',
    suggested_price: 145000,
  },
  // ================= LUXURY CARS / SUPERCARS =================
  {
    brand: 'Porsche',
    model: '911 Carrera',
    aliases: ['911', '911 gt3', '911 turbo', 'cayenne', 'taycan'],
    displacement_cc: '2981 cc',
    max_power: '385 hp',
    mileage: '10.6 km/l',
    fuel_type: 'Petrol',
    engine_type: '3.0L Twin-Turbo Flat-6 PDK',
    acceleration: '3.7s',
    category: 'Supercar',
    tagline: 'Rear-engine German precision icon with timeless silhouette.',
    suggested_price: 18500000,
  },
  {
    brand: 'Lamborghini',
    model: 'Huracan EVO',
    aliases: ['huracan', 'urus', 'aventador', 'revuelto'],
    displacement_cc: '5204 cc',
    max_power: '630 hp',
    mileage: '7.2 km/l',
    fuel_type: 'Petrol',
    engine_type: '5.2L Naturally Aspirated V10',
    acceleration: '2.9s',
    category: 'Supercar',
    tagline: 'Naturally aspirated Italian V10 fury with LDVI dynamic control.',
    suggested_price: 36500000,
  },
  {
    brand: 'Ferrari',
    model: '296 GTB',
    aliases: ['296 gtb', 'f8 tributo', 'roma', '488'],
    displacement_cc: '2992 cc',
    max_power: '819 hp',
    mileage: '8.5 km/l',
    fuel_type: 'Hybrid',
    engine_type: '3.0L Twin-Turbo V6 Plug-In Hybrid',
    acceleration: '2.9s',
    category: 'Supercar',
    tagline: 'Maranello hybrid V6 masterpiece with blistering telemetry.',
    suggested_price: 54000000,
  },
  {
    brand: 'Mercedes-AMG',
    model: 'G63 AMG',
    aliases: ['g63', 'g wagon', 'amg gt', 'c63', 'mercedes'],
    displacement_cc: '3982 cc',
    max_power: '577 hp',
    mileage: '7.5 km/l',
    fuel_type: 'Petrol',
    engine_type: '4.0L Handcrafted Biturbo V8',
    acceleration: '4.5s',
    category: 'Supercar',
    tagline: 'Unmistakable handcrafted V8 luxury off-road flagship.',
    suggested_price: 31500000,
  },
  {
    brand: 'BMW',
    model: 'M4 Competition',
    aliases: ['m4', 'm3', 'm5', 'z4', 'x5m'],
    displacement_cc: '2993 cc',
    max_power: '503 hp',
    mileage: '9.8 km/l',
    fuel_type: 'Petrol',
    engine_type: '3.0L M TwinPower Turbo Inline-6',
    acceleration: '3.5s',
    category: 'Supercar',
    tagline: 'M-engineered twin-turbo coupe built for street and circuit.',
    suggested_price: 14800000,
  },
  {
    brand: 'Audi',
    model: 'R8 V10 Plus',
    aliases: ['r8', 'rs7', 'rs5', 'e-tron gt'],
    displacement_cc: '5204 cc',
    max_power: '610 hp',
    mileage: '7.8 km/l',
    fuel_type: 'Petrol',
    engine_type: '5.2L FSI Quattro V10',
    acceleration: '3.2s',
    category: 'Supercar',
    tagline: 'Mid-engine Quattro supercar combining daily usability and V10 drama.',
    suggested_price: 24500000,
  },
  {
    brand: 'Land Rover',
    model: 'Range Rover Autobiography',
    aliases: ['range rover', 'defender', 'velar', 'svr'],
    displacement_cc: '2997 cc',
    max_power: '394 hp',
    mileage: '10.5 km/l',
    fuel_type: 'Petrol',
    engine_type: '3.0L Ingenium MHEV Straight-6',
    acceleration: '5.8s',
    category: 'Supercar',
    tagline: 'Flagship British luxury SUV with peerless cabin serenity.',
    suggested_price: 26000000,
  },
];

const RTO_PREFIX_MAP: Record<string, string> = {
  TS09: 'RTO Khairatabad (Hyderabad Central)',
  TS07: 'RTO Kondapur (Rangareddy)',
  TS08: 'RTO Medchal (Hyderabad North)',
  TS10: 'RTO Secunderabad',
  TS11: 'RTO Uppal (Hyderabad East)',
  TG09: 'RTO Khairatabad (Hyderabad Central)',
  KA01: 'RTO Koramangala (Bengaluru Central)',
  KA03: 'RTO Indiranagar (Bengaluru East)',
  KA05: 'RTO Jayanagar (Bengaluru South)',
  MH01: 'RTO Tardeo (Mumbai South)',
  MH02: 'RTO Andheri West (Mumbai)',
  MH12: 'RTO Pune Central',
  DL01: 'RTO Mall Road (Delhi North)',
  DL03: 'RTO Sheikh Sarai (Delhi South)',
  TN01: 'RTO Chennai Central',
  AP09: 'RTO Vijayawada',
};

const DEMO_RC_SAMPLES: Array<Omit<RCLookupDetails, 'source' | 'rto_office'>> = [
  {
    registration_number: 'TS09EX9001',
    brand: 'Kawasaki',
    model: 'Ninja Z900',
    year: 2024,
    fuel_type: 'Petrol',
    owner_name: 'Vikramaditya Rao',
    chassis_number: 'JKAZR2E18RA019482',
    engine_number: 'ZR900BE019482',
    displacement_cc: '948 cc',
    max_power: '125 hp',
    mileage: '17 km/l',
    engine_type: '948 cc Liquid-Cooled Inline-4',
    acceleration: '3.4s',
    category: 'Superbike',
    tagline: 'Raw inline-4 symphony with aggressive Sugomi attitude.',
    suggested_price: 920000,
  },
  {
    registration_number: 'TS09FG1000',
    brand: 'BMW',
    model: 'S1000RR',
    year: 2024,
    fuel_type: 'Petrol',
    owner_name: 'Aditya Singhania',
    chassis_number: 'WB10E2105R6G94821',
    engine_number: '104EA1982041',
    displacement_cc: '999 cc',
    max_power: '205 hp',
    mileage: '15.6 km/l',
    engine_type: '999 cc ShiftCam Inline-4',
    acceleration: '2.9s',
    category: 'Superbike',
    tagline: 'Track weapon with aerodynamic carbon winglets and ShiftCam tech.',
    suggested_price: 2350000,
  },
  {
    registration_number: 'KA03MK0911',
    brand: 'Porsche',
    model: '911 Carrera',
    year: 2023,
    fuel_type: 'Petrol',
    owner_name: 'Rohan Deshmukh',
    chassis_number: 'WP0AB2A99PS221847',
    engine_number: 'DKK048291',
    displacement_cc: '2981 cc',
    max_power: '385 hp',
    mileage: '10.6 km/l',
    engine_type: '3.0L Twin-Turbo Flat-6 PDK',
    acceleration: '3.7s',
    category: 'Supercar',
    tagline: 'Rear-engine German precision icon with timeless silhouette.',
    suggested_price: 18500000,
  },
  {
    registration_number: 'TS07HC4412',
    brand: 'Honda',
    model: 'Activa 6G',
    year: 2025,
    fuel_type: 'Petrol',
    owner_name: 'Ananya Sharma',
    chassis_number: 'ME4JF505AM8124901',
    engine_number: 'JF50E81124901',
    displacement_cc: '109.5 cc',
    max_power: '7.8 hp',
    mileage: '50 km/l',
    engine_type: '109.5 cc eSP Fan-Cooled PGM-FI',
    acceleration: '8.2s',
    category: 'Budget Bike',
    tagline: 'India’s trusted silent-start commuter scooter with clean papers.',
    suggested_price: 82000,
  },
];

export function resolveRtoOfficeName(regNumber: string): string {
  const clean = regNumber.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  const prefix4 = clean.slice(0, 4);
  if (RTO_PREFIX_MAP[prefix4]) return RTO_PREFIX_MAP[prefix4];
  const state2 = clean.slice(0, 2);
  if (state2 === 'TS' || state2 === 'TG') return 'Telangana RTA Office';
  if (state2 === 'KA') return 'Karnataka RTO Office';
  if (state2 === 'MH') return 'Maharashtra RTO Office';
  if (state2 === 'AP') return 'Andhra Pradesh RTA Office';
  if (state2 === 'DL') return 'Delhi Transport Department';
  if (state2 === 'TN') return 'Tamil Nadu RTO Office';
  return 'Indian Regional Transport Office (Vahan)';
}

/**
 * Modular RTO / Vahan RC Lookup function.
 * Supports live Surepass / APIClub REST API endpoint via VITE_RTO_RC_API_URL + VITE_RTO_RC_API_KEY,
 * and cleanly provides a zero-error Demo Test Fill mode when live API credentials are not set.
 */
export async function fetchRCDetails(
  regNumber: string,
  options: { useDemo?: boolean } = {}
): Promise<RCLookupResponse> {
  const cleaned = String(regNumber || '').replace(/\s+/g, '').toUpperCase();

  // If Demo Test Fill is requested directly, allow empty input and pick a realistic sample
  if (options.useDemo) {
    const matched =
      DEMO_RC_SAMPLES.find((s) => s.registration_number === cleaned) ||
      DEMO_RC_SAMPLES[
        cleaned
          ? cleaned.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % DEMO_RC_SAMPLES.length
          : 0
      ];
    const finalReg = cleaned.length >= 6 ? cleaned : matched.registration_number;
    return {
      ok: true,
      data: {
        ...matched,
        source: 'demo_fill',
        registration_number: finalReg,
        rto_office: resolveRtoOfficeName(finalReg),
      },
      message: `Demo RC data loaded for ${finalReg} (${matched.brand} ${matched.model}).`,
    };
  }

  if (cleaned.length < 6) {
    return {
      ok: false,
      message: 'Enter a valid Registration or Chassis Number (e.g. TS09EX9001), or click Demo Test Fill.',
    };
  }

  const apiEndpoint = (import.meta as any).env?.VITE_RTO_RC_API_URL as string | undefined;
  const apiKey = (import.meta as any).env?.VITE_RTO_RC_API_KEY as string | undefined;

  if (apiEndpoint && apiEndpoint.trim()) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 9000);
      const response = await fetch(apiEndpoint.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey.trim()}` } : {}),
        },
        body: JSON.stringify({ id_number: cleaned, reg_no: cleaned }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (!response.ok) {
        return {
          ok: false,
          requiresDemoOrEndpoint: true,
          message: `RTO API returned status ${response.status}. You can use Demo Test Fill for testing.`,
        };
      }

      const json = await response.json();
      const payload = json?.data || json?.result || json;
      const brand = String(payload?.maker_description || payload?.brand || payload?.make || '').trim();
      const model = String(payload?.maker_model || payload?.model || '').trim();
      const mfgYearMatch = String(payload?.manufacturing_date || payload?.registration_date || '').match(/\d{4}/);
      const year = mfgYearMatch ? Number(mfgYearMatch[0]) : Number(payload?.year || 2024);
      const rawFuel = String(payload?.fuel_type || 'Petrol').toLowerCase();
      const fuel_type: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' = rawFuel.includes('elec')
        ? 'Electric'
        : rawFuel.includes('dies')
        ? 'Diesel'
        : rawFuel.includes('hyb')
        ? 'Hybrid'
        : 'Petrol';

      const dictMatch = findLocalDictionaryMatch(brand, model);

      return {
        ok: true,
        data: {
          source: 'live_api',
          registration_number: cleaned,
          brand: brand || dictMatch?.brand || 'Kawasaki',
          model: model || dictMatch?.model || 'Ninja Z900',
          year: Number.isFinite(year) && year > 1980 ? year : 2024,
          fuel_type,
          owner_name: String(payload?.owner_name || '').trim() || undefined,
          rto_office: String(payload?.registered_at || resolveRtoOfficeName(cleaned)).trim(),
          chassis_number: String(payload?.vehicle_chasi_number || payload?.chassis_number || '').trim() || undefined,
          engine_number: String(payload?.vehicle_engine_number || payload?.engine_number || '').trim() || undefined,
          displacement_cc: dictMatch?.displacement_cc || (payload?.cubic_capacity ? `${payload.cubic_capacity} cc` : undefined),
          max_power: dictMatch?.max_power,
          mileage: dictMatch?.mileage,
          engine_type: dictMatch?.engine_type,
          acceleration: dictMatch?.acceleration,
          category: dictMatch?.category,
          tagline: dictMatch?.tagline,
          suggested_price: dictMatch?.suggested_price,
        },
        message: `Verified live Vahan RC record for ${cleaned}.`,
      };
    } catch (err: any) {
      return {
        ok: false,
        requiresDemoOrEndpoint: true,
        message: `Live RTO API unavailable (${err?.message || 'network timeout'}). Use Demo Test Fill below.`,
      };
    }
  }

  // Endpoint placeholder mode: cleanly guide admin or match known sample without any runtime error
  const knownSample = DEMO_RC_SAMPLES.find((s) => s.registration_number === cleaned);
  if (knownSample) {
    return {
      ok: true,
      data: {
        ...knownSample,
        source: 'demo_fill',
        rto_office: resolveRtoOfficeName(cleaned),
      },
      message: `Matched showroom RC sample for ${cleaned} (${knownSample.brand} ${knownSample.model}).`,
    };
  }

  return {
    ok: false,
    requiresDemoOrEndpoint: true,
    message: `RTO API placeholder ready (${resolveRtoOfficeName(cleaned)} detected for ${cleaned}). Configure VITE_RTO_RC_API_URL for Surepass/APIClub or click "Demo Test Fill".`,
  };
}

export function findLocalDictionaryMatch(brand: string, model: string): VehicleSpecRecord | null {
  const bNorm = String(brand || '').toLowerCase().trim();
  const mNorm = String(model || '').toLowerCase().trim();
  const combined = `${bNorm} ${mNorm}`.trim();
  if (!combined) return null;

  // 1. Exact or alias hit
  for (const item of VEHICLE_SPEC_DICTIONARY) {
    const itemBrand = item.brand.toLowerCase();
    const itemModel = item.model.toLowerCase();
    if (
      (mNorm && itemModel === mNorm) ||
      (combined === `${itemBrand} ${itemModel}`) ||
      item.aliases?.some((a) => combined.includes(a) || (mNorm && a === mNorm))
    ) {
      return item;
    }
  }

  // 2. Partial keyword match when model is specified
  if (mNorm.length >= 2) {
    for (const item of VEHICLE_SPEC_DICTIONARY) {
      const itemModel = item.model.toLowerCase();
      if (itemModel.includes(mNorm) || mNorm.includes(itemModel)) {
        return item;
      }
    }
  }

  // 3. Brand-only fallback if only brand was typed
  if (bNorm && !mNorm) {
    const brandMatch = VEHICLE_SPEC_DICTIONARY.find((item) =>
      item.brand.toLowerCase().includes(bNorm)
    );
    if (brandMatch) return brandMatch;
  }

  return null;
}

/**
 * Instant Model Spec Auto-Fill:
 * 1) Checks built-in Master Dictionary first (instant, zero latency).
 * 2) Falls back to server-side Gemini AI (/api/vehicle-specs) if not found locally.
 * 3) Gracefully falls back to safe smart heuristics if server AI isn't configured.
 */
export async function autoFillVehicleSpecs(
  brand: string,
  model: string
): Promise<AutoFillSpecResponse> {
  const cleanBrand = String(brand || '').trim();
  const cleanModel = String(model || '').trim();

  if (!cleanBrand && !cleanModel) {
    return {
      ok: false,
      source: 'heuristic',
      message: 'Type a Brand or Model name first (e.g. Kawasaki Z900, BMW S1000RR, Activa, Porsche 911).',
    };
  }

  // Step 1: Instant Master Dictionary lookup
  const localMatch = findLocalDictionaryMatch(cleanBrand, cleanModel);
  if (localMatch) {
    return {
      ok: true,
      source: 'master_dictionary',
      specs: localMatch,
      message: `Auto-filled factory specs for ${localMatch.brand} ${localMatch.model} (${localMatch.category}) from Master Dictionary.`,
    };
  }

  // Step 2: Optional Gemini API Server-Side Fallback
  try {
    const res = await fetch('/api/vehicle-specs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brand: cleanBrand, model: cleanModel }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.ok && data?.specs) {
        return {
          ok: true,
          source: 'gemini_ai',
          specs: data.specs,
          message: `Auto-filled specs for ${data.specs.brand} ${data.specs.model} via Gemini AI fallback.`,
        };
      }
    }
  } catch {
    // Static build or offline — fall through cleanly to heuristic
  }

  // Step 3: Smart deterministic heuristic fallback
  const query = `${cleanBrand} ${cleanModel}`.toLowerCase();
  const isCar = /porsche|ferrari|lamborghini|mercedes|audi|mclaren|bentley|rolls|land rover|range rover|mustang|camaro|bmw m|gt-r|gtr|suv|sedan|coupe/.test(query);
  const isElectric = /ather|ola|chetak|iqube|taycan|ev|electric|ultraviolette/.test(query);
  const isBudget = !isCar && /activa|jupiter|access|splendor|shine|pulsar|apache|unicorn|passion|hf|platina|ct100|dio|scooty|125|150|160|200|250|350/.test(query);

  const category: AutoFillCategory = isCar
    ? 'Supercar'
    : isBudget
    ? 'Budget Bike'
    : 'Superbike';

  const heuristic: VehicleSpecRecord = isCar
    ? {
        brand: cleanBrand || 'Luxury',
        model: cleanModel || 'Performance Coupe',
        displacement_cc: isElectric ? 'Dual Motor EV' : '3996 cc',
        max_power: '510 hp',
        mileage: isElectric ? '420 km/charge' : '8.5 km/l',
        fuel_type: isElectric ? 'Electric' : 'Petrol',
        engine_type: isElectric ? 'AWD Dual Electric Drive' : 'Twin-Turbo V8',
        acceleration: '3.4s',
        category: 'Supercar',
        tagline: `Certified ${cleanBrand} ${cleanModel} curated for collectors.`.trim(),
      }
    : isBudget
    ? {
        brand: cleanBrand || 'Honda',
        model: cleanModel || 'Commuter',
        displacement_cc: isElectric ? '4.0 kW EV' : '125 cc',
        max_power: '11.5 hp',
        mileage: isElectric ? '115 km/charge' : '45 km/l',
        fuel_type: isElectric ? 'Electric' : 'Petrol',
        engine_type: isElectric ? 'PMSM Hub Electric Motor' : '125 cc Fuel-Injected Single',
        acceleration: '7.5s',
        category: 'Budget Bike',
        tagline: 'Inspected commuter with verified RC and warranty.',
      }
    : {
        brand: cleanBrand || 'Superbike',
        model: cleanModel || 'Performance Edition',
        displacement_cc: '998 cc',
        max_power: '175 hp',
        mileage: '16 km/l',
        fuel_type: isElectric ? 'Electric' : 'Petrol',
        engine_type: 'Liquid-Cooled DOHC Performance Engine',
        acceleration: '3.1s',
        category: 'Superbike',
        tagline: `Dyno-checked ${cleanBrand} ${cleanModel} ready for delivery.`.trim(),
      };

  return {
    ok: true,
    source: 'heuristic',
    specs: heuristic,
    message: `Applied smart ${category} estimate for "${cleanBrand} ${cleanModel}". Review specs before saving.`,
  };
}
