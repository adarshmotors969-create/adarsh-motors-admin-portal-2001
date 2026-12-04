import type { SupabaseClient } from '@supabase/supabase-js';
import type { SiteSettings, HeroSlide } from './sectionVisibilitySync';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_WORKING_HOURS,
  DEFAULT_BRANCH_ADDRESS,
  DEFAULT_DEALERSHIP_TAGLINE,
  DEFAULT_DEALERSHIP_SUBTITLE,
  syncSectionVisibilityToSupabase,
  broadcastLiveSync,
} from './sectionVisibilitySync';

export type MasterSectionKey =
  | 'topBanner'
  | 'homeHero'
  | 'budgetCards'
  | 'modelShowcase'
  | 'recommendationQuiz'
  | 'curatedCollections'
  | 'assuredBenefits'
  | 'storeBanner'
  | 'brandGrid'
  | 'riderStories'
  | 'partnerBanners'
  | 'branchesMap'
  | 'sellLeadForm'
  | 'obvCalculator'
  | 'recentChecks'
  | 'loanEmiCalculator'
  | 'servicePackages'
  | 'partsStore'
  | 'myGarage'
  | 'autoNews'
  | 'adBanners'
  | 'floatingWhatsapp'
  | 'footerQuickLinks';

export interface StorefrontBlockMeta {
  key: MasterSectionKey;
  label: string;
  group: 'Header & Hero' | 'Inventory & Discovery' | 'Sell, Finance & Workshop' | 'Editorial, Maps & Footer';
  description: string;
  linkedSiteSettingKey?: keyof SiteSettings;
}

