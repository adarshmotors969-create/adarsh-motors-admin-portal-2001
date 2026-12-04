import { STOREFRONT_SECTION_COPY } from './sectionVisibilitySync';

export interface ModuleFeatureOption {
  key: string;
  label: string;
  defaultOn?: boolean;
}

export interface ModulePermissionMeta {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  accentCls: string;
  badgeCls: string;
  features: ModuleFeatureOption[];
}

export const MODULE_PERMISSION_CATALOG: ModulePermissionMeta[] = [
  {
    id: 'inventory',
    label: STOREFRONT_SECTION_COPY.superbikes.title,
    shortLabel: STOREFRONT_SECTION_COPY.superbikes.title,
    description: STOREFRONT_SECTION_COPY.superbikes.description,
    accentCls: 'border-red-200 bg-red-50/40',
    badgeCls: 'bg-red-50 text-red-700 border-red-200',
    features: [
      { key: 'add', label: 'Add Vehicle (Own / Park & Sale)', defaultOn: true },
      { key: 'edit', label: 'Edit Vehicle', defaultOn: true },
      { key: 'view', label: 'View Showcase Preview', defaultOn: true },
      { key: 'status', label: 'Change Status (Available / Booked / Sold)', defaultOn: true },
      { key: 'visibility', label: 'Website Public Eye ON/OFF', defaultOn: true },
      { key: 'delete', label: 'Delete Vehicle', defaultOn: true },
      { key: 'inquiries', label: 'Bike Leads & Interest Popup', defaultOn: true },
      { key: 'section_toggle', label: 'Section ON/OFF Switch', defaultOn: true },
    ],
  },
  {
    id: 'budget_bikes',
    label: STOREFRONT_SECTION_COPY.budgetBikes.title,
    shortLabel: STOREFRONT_SECTION_COPY.budgetBikes.title,
    description: STOREFRONT_SECTION_COPY.budgetBikes.description,
    accentCls: 'border-teal-200 bg-teal-50/40',
    badgeCls: 'bg-teal-50 text-teal-700 border-teal-200',
    features: [
      { key: 'add', label: 'Add Vehicle (Own / Park & Sale)', defaultOn: true },
      { key: 'edit', label: 'Edit Vehicle', defaultOn: true },
      { key: 'view', label: 'View Showcase Preview', defaultOn: true },
      { key: 'status', label: 'Change Status (Available / Booked / Sold)', defaultOn: true },
      { key: 'visibility', label: 'Website Public Eye ON/OFF', defaultOn: true },
      { key: 'delete', label: 'Delete Vehicle', defaultOn: true },
      { key: 'inquiries', label: 'Bike Leads & Interest Popup', defaultOn: true },
      { key: 'section_toggle', label: 'Section ON/OFF Switch', defaultOn: true },
    ],
  },
  {
    id: 'accessories',
    label: STOREFRONT_SECTION_COPY.accessories.title,
    shortLabel: STOREFRONT_SECTION_COPY.accessories.title,
    description: STOREFRONT_SECTION_COPY.accessories.description,
    accentCls: 'border-amber-200 bg-amber-50/40',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    features: [
      { key: 'add', label: 'Add Accessory', defaultOn: true },
      { key: 'edit', label: 'Edit Accessory', defaultOn: true },
      { key: 'view', label: 'Open Showcase & Gallery', defaultOn: true },
      { key: 'stock', label: 'Adjust Stock Qty (+/-)', defaultOn: true },
      { key: 'visibility', label: 'Portal Live/Hidden Switch', defaultOn: true },
      { key: 'delete', label: 'Delete Accessory', defaultOn: true },
      { key: 'section_toggle', label: 'Section ON/OFF Switch', defaultOn: true },
    ],
  },
  {
    id: 'leads',
    label: 'Leads & Enquiries CRM',
    shortLabel: 'Leads CRM',
    description: 'Buyer enquiries, interest rating (High/Medium/Low), test-ride requests & Call/WhatsApp.',
    accentCls: 'border-sky-200 bg-sky-50/40',
    badgeCls: 'bg-sky-50 text-sky-700 border-sky-200',
    features: [
      { key: 'add', label: 'Log Walk-in Lead', defaultOn: true },
      { key: 'status', label: 'Change Status / Interest Level', defaultOn: true },
      { key: 'call_whatsapp', label: 'Call & WhatsApp Buttons', defaultOn: true },
      { key: 'refresh', label: 'Sync / Refresh Leads', defaultOn: true },
      { key: 'section_toggle', label: 'Website Intake Forms ON/OFF', defaultOn: true },
    ],
  },
  {
    id: 'exchange_leads',
    label: `${STOREFRONT_SECTION_COPY.exchange.title} Leads`,
    shortLabel: `${STOREFRONT_SECTION_COPY.exchange.title} Leads`,
    description: STOREFRONT_SECTION_COPY.exchange.description,
    accentCls: 'border-emerald-200 bg-emerald-50/40',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    features: [
      { key: 'add', label: 'Capture Lead Form', defaultOn: true },
      { key: 'status', label: 'Change Status / Interest', defaultOn: true },
      { key: 'call_whatsapp', label: 'Call & WhatsApp Buttons', defaultOn: true },
      { key: 'refresh', label: 'Sync / Refresh Leads', defaultOn: true },
    ],
  },
  {
    id: 'loan_leads',
    label: `${STOREFRONT_SECTION_COPY.finance.title} Leads`,
    shortLabel: `${STOREFRONT_SECTION_COPY.finance.title} Leads`,
    description: STOREFRONT_SECTION_COPY.finance.description,
    accentCls: 'border-blue-200 bg-blue-50/40',
    badgeCls: 'bg-blue-50 text-blue-700 border-blue-200',
    features: [
      { key: 'add', label: 'Capture Lead Form', defaultOn: true },
      { key: 'status', label: 'Change Status / Interest', defaultOn: true },
      { key: 'call_whatsapp', label: 'Call & WhatsApp Buttons', defaultOn: true },
      { key: 'refresh', label: 'Sync / Refresh Leads', defaultOn: true },
    ],
  },
  {
    id: 'service_leads',
    label: `${STOREFRONT_SECTION_COPY.service.title} Leads`,
    shortLabel: `${STOREFRONT_SECTION_COPY.service.title} Leads`,
    description: STOREFRONT_SECTION_COPY.service.description,
    accentCls: 'border-cyan-200 bg-cyan-50/40',
    badgeCls: 'bg-sky-50 text-sky-700 border-sky-200',
    features: [
      { key: 'add', label: 'Capture Lead Form', defaultOn: true },
      { key: 'status', label: 'Change Status / Interest', defaultOn: true },
      { key: 'call_whatsapp', label: 'Call & WhatsApp Buttons', defaultOn: true },
      { key: 'refresh', label: 'Sync / Refresh Leads', defaultOn: true },
    ],
  },
  {
    id: 'accessories_leads',
    label: `${STOREFRONT_SECTION_COPY.accessories.title} Leads`,
    shortLabel: `${STOREFRONT_SECTION_COPY.accessories.title} Leads`,
    description: STOREFRONT_SECTION_COPY.accessories.description,
    accentCls: 'border-amber-200 bg-amber-50/40',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    features: [
      { key: 'add', label: 'Capture Lead Form', defaultOn: true },
      { key: 'status', label: 'Change Status / Interest', defaultOn: true },
      { key: 'call_whatsapp', label: 'Call & WhatsApp Buttons', defaultOn: true },
      { key: 'refresh', label: 'Sync / Refresh Leads', defaultOn: true },
    ],
  },
  {
    id: 'billing',
    label: 'Digital Billing & Delivery Notes',
    shortLabel: 'Digital Billing',
    description: 'Issue delivery notes, print slips, upload documents & control invoice price switches.',
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'add', label: 'New Delivery Note', defaultOn: true },
      { key: 'edit', label: 'Edit Delivery Note', defaultOn: true },
      { key: 'print', label: 'View / Print Slip', defaultOn: true },
      { key: 'download', label: 'Download Invoice File', defaultOn: true },
      { key: 'hub', label: 'Customer Ownership Hub View', defaultOn: true },
      { key: 'price_toggle', label: 'Price Display ON/OFF Switches', defaultOn: true },
      { key: 'section_toggle', label: 'Buyer Portal ON/OFF Switch', defaultOn: true },
    ],
  },
  {
    id: 'booked_payments',
    label: 'Booked Payments & Advance Receipts',
    shortLabel: 'Booked Payments',
    description: 'Record advance/token bike bookings, upload proof/vehicle photos & print booking receipts.',
    accentCls: 'border-amber-200 bg-amber-50/40',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200',
    features: [
      { key: 'add', label: 'Add Booking Payment', defaultOn: true },
      { key: 'edit', label: 'Edit Booking & Photos', defaultOn: true },
      { key: 'print', label: 'View & Print Booking Receipt', defaultOn: true },
      { key: 'download', label: 'Download Receipt HTML', defaultOn: true },
      { key: 'status', label: 'Update Booking Status', defaultOn: true },
      { key: 'delete', label: 'Delete Booking Record', defaultOn: true },
    ],
  },
  {
    id: 'customers',
    label: STOREFRONT_SECTION_COPY.ownershipHub.title,
    shortLabel: STOREFRONT_SECTION_COPY.ownershipHub.title,
    description: STOREFRONT_SECTION_COPY.ownershipHub.description,
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'add', label: 'Add Customer / Log Purchase / Service', defaultOn: true },
      { key: 'edit', label: 'Edit Profile & KYC', defaultOn: true },
      { key: 'rto_status', label: 'Update Paper Transfer Status & Timeline', defaultOn: true },
      { key: 'call_whatsapp', label: 'Call & WhatsApp Customer', defaultOn: true },
      { key: 'delete', label: 'Delete Customer Record', defaultOn: true },
      { key: 'section_toggle', label: 'Buyer Portal ON/OFF Switch', defaultOn: true },
    ],
  },
  {
    id: 'branches',
    label: STOREFRONT_SECTION_COPY.locations.title,
    shortLabel: STOREFRONT_SECTION_COPY.locations.title,
    description: STOREFRONT_SECTION_COPY.locations.description,
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'add', label: 'Add Showroom Branch', defaultOn: true },
      { key: 'edit', label: 'Edit Location', defaultOn: true },
      { key: 'delete', label: 'Remove Branch', defaultOn: true },
      { key: 'copy_call', label: 'Open Maps & Copy Phone', defaultOn: true },
      { key: 'section_toggle', label: 'Locations ON/OFF Switch', defaultOn: true },
    ],
  },
  {
    id: 'settings',
    label: 'CMS & Social Media Settings',
    shortLabel: 'CMS & Social',
    description: 'Edit storefront banner, hero slides, social channels & feature toggles.',
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'edit_content', label: 'Edit Social, Hero & Banner Content', defaultOn: true },
      { key: 'edit_switches', label: 'Website Feature Checkboxes', defaultOn: true },
      { key: 'save', label: 'Save & Publish Live', defaultOn: true },
    ],
  },
  {
    id: 'section_controls',
    label: 'Website Sections ON/OFF',
    shortLabel: 'Website Sections ON/OFF',
    description: 'Master live customer storefront section ON/OFF controller.',
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'toggle_individual', label: 'Toggle Individual Sections', defaultOn: true },
      { key: 'bulk_all', label: 'Turn ALL ON / Turn ALL OFF', defaultOn: true },
    ],
  },
  {
    id: 'website_studio',
    label: 'Live Website Studio (A-to-Z Editor)',
    shortLabel: 'Live Website Studio',
    description: 'A-to-Z visual storefront editor: 23 sections ON/OFF & reorder, all copy, prices, phones & theme.',
    accentCls: 'border-red-200 bg-red-50/40',
    badgeCls: 'bg-red-50 text-red-700 border-red-200',
    features: [
      { key: 'edit', label: 'Edit Sections, Copy & Theme', defaultOn: true },
      { key: 'publish', label: 'Publish Live to Website', defaultOn: true },
    ],
  },
  {
    id: 'ad_manager',
    label: 'Brand Ad Manager',
    shortLabel: 'Ad Manager',
    description: 'Manage sponsor banners across Hero, Between Listings & Detail placements.',
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'add', label: 'Add Sponsor Banner', defaultOn: true },
      { key: 'edit', label: 'Edit Ad Placement', defaultOn: true },
      { key: 'toggle', label: 'Toggle Active / Paused', defaultOn: true },
      { key: 'delete', label: 'Delete Sponsor Banner', defaultOn: true },
    ],
  },
  {
    id: 'auto_news',
    label: 'Auto News & Reviews',
    shortLabel: 'News & Reviews',
    description: 'Publish vehicle launches, reviews, and editorial stories to the storefront.',
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'add', label: 'Publish News / Review', defaultOn: true },
      { key: 'edit', label: 'Edit Published Stories', defaultOn: true },
      { key: 'delete', label: 'Remove Published Article', defaultOn: true },
    ],
  },
  {
    id: 'overview',
    label: 'Overview Dashboard',
    shortLabel: 'Overview',
    description: 'Showroom KPIs, vehicle demand charts, interest breakdown & cancellations.',
    accentCls: 'border-slate-200 bg-slate-50/60',
    badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
    features: [
      { key: 'analytics', label: 'Interest Breakdown & Trend Graphs', defaultOn: true },
      { key: 'vehicle_leads', label: 'Open Vehicle Leads Popup', defaultOn: true },
      { key: 'cancellations', label: 'Record Booking Cancellations', defaultOn: true },
      { key: 'alerts', label: 'Live Activity Alerts', defaultOn: true },
    ],
  },
  {
    id: 'pnl',
    label: 'Profit & Loss (P&L) Financials (Owner Confidential)',
    shortLabel: 'P&L Financials',
    description: 'Procurement costs, repairs, margins & financial analytics.',
    accentCls: 'border-emerald-200 bg-emerald-50/60',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    features: [
      { key: 'add_edit', label: 'Log / Edit Purchase & Repair Costs', defaultOn: true },
      { key: 'mark_sold', label: 'Quick Mark Sold Button', defaultOn: true },
      { key: 'export', label: 'Print Statement & Export CSV', defaultOn: true },
      { key: 'section_toggle', label: 'EMI Calculator ON/OFF Switch', defaultOn: true },
    ],
  },
];

export const MODULE_META_MAP: Record<string, ModulePermissionMeta> = Object.fromEntries(
  MODULE_PERMISSION_CATALOG.map((m) => [m.id, m])
);

export interface AccessUserLike {
  role?: string;
  permissions?: string[];
}

export function extractBaseModules(permissions: string[] = []): string[] {
  return Array.from(
    new Set(
      (permissions || [])
        .map((p) => String(p || '').trim())
        .filter((p) => p && !p.includes(':') && p !== 'all')
    )
  );
}

export function getDefaultFeaturesForModule(moduleId: string): string[] {
  const meta = MODULE_META_MAP[moduleId];
  if (!meta) return [];
  return meta.features.filter((f) => f.defaultOn !== false).map((f) => f.key);
}

/**
 * Parses a worker's permissions array into a per-module feature selection map
 * suitable for populating the Owner Worker Permissions Editor modal.
 */
export function buildFeatureMapFromPermissions(
  permissions: string[] = []
): Record<string, string[]> {
  const perms = Array.isArray(permissions) ? permissions : [];
  const baseModules = extractBaseModules(perms);
  const result: Record<string, string[]> = {};

  for (const mod of MODULE_PERMISSION_CATALOG) {
    const modId = mod.id;
    const isCustom =
      perms.includes(`${modId}:__custom`) ||
      perms.some((p) => p.startsWith(`${modId}:`) && !p.endsWith(':__custom'));

    if (isCustom) {
      result[modId] = mod.features
        .filter((f) => perms.includes(`${modId}:${f.key}`))
        .map((f) => f.key);
    } else if (baseModules.includes(modId) || perms.includes('all')) {
      result[modId] = getDefaultFeaturesForModule(modId);
    } else {
      result[modId] = getDefaultFeaturesForModule(modId);
    }
  }

  return result;
}