export const STOREFRONT_BLOCK_CATALOG: StorefrontBlockMeta[] = [
  {
    key: 'topBanner',
    label: 'Top Promo Ticker Banner',
    group: 'Header & Hero',
    description: 'Top dealership offer ticker with badge, promo text, and CTA link.',
    linkedSiteSettingKey: 'bannerActive',
  },
  {
    key: 'homeHero',
    label: 'Home Hero Showcase Slider',
    group: 'Header & Hero',
    description: '4-slide hero showcase with headlines, images, CTAs & direct WhatsApp buttons.',
  },
  {
    key: 'budgetCards',
    label: 'Budget & Price Bracket Cards',
    group: 'Inventory & Discovery',
    description: 'Instant price filter tiles (Under ₹1.5L, ₹1.5L–₹4L, ₹4L–₹12L, Flagship ₹12L+).',
  },
  {
    key: 'modelShowcase',
    label: 'Superbikes & Budget Fleet Showcase',
    group: 'Inventory & Discovery',
    description: 'Live certified Superbikes & Mid-Range/Budget Motorcycles showroom floor.',
    linkedSiteSettingKey: 'enableInventoryFleet',
  },
  {
    key: 'recommendationQuiz',
    label: 'Bike Finder Recommendation Quiz',
    group: 'Inventory & Discovery',
    description: 'Interactive 3-step riding style, budget & CC finder recommending matching stock.',
  },
  {
    key: 'curatedCollections',
    label: 'Curated Collections & Stories Rail',
    group: 'Inventory & Discovery',
    description: 'Track Ready, Low-KM Collectors, Daily Commuters & Touring-Prepped collections.',
  },
  {
    key: 'assuredBenefits',
    label: 'Adarsh Assured 150-Pt Benefits',
    group: 'Inventory & Discovery',
    description: 'Certified inspection checklist, buyback guarantee & clean RTO paperwork pillars.',
  },
  {
    key: 'storeBanner',
    label: 'VIP Showroom & Concierge Banner',
    group: 'Inventory & Discovery',
    description: 'Dedicated test-ride & private viewing concierge spotlight strip.',
    linkedSiteSettingKey: 'enableTestRide',
  },
  {
    key: 'brandGrid',
    label: 'Featured Brands Grid',
    group: 'Inventory & Discovery',
    description: 'Quick-filter tiles by manufacturer (Ducati, Kawasaki, BMW, Triumph, Royal Enfield, Honda).',
  },
  {
    key: 'riderStories',
    label: 'Rider Stories & Delivery Club',
    group: 'Inventory & Discovery',
    description: 'Owner delivery highlights & Sunday breakfast ride community club.',
    linkedSiteSettingKey: 'enableCommunityRides',
  },
  {
    key: 'partnerBanners',
    label: 'Sponsored Partner Spotlight',
    group: 'Editorial, Maps & Footer',
    description: 'Partner & between-listings sponsor campaign strip synced from Ad Manager.',
  },
  {
    key: 'branchesMap',
    label: 'Showroom Branches & Maps',
    group: 'Editorial, Maps & Footer',
    description: 'Interactive Google Maps embeds, timings & direct phone numbers for all branches.',
    linkedSiteSettingKey: 'enableBranchLocations',
  },
  {
    key: 'sellLeadForm',
    label: 'Sell / Exchange Your Bike Desk',
    group: 'Sell, Finance & Workshop',
    description: 'Instant trade-in lead capture with doorstep valuation & immediate payout promise.',
    linkedSiteSettingKey: 'enableSellBike',
  },
  {
    key: 'obvCalculator',
    label: 'AMV / Instant Valuation Estimator',
    group: 'Sell, Finance & Workshop',
    description: 'Interactive bike resale valuation calculator by brand, year, KM & condition.',
  },
  {
    key: 'recentChecks',
    label: 'Recent Showroom Valuations Feed',
    group: 'Sell, Finance & Workshop',
    description: 'Live ticker of recently evaluated superbikes & commuter machines at Adarsh Motors.',
  },
  {
    key: 'loanEmiCalculator',
    label: 'Loan & Superbike EMI Calculator',
    group: 'Sell, Finance & Workshop',
    description: 'Live monthly EMI estimator with configurable interest rate, tenure & instant finance lead.',
    linkedSiteSettingKey: 'enableEmiCalculator',
  },
  {
    key: 'servicePackages',
    label: 'Workshop, Dyno & Service Packages',
    group: 'Sell, Finance & Workshop',
    description: 'Bookable Motul 300V flush, Desmo/valve prep & annual showroom service packages.',
    linkedSiteSettingKey: 'enableWorkshopBooking',
  },
  {
    key: 'partsStore',
    label: 'Accessories, Riding Gear & Parts Store',
    group: 'Sell, Finance & Workshop',
    description: 'Live parts & gear showcase with stock alerts, specs zoom & shipping fee summary.',
    linkedSiteSettingKey: 'enableAccessoriesSection',
  },
  {
    key: 'myGarage',
    label: 'My Garage & Ownership RC Hub',
    group: 'Sell, Finance & Workshop',
    description: 'OTP-protected buyer portal for invoices, delivery notes & RTO paper transfer status.',
    linkedSiteSettingKey: 'enableCustomerHub',
  },
  {
    key: 'autoNews',
    label: 'Auto News, Launches & Reviews',
    group: 'Editorial, Maps & Footer',
    description: 'Editorial feed of showroom inspections, bike launches & road test stories.',
  },
  {
    key: 'adBanners',
    label: 'Brand Ad Manager Placements',
    group: 'Editorial, Maps & Footer',
    description: 'Hero & detail-page sponsor ad placements synced directly from Ad Manager.',
  },
  {
    key: 'floatingWhatsapp',
    label: 'Floating Smart WhatsApp Concierge',
    group: 'Editorial, Maps & Footer',
    description: 'Sticky smart WhatsApp desk router directing riders to the exact right showroom desk.',
  },
  {
    key: 'footerQuickLinks',
    label: 'Dealership Legacy & Footer Directory',
    group: 'Editorial, Maps & Footer',
    description: 'Showroom heritage stats, helpline directory, social links, copyright & quick links.',
  },
];

export const DEFAULT_SECTION_ORDER: MasterSectionKey[] = STOREFRONT_BLOCK_CATALOG.map((b) => b.key);

export interface MasterHeroSlide {
  id: number | string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  secondaryText: string;
  buttonTarget: string;
  isActive: boolean;
}

export interface MasterBudgetCard {
  id: string;
  label: string;
  sublabel: string;
  badge: string;
  minPrice: number;
  maxPrice: number;
  ctaText: string;
}

export interface MasterServicePackage {
  id: string;
  name: string;
  priceText: string;
  badge: string;
  summary: string;
}

export interface MasterFooterLink {
  id: string;
  label: string;
  target: string;
}

export interface MasterCmsTheme {
  primaryColor: string;
  accentColor: string;
  headingScale: 'Compact' | 'Standard' | 'Large' | 'Extra Large';
  cardRadius: 'Sharp' | 'Rounded' | 'Pill';
  spacingDensity: 'Compact' | 'Normal' | 'Spacious';
}