/**
 * Encodes selected modules and per-module enabled buttons into a flat string[]
 * compatible with Supabase staff_users.permissions (JSONB) without schema changes.
 */
export function encodeWorkerPermissions(
  selectedModules: string[],
  featureMap: Record<string, string[]>
): string[] {
  const tokens: string[] = [];
  for (const modId of Array.from(new Set(selectedModules))) {
    if (!modId || modId.includes(':')) continue;
    tokens.push(modId);
    tokens.push(`${modId}:__custom`);
    const meta = MODULE_META_MAP[modId];
    const allowedKeys = new Set(meta ? meta.features.map((f) => f.key) : []);
    const selectedFeats = Array.isArray(featureMap[modId])
      ? featureMap[modId]
      : getDefaultFeaturesForModule(modId);

    for (const featKey of selectedFeats) {
      if (allowedKeys.size === 0 || allowedKeys.has(featKey)) {
        tokens.push(`${modId}:${featKey}`);
      }
    }
  }
  return tokens;
}

/**
 * Checks whether a user (owner or worker) has access to a specific button/feature
 * inside a module. Always returns true for Owners and preserves legacy worker
 * permissions if no granular tokens were saved for that module yet.
 */
export function hasFeatureAccess(
  user: AccessUserLike | null | undefined,
  moduleId: string,
  featureKey: string
): boolean {
  if (!user) return false;
  if (user.role === 'owner') return true;
  if (moduleId === 'staff' || moduleId === 'audit') return false;

  const perms = Array.isArray(user.permissions) ? user.permissions : [];
  if (perms.includes('all')) return true;
  if (!perms.includes(moduleId)) return false;

  const hasGranularConfig =
    perms.includes(`${moduleId}:__custom`) ||
    perms.some((p) => p.startsWith(`${moduleId}:`) && !p.endsWith(':__custom'));

  if (!hasGranularConfig) {
    return true;
  }

  return perms.includes(`${moduleId}:${featureKey}`);
}