export interface MasterCmsCopy {
  headerTicker: {
    dealershipName: string;
    tagline: string;
    tickerBadge: string;
    tickerText: string;
    tickerCtaText: string;
    tickerCtaLink: string;
    otpLoginLabel: string;
    whatsappButtonLabel: string;
  };
  heroSlides: MasterHeroSlide[];
  budgetCards: {
    sectionBadge: string;
    sectionHeading: string;
    sectionSubheading: string;
    cards: MasterBudgetCard[];
  };
  homeAndQuiz: {
    modelShowcaseBadge: string;
    modelShowcaseHeading: string;
    modelShowcaseSubheading: string;
    budgetShowcaseHeading: string;
    budgetShowcaseSubheading: string;
    quizBadge: string;
    quizHeading: string;
    quizSubheading: string;
    quizCtaText: string;
    curatedHeading: string;
    curatedSubheading: string;
    assuredBadge: string;
    assuredHeading: string;
    assuredPoints: string;
    storeBannerBadge: string;
    storeBannerTitle: string;
    storeBannerSubtitle: string;
    storeBannerCta: string;
    brandGridHeading: string;
    riderStoriesHeading: string;
    riderStoriesSubheading: string;
    riderStoriesCta: string;
  };
  sellAndAmv: {
    sellBadge: string;
    sellHeading: string;
    sellSubheading: string;
    sellCtaText: string;
    obvBadge: string;
    obvHeading: string;
    obvSubheading: string;
    obvCtaText: string;
    recentChecksHeading: string;
    recentChecksItems: string;
  };
  loansAndEmi: {
    badge: string;
    heading: string;
    subheading: string;
    defaultInterestRate: number;
    maxTenureMonths: number;
    processingFeeText: string;
    ctaText: string;
    eligibilityNote: string;
  };
  serviceAndWorkshop: {
    badge: string;
    heading: string;
    subheading: string;
    ctaText: string;
    packages: MasterServicePackage[];
  };
  partsAndShipping: {
    badge: string;
    heading: string;
    subheading: string;
    ctaText: string;
    standardShippingFee: string;
    freeShippingThreshold: string;
    expressDispatchFee: string;
    workshopFitmentFee: string;
    gstNote: string;
  };
  myGarage: {
    badge: string;
    heading: string;
    subheading: string;
    lookupPlaceholder: string;
    ctaText: string;
    supportNote: string;
  };
  showroomAndPhones: {
    mainAddress: string;
    workingHours: string;
    salesPhone: string;
    whatsapp: string;
    whatsappGreeting: string;
    superbikesPhone: string;
    budgetBikesPhone: string;
    accessoriesPhone: string;
    servicePhone: string;
    tradeInPhone: string;
    testRidePhone: string;
    financePhone: string;
    billingPhone: string;
    branchesPhone: string;
    communityPhone: string;
    rsaPhone: string;
    ownerPhone: string;
  };
  footer: {
    companySubtitle: string;
    helplinesTitle: string;
    quickLinksHeading: string;
    copyrightText: string;
    disclaimerText: string;
    quickLinks: MasterFooterLink[];
  };
}

export interface StorefrontMasterCms {
  version: number;
  sectionVisibility: Record<MasterSectionKey, boolean>;
  sectionOrder: MasterSectionKey[];
  copy: MasterCmsCopy;
  theme: MasterCmsTheme;
  updatedAt?: string;
}

export const DEFAULT_MASTER_THEME: MasterCmsTheme = {
  primaryColor: '#DC2626',
  accentColor: '#0D9488',
  headingScale: 'Standard',
  cardRadius: 'Rounded',
  spacingDensity: 'Normal',
};

function mapHeroSlidesToMaster(slides?: HeroSlide[]): MasterHeroSlide[] {
  const source = Array.isArray(slides) && slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
  const padded: HeroSlide[] = [...source];
  while (padded.length < 4) {
    const fallback = DEFAULT_HERO_SLIDES[padded.length % DEFAULT_HERO_SLIDES.length];
    padded.push({ ...fallback, id: padded.length + 1 });
  }
  return padded.slice(0, 4).map((s, idx) => ({
    id: s.id ?? idx + 1,
    badge: s.badge || `Showroom Spotlight #${idx + 1}`,
    title: s.title || `Adarsh Motors Featured Slide ${idx + 1}`,
    subtitle: s.subtitle || s.description || 'Certified 150-point inspected machines ready for delivery.',
    image: s.image || '/assets/aistudio/image_f4045ab9.png',
    ctaText: s.ctaText || s.buttonText || 'Explore Inventory',
    secondaryText: 'WhatsApp Superbikes',
    buttonTarget: s.buttonTarget || '#superbikes',
    isActive: s.isActive !== false,
  }));
}

export function createDefaultMasterCms(settings?: Partial<SiteSettings>): StorefrontMasterCms {
  const visibility: Record<MasterSectionKey, boolean> = {
    topBanner: settings?.bannerActive !== false,
    homeHero: true,
    budgetCards: true,
    modelShowcase: settings?.enableInventoryFleet !== false,
    recommendationQuiz: true,
    curatedCollections: true,
    assuredBenefits: true,
    storeBanner: settings?.enableTestRide !== false,
    brandGrid: true,
    riderStories: settings?.enableCommunityRides !== false,
    partnerBanners: true,
    branchesMap: settings?.enableBranchLocations !== false,
    sellLeadForm: settings?.enableSellBike !== false,
    obvCalculator: true,
    recentChecks: true,
    loanEmiCalculator: settings?.enableEmiCalculator !== false,
    servicePackages: settings?.enableWorkshopBooking !== false,
    partsStore: settings?.enableAccessoriesSection !== false,
    myGarage: settings?.enableCustomerHub !== false,
    autoNews: true,
    adBanners: true,
    floatingWhatsapp: true,
    footerQuickLinks: true,
  };

  return {
    version: 1,
    sectionVisibility: visibility,
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    theme: { ...DEFAULT_MASTER_THEME },
    copy: {
      headerTicker: {
        dealershipName: settings?.dealershipName || 'ADARSH MOTORS DEALERSHIP PVT LTD',
        tagline: settings?.tagline || DEFAULT_DEALERSHIP_TAGLINE,
        tickerBadge: settings?.bannerBadge || 'MONSOON SUPERBIKE FEST',
        tickerText:
          settings?.bannerText ||
          'Zero-Downpayment Finance & Instant Delivery on Verified Superbikes & Budget Bikes!',
        tickerCtaText: settings?.bannerCtaText || 'Explore Offers',
        tickerCtaLink: settings?.bannerCtaLink || '#superbikes',
        otpLoginLabel: 'Customer OTP Login',
        whatsappButtonLabel: 'WhatsApp',
      },
      heroSlides: mapHeroSlidesToMaster(settings?.heroSlides),
      budgetCards: {
        sectionBadge: 'Shop By Budget',
        sectionHeading: 'Choose Your Price Bracket',
        sectionSubheading:
          'Jump straight to verified showroom machines tailored for daily rides, track days, or flagship touring.',
        cards: [
          {
            id: 'under_1_5l',
            label: 'Under ₹1.5 Lakh',
            sublabel: 'Scooters & City Commuters',
            badge: 'Daily Value',
            minPrice: 0,
            maxPrice: 150000,
            ctaText: 'View Commuters',
          },
          {
            id: '1_5l_4l',
            label: '₹1.5L – ₹4 Lakh',
            sublabel: '300cc–400cc & Cruisers',
            badge: 'Most Popular',
            minPrice: 150001,
            maxPrice: 400000,
            ctaText: 'Explore Mid-Range',
          },
          {
            id: '4l_12l',
            label: '₹4L – ₹12 Lakh',
            sublabel: 'Inline-4 & Adventure Twins',
            badge: 'Performance',
            minPrice: 400001,
            maxPrice: 1200000,
            ctaText: 'See Superbikes',
          },
          {
            id: 'above_12l',
            label: 'Flagship ₹12L+',
            sublabel: 'Ducati, BMW & Supercars',
            badge: 'Collector Grade',
            minPrice: 1200001,
            maxPrice: 99999999,
            ctaText: 'Inspect Flagships',
          },
        ],
      },
      homeAndQuiz: {
        modelShowcaseBadge: 'Live Showroom Stock',
        modelShowcaseHeading: 'Superbikes & Supercars Collection',
        modelShowcaseSubheading: 'Certified Superbikes, Supercars, Cruisers & Adventure machines',
        budgetShowcaseHeading: 'Mid-Range, Budget Bikes & Scooters',
        budgetShowcaseSubheading:
          'Mid-Range Motorcycles, Budget Bikes, Commuters & Scooters with clean paperwork',
        quizBadge: 'Smart Bike Finder',
        quizHeading: 'Not Sure Which Machine Fits You?',
        quizSubheading:
          'Pick your riding style, budget & preferred CC to see instant matching bikes on our floor.',
        quizCtaText: 'Find My Bike',
        curatedHeading: 'Curated Showroom Collections',
        curatedSubheading: 'Handpicked lineups sorted by riding DNA and odometer mileage.',
        assuredBadge: '150-Point Certification',
        assuredHeading: 'Why Adarsh Motors Assured',
        assuredPoints:
          '150-Point Mechanical Audit | 100% Legal RTO Paper Transfer | Verified Odometer Guarantee | Instant Finance Approval',
        storeBannerBadge: 'VIP Showroom Experience',
        storeBannerTitle: 'Schedule VIP Test Ride & Private Viewing',
        storeBannerSubtitle:
          'Book guided weekend studio rides and physical superbike inspections with our showroom marshals.',
        storeBannerCta: 'Reserve Test Ride',
        brandGridHeading: 'Browse By Iconic Marque',
        riderStoriesHeading: 'VIP Riders & Sunday Breakfast Rides',
        riderStoriesSubheading:
          'Join 2,500+ Adarsh Motors riders for curated highway breakfast runs and track-day experiences.',
        riderStoriesCta: 'Join VIP Club',
      },
      sellAndAmv: {
        sellBadge: 'Trade-In Desk',
        sellHeading: 'Sell / Exchange Your Bike',
        sellSubheading:
          '15-minute doorstep valuation, instant bank payout, and 100% legal RTO transfer guarantee.',
        sellCtaText: 'Get Instant Valuation',
        obvBadge: 'AMV Estimator',
        obvHeading: 'Adarsh Market Value (AMV) Calculator',
        obvSubheading: 'Check an indicative buyback & exchange range for your motorcycle in seconds.',
        obvCtaText: 'Lock Quote on WhatsApp',
        recentChecksHeading: 'Recent Showroom Valuations',
        recentChecksItems:
          '2023 Kawasaki Z900 (4,200 km) — Evaluated ₹8.10L | 2022 BMW S1000RR (3,800 km) — Evaluated ₹18.40L | 2024 RE Classic 350 (5,100 km) — Evaluated ₹1.78L',
      },
      loansAndEmi: {
        badge: 'Showroom Finance Desk',
        heading: 'Superbike & Bike EMI Estimator',
        subheading: 'Same-day loan sanction with leading private banks & NBFC partners.',
        defaultInterestRate: settings?.defaultEmiInterestRate || 8.5,
        maxTenureMonths: settings?.defaultMaxEmiTenureMonths || 60,
        processingFeeText: '0% Foreclosure after 12 EMIs · Min Downpayment 15%',
        ctaText: 'Apply for Loan / Finance',
        eligibilityNote: 'PAN, Aadhaar & 6-month bank statement for 2-hour pre-approval.',
      },
      serviceAndWorkshop: {
        badge: 'Service Section',
        heading: 'Service, Workshop & Dyno Hub',
        subheading:
          'Motul 300V oil flushes, ECU dyno tuning, brake bleed & laser alignment by master technicians.',
        ctaText: 'Book Service Slot',
        packages: [
          {
            id: 'pkg_check',
            name: 'Pre-Ride 50-Pt Health Check',
            priceText: '₹1,499',
            badge: 'Express 45 Min',
            summary: 'OBD diagnostic scan, chain slack & lube, brake pad gauge & battery load test.',
          },
          {
            id: 'pkg_motul',
            name: 'Motul 300V Synthetic Spa',
            priceText: '₹6,999',
            badge: 'Most Booked',
            summary: 'Motul 300V 10W40/15W50 oil + OEM filter, coolant top-up & throttle body sync.',
          },
          {
            id: 'pkg_desmo',
            name: 'Superbike Dyno & Track Prep',
            priceText: '₹14,500',
            badge: 'Master Tech',
            summary: 'Valve clearance check, Brembo DOT 5.1 bleed, suspension sag setup & dyno run.',
          },
        ],
      },
      partsAndShipping: {
        badge: 'Accessories & Gear Desk',
        heading: 'Superbike Accessories, Gear & Parts Store',
        subheading: '100% Authentic Racing Exhausts, Carbon Fiber, Tyres & Track Protection with GST invoice.',
        ctaText: 'Order Gear',
        standardShippingFee: '₹199 Pan-India Insured Shipping',
        freeShippingThreshold: 'Free Shipping above ₹15,000',
        expressDispatchFee: '₹450 Same-Day Hyderabad Rider Drop',
        workshopFitmentFee: 'Free Workshop Fitment at Showroom',
        gstNote: 'All prices inclusive of GST billing & OEM serial warranty.',
      },
      myGarage: {
        badge: 'RTO & Invoices',
        heading: 'My Garage · Buyer Ownership & RC Transfer Hub',
        subheading:
          'OTP-verified buyer lookup to download delivery notes, digital GST invoices & live RC transfer progress.',
        lookupPlaceholder: 'Enter buyer mobile (e.g. 9123456789)',
        ctaText: 'Check RC Status',
        supportNote: 'Need expedited NOC or hypothecation cancellation? Call RTO Desk directly.',
      },
      showroomAndPhones: {
        mainAddress: settings?.address || DEFAULT_BRANCH_ADDRESS,
        workingHours: settings?.workingHours || DEFAULT_WORKING_HOURS,
        salesPhone: settings?.salesPhone || '+91 9014540489',
        whatsapp: settings?.whatsapp || '+91 9014540489',
        whatsappGreeting:
          settings?.whatsappGreeting ||
          'Hello Adarsh Motors, I visited your storefront and would like details on a superbike.',
        superbikesPhone: settings?.superbikesPhone || settings?.salesPhone || '+91 9014540489',
        budgetBikesPhone: settings?.budgetBikesPhone || settings?.salesPhone || '+91 9014540489',
        accessoriesPhone: settings?.accessoriesPhone || settings?.salesPhone || '+91 9014540489',
        servicePhone: settings?.servicePhone || '+91 9014540489',
        tradeInPhone: settings?.tradeInPhone || settings?.salesPhone || '+91 9014540489',
        testRidePhone: settings?.testRidePhone || settings?.salesPhone || '+91 9014540489',
        financePhone: settings?.financePhone || settings?.salesPhone || '+91 9014540489',
        billingPhone: settings?.billingPhone || '+91 9014540489',
        branchesPhone: settings?.branchesPhone || settings?.salesPhone || '+91 9014540489',
        communityPhone: settings?.communityPhone || settings?.salesPhone || '+91 9014540489',
        rsaPhone: settings?.rsaPhone || '+91 9014540489',
        ownerPhone: settings?.ownerPhone || settings?.salesPhone || '+91 9014540489',
      },
      footer: {
        companySubtitle: settings?.subtitle || DEFAULT_DEALERSHIP_SUBTITLE,
        helplinesTitle: 'Dedicated Section Call & WhatsApp Helplines (Live Synced from Admin)',
        quickLinksHeading: 'Quick Storefront Jump Links',
        copyrightText: `© ${new Date().getFullYear()} Adarsh Motors Dealership Pvt Ltd. All rights reserved.`,
        disclaimerText:
          'All pre-owned motorcycles undergo a 150-point inspection and verified odometer check prior to listing.',
        quickLinks: [
          { id: 'ql_1', label: 'Superbikes Collection', target: '#superbikes' },
          { id: 'ql_2', label: 'Mid-Range & Budget Bikes', target: '#budget-bikes' },
          { id: 'ql_3', label: 'Accessories & Riding Gear', target: '#accessories' },
          { id: 'ql_4', label: 'Bike EMI Calculator', target: '#finance' },
          { id: 'ql_5', label: 'My Garage & RC Transfer', target: '#ownership-hub' },
          { id: 'ql_6', label: 'Showroom Locations', target: '#locations' },
        ],
      },
    },
  };
}