export function getModuleFeatureFlags<T extends string>(
  user: AccessUserLike | null | undefined,
  moduleId: string,
  keys: readonly T[]
): Record<T, boolean> {
  const flags = {} as Record<T, boolean>;
  for (const k of keys) {
    flags[k] = hasFeatureAccess(user, moduleId, k);
  }
  return flags;
}

export interface WorkerPermissionChip {
  moduleId: string;
  label: string;
  badgeCls: string;
  enabledCount: number;
  totalCount: number;
  isCustom: boolean;
  enabledLabels: string[];
}

export function formatWorkerPermissionChips(permissions: string[] = []): WorkerPermissionChip[] {
  const perms = Array.isArray(permissions) ? permissions : [];
  const baseModules = extractBaseModules(perms);

  return baseModules.map((modId) => {
    const meta = MODULE_META_MAP[modId];
    if (!meta) {
      return {
        moduleId: modId,
        label: modId,
        badgeCls: 'bg-slate-50 text-slate-700 border-slate-200',
        enabledCount: 0,
        totalCount: 0,
        isCustom: false,
        enabledLabels: [],
      };
    }

    const isCustom =
      perms.includes(`${modId}:__custom`) ||
      perms.some((p) => p.startsWith(`${modId}:`) && !p.endsWith(':__custom'));

    const enabledFeatures = isCustom
      ? meta.features.filter((f) => perms.includes(`${modId}:${f.key}`))
      : meta.features;

    return {
      moduleId: modId,
      label: meta.shortLabel,
      badgeCls: meta.badgeCls,
      enabledCount: enabledFeatures.length,
      totalCount: meta.features.length,
      isCustom,
      enabledLabels: enabledFeatures.map((f) => f.label),
    };
  });
}