export function normalizeMasterCms(
  raw: any,
  settings?: Partial<SiteSettings>
): StorefrontMasterCms {
  const defaults = createDefaultMasterCms(settings);
  if (!raw || typeof raw !== 'object') return defaults;

  const validKeys = new Set<MasterSectionKey>(DEFAULT_SECTION_ORDER);
  const rawOrder: MasterSectionKey[] = Array.isArray(raw.sectionOrder)
    ? raw.sectionOrder.filter((k: any): k is MasterSectionKey => validKeys.has(k))
    : [];
  const mergedOrder = [...rawOrder];
  for (const k of DEFAULT_SECTION_ORDER) {
    if (!mergedOrder.includes(k)) mergedOrder.push(k);
  }

  const rawVis = raw.sectionVisibility && typeof raw.sectionVisibility === 'object' ? raw.sectionVisibility : {};
  const mergedVisibility = { ...defaults.sectionVisibility };
  for (const k of DEFAULT_SECTION_ORDER) {
    if (typeof rawVis[k] === 'boolean') {
      mergedVisibility[k] = rawVis[k];
    }
  }

  const rawCopy = raw.copy && typeof raw.copy === 'object' ? raw.copy : {};
  const rawTheme = raw.theme && typeof raw.theme === 'object' ? raw.theme : {};

  return {
    version: 1,
    sectionVisibility: mergedVisibility,
    sectionOrder: mergedOrder,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    theme: {
      primaryColor: rawTheme.primaryColor || defaults.theme.primaryColor,
      accentColor: rawTheme.accentColor || defaults.theme.accentColor,
      headingScale: ['Compact', 'Standard', 'Large', 'Extra Large'].includes(rawTheme.headingScale)
        ? rawTheme.headingScale
        : defaults.theme.headingScale,
      cardRadius: ['Sharp', 'Rounded', 'Pill'].includes(rawTheme.cardRadius)
        ? rawTheme.cardRadius
        : defaults.theme.cardRadius,
      spacingDensity: ['Compact', 'Normal', 'Spacious'].includes(rawTheme.spacingDensity)
        ? rawTheme.spacingDensity
        : defaults.theme.spacingDensity,
    },
    copy: {
      headerTicker: { ...defaults.copy.headerTicker, ...(rawCopy.headerTicker || {}) },
      heroSlides:
        Array.isArray(rawCopy.heroSlides) && rawCopy.heroSlides.length > 0
          ? mapHeroSlidesToMaster(
              rawCopy.heroSlides.map((s: any, i: number) => ({
                ...defaults.copy.heroSlides[i % 4],
                ...s,
                buttonText: s?.ctaText || s?.buttonText,
              }))
            )
          : defaults.copy.heroSlides,
      budgetCards: {
        ...defaults.copy.budgetCards,
        ...(rawCopy.budgetCards || {}),
        cards:
          Array.isArray(rawCopy.budgetCards?.cards) && rawCopy.budgetCards.cards.length > 0
            ? rawCopy.budgetCards.cards
            : defaults.copy.budgetCards.cards,
      },
      homeAndQuiz: { ...defaults.copy.homeAndQuiz, ...(rawCopy.homeAndQuiz || {}) },
      sellAndAmv: { ...defaults.copy.sellAndAmv, ...(rawCopy.sellAndAmv || {}) },
      loansAndEmi: { ...defaults.copy.loansAndEmi, ...(rawCopy.loansAndEmi || {}) },
      serviceAndWorkshop: {
        ...defaults.copy.serviceAndWorkshop,
        ...(rawCopy.serviceAndWorkshop || {}),
        packages:
          Array.isArray(rawCopy.serviceAndWorkshop?.packages) &&
          rawCopy.serviceAndWorkshop.packages.length > 0
            ? rawCopy.serviceAndWorkshop.packages
            : defaults.copy.serviceAndWorkshop.packages,
      },
      partsAndShipping: { ...defaults.copy.partsAndShipping, ...(rawCopy.partsAndShipping || {}) },
      myGarage: { ...defaults.copy.myGarage, ...(rawCopy.myGarage || {}) },
      showroomAndPhones: { ...defaults.copy.showroomAndPhones, ...(rawCopy.showroomAndPhones || {}) },
      footer: {
        ...defaults.copy.footer,
        ...(rawCopy.footer || {}),
        quickLinks:
          Array.isArray(rawCopy.footer?.quickLinks) && rawCopy.footer.quickLinks.length > 0
            ? rawCopy.footer.quickLinks
            : defaults.copy.footer.quickLinks,
      },
    },
  };
}

/**
 * Synchronizes Master CMS edits back into legacy SiteSettings so both the existing
 * Admin tabs and the Customer Website stay 100% unified.
 */
export function applyMasterCmsToSiteSettings(
  cms: StorefrontMasterCms,
  baseSettings: SiteSettings
): SiteSettings {
  const { copy, sectionVisibility } = cms;
  return {
    ...baseSettings,
    dealershipName: copy.headerTicker.dealershipName || baseSettings.dealershipName,
    tagline: copy.headerTicker.tagline || baseSettings.tagline,
    subtitle: copy.footer.companySubtitle || baseSettings.subtitle,
    address: copy.showroomAndPhones.mainAddress || baseSettings.address,
    workingHours: copy.showroomAndPhones.workingHours || baseSettings.workingHours,
    salesPhone: copy.showroomAndPhones.salesPhone || baseSettings.salesPhone,
    whatsapp: copy.showroomAndPhones.whatsapp || baseSettings.whatsapp,
    whatsappGreeting: copy.showroomAndPhones.whatsappGreeting || baseSettings.whatsappGreeting,
    superbikesPhone: copy.showroomAndPhones.superbikesPhone || baseSettings.superbikesPhone,
    budgetBikesPhone: copy.showroomAndPhones.budgetBikesPhone || baseSettings.budgetBikesPhone,
    accessoriesPhone: copy.showroomAndPhones.accessoriesPhone || baseSettings.accessoriesPhone,
    servicePhone: copy.showroomAndPhones.servicePhone || baseSettings.servicePhone,
    tradeInPhone: copy.showroomAndPhones.tradeInPhone || baseSettings.tradeInPhone,
    testRidePhone: copy.showroomAndPhones.testRidePhone || baseSettings.testRidePhone,
    financePhone: copy.showroomAndPhones.financePhone || baseSettings.financePhone,
    billingPhone: copy.showroomAndPhones.billingPhone || baseSettings.billingPhone,
    branchesPhone: copy.showroomAndPhones.branchesPhone || baseSettings.branchesPhone,
    communityPhone: copy.showroomAndPhones.communityPhone || baseSettings.communityPhone,
    rsaPhone: copy.showroomAndPhones.rsaPhone || baseSettings.rsaPhone,
    ownerPhone: copy.showroomAndPhones.ownerPhone || baseSettings.ownerPhone,
    bannerActive: sectionVisibility.topBanner,
    bannerBadge: copy.headerTicker.tickerBadge,
    bannerText: copy.headerTicker.tickerText,
    bannerCtaText: copy.headerTicker.tickerCtaText,
    bannerCtaLink: copy.headerTicker.tickerCtaLink,
    enableInventoryFleet: sectionVisibility.modelShowcase,
    enableBudgetBikesSection: sectionVisibility.modelShowcase,
    enableAccessoriesSection: sectionVisibility.partsStore,
    enableWorkshopBooking: sectionVisibility.servicePackages,
    enableSellBike: sectionVisibility.sellLeadForm,
    enableTestRide: sectionVisibility.storeBanner,
    enableCommunityRides: sectionVisibility.riderStories,
    enableEmiCalculator: sectionVisibility.loanEmiCalculator,
    enableCustomerHub: sectionVisibility.myGarage,
    enableBranchLocations: sectionVisibility.branchesMap,
    defaultEmiInterestRate: Number(copy.loansAndEmi.defaultInterestRate) || 8.5,
    defaultMaxEmiTenureMonths: Number(copy.loansAndEmi.maxTenureMonths) || 60,
    heroSlides: copy.heroSlides.map((s, idx) => ({
      id: typeof s.id === 'number' ? s.id : idx + 1,
      badge: s.badge,
      title: s.title,
      subtitle: s.subtitle,
      image: s.image,
      ctaText: s.ctaText,
      buttonText: s.ctaText,
      buttonTarget: s.buttonTarget,
      isActive: s.isActive,
    })),
  };
}

export function getMasterCmsThemeStyle(theme: MasterCmsTheme): Record<string, string> {
  const headingScaleMap: Record<MasterCmsTheme['headingScale'], string> = {
    Compact: '0.9',
    Standard: '1',
    Large: '1.12',
    'Extra Large': '1.25',
  };
  const radiusMap: Record<MasterCmsTheme['cardRadius'], string> = {
    Sharp: '0.375rem',
    Rounded: '1rem',
    Pill: '1.75rem',
  };
  const gapMap: Record<MasterCmsTheme['spacingDensity'], string> = {
    Compact: '1.25rem',
    Normal: '2rem',
    Spacious: '3rem',
  };

  return {
    '--am-primary': theme.primaryColor || '#DC2626',
    '--am-accent': theme.accentColor || '#0D9488',
    '--am-heading-scale': headingScaleMap[theme.headingScale] || '1',
    '--am-radius': radiusMap[theme.cardRadius] || '1rem',
    '--am-section-gap': gapMap[theme.spacingDensity] || '2rem',
  };
}

export function parseMasterCmsFromSettingRows(
  rows: any[] | null | undefined,
  fallbackSettings?: Partial<SiteSettings>
): StorefrontMasterCms | null {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const masterRow = rows.find((r) => r?.key === 'storefront_master_cms');
  if (!masterRow || !masterRow.value) return null;
  try {
    const parsed =
      typeof masterRow.value === 'string' ? JSON.parse(masterRow.value) : masterRow.value;
    return normalizeMasterCms(parsed, fallbackSettings);
  } catch {
    return null;
  }
}

export async function saveMasterCmsToSupabase(
  supabase: SupabaseClient,
  cms: StorefrontMasterCms,
  baseSettings: SiteSettings
): Promise<{ ok: boolean; syncedSettings: SiteSettings; savedCms: StorefrontMasterCms; errorMessage?: string }> {
  const savedCms: StorefrontMasterCms = {
    ...cms,
    updatedAt: new Date().toISOString(),
  };
  const syncedSettings = applyMasterCmsToSiteSettings(savedCms, baseSettings);

  try {
    localStorage.setItem('adarsh_master_cms', JSON.stringify(savedCms));
    localStorage.setItem('adarsh_settings', JSON.stringify(syncedSettings));
    broadcastLiveSync('master_cms', savedCms);
    broadcastLiveSync('settings', syncedSettings);
  } catch {}

  try {
    const masterUpsert = await supabase
      .from('site_settings')
      .upsert(
        [{ key: 'storefront_master_cms', value: JSON.stringify(savedCms) }],
        { onConflict: 'key' }
      );

    const legacySync = await syncSectionVisibilityToSupabase(
      supabase,
      syncedSettings,
      'enableAccessoriesSection',
      Boolean(syncedSettings.enableAccessoriesSection)
    );

    if (masterUpsert.error) {
      return { ok: false, syncedSettings, savedCms, errorMessage: masterUpsert.error.message };
    }
    if (!legacySync.ok) {
      return { ok: false, syncedSettings, savedCms, errorMessage: legacySync.errorMessage };
    }
    return { ok: true, syncedSettings, savedCms };
  } catch (err: any) {
    return {
      ok: false,
      syncedSettings,
      savedCms,
      errorMessage: err?.message || 'Unable to save Live Website Studio to Supabase',
    };
  }
}
