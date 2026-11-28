import {
  AvailabilityStatus,
  Property,
  SellerLead,
  SiteVisitRequest,
} from '../types/realEstate';

export const GENERATED_IMAGES = {
  heroResidence: '/src/assets/images/hero_chennai_residence_1795797440232.jpg',
  keelkattalaiApt: '/src/assets/images/prop_keelkattalai_apt_1795797443079.jpg',
  keelkattalaiLiving:
    '/src/assets/images/prop_keelkattalai_living_1795797440904.jpg',
  madipakkamVilla:
    '/src/assets/images/prop_madipakkam_villa_1795797441181.jpg',
  nanganallurHome:
    '/src/assets/images/prop_nanganallur_home_1795797444561.jpg',
} as const;

export const PRESET_GALLERY_OPTIONS = [
  { label: 'Boutique Apartment Exterior', url: GENERATED_IMAGES.keelkattalaiApt },
  { label: 'Sunlit Living & Dining Interior', url: GENERATED_IMAGES.keelkattalaiLiving },
  { label: 'Independent Duplex Villa', url: GENERATED_IMAGES.madipakkamVilla },
  { label: 'Modern 2 BHK & Modular Kitchen', url: GENERATED_IMAGES.nanganallurHome },
  { label: 'Contemporary Courtyard Residence', url: GENERATED_IMAGES.heroResidence },
];

export const COMMON_AMENITIES = [
  'Covered Car Parking',
  'Automatic Lift',
  '24/7 Power Backup',
  'CMDA Approved',
  'Clear Patta & Title',
  'Modular Kitchen',
  'CCTV Security',
  'Rainwater Harvesting',
  'Private Terrace Garden',
  'Borewell & Metro Water',
  'Vaastu Compliant',
  'EV Charging Point',
];

export const CHENNAI_LOCALITIES = [
  'Keelkattalai',
  'Madipakkam',
  'Nanganallur',
  'Adambakkam',
  'Velachery',
  'Pallikaranai',
  'Kovilambakkam',
  'Ullagaram',
];

const STORAGE_KEYS = {
  properties: 'velan_estates_properties_v1',
  siteVisits: 'velan_estates_site_visits_v1',
  sellerLeads: 'velan_estates_seller_leads_v1',
} as const;

export const SAMPLE_PROPERTIES: Property[] = [
  {
    id: 'prop-keelkattalai-01',
    title: 'Veda Courtyard 3 BHK Corner Residence',
    listingType: 'Buy',
    category: 'Apartment',
    locality: 'Keelkattalai',
    address: '3rd Cross Street, Off Medavakkam Main Road, Keelkattalai, Chennai 600117',
    priceInRupees: 8600000,
    areaSqFt: 1385,
    configuration: '3 BHK',
    facing: 'East Facing',
    floorInfo: '2nd of 4 Floors · 8 Units Total',
    amenities: [
      'Covered Car Parking',
      'Automatic Lift',
      '24/7 Power Backup',
      'CMDA Approved',
      'Vaastu Compliant',
      'Rainwater Harvesting',
      'CCTV Security',
      'EV Charging Point',
    ],
    images: [
      GENERATED_IMAGES.keelkattalaiApt,
      GENERATED_IMAGES.keelkattalaiLiving,
      GENERATED_IMAGES.nanganallurHome,
    ],
    status: 'Available',
    description:
      'Boutique low-density 3 BHK corner apartment positioned 400 metres from the upcoming Keelkattalai Metro Corridor. Features three-side ventilation, a 7-foot teakwood main door, vitrified marble-finish flooring, dedicated stilt car parking with EV socket, and zero shared walls between units. Clear CMDA & RERA title with immediate handover.',
    createdAt: '2026-11-10T09:00:00.000Z',
  },
  {
    id: 'prop-madipakkam-02',
    title: 'Srinivasa Nagar Independent 3 BHK Duplex',
    listingType: 'Buy',
    category: 'Independent House',
    locality: 'Madipakkam',
    address: 'Ram Nagar South 6th Main Road, Madipakkam, Chennai 600091',
    priceInRupees: 14800000,
    areaSqFt: 1850,
    configuration: '3 BHK Duplex',
    facing: 'North Facing',
    floorInfo: 'Ground + 1 Floor · 1,200 Sq. Ft. Land',
    amenities: [
      'Covered Car Parking',
      'Private Terrace Garden',
      'Clear Patta & Title',
      'Modular Kitchen',
      'Borewell & Metro Water',
      'Vaastu Compliant',
      'Rainwater Harvesting',
      'CCTV Security',
    ],
    images: [
      GENERATED_IMAGES.madipakkamVilla,
      GENERATED_IMAGES.heroResidence,
      GENERATED_IMAGES.keelkattalaiLiving,
    ],
    status: 'Available',
    description:
      'Newly completed architectural 3 BHK independent duplex set on a calm 30-foot residential street in Ram Nagar South, Madipakkam. Includes dual covered car parking, sunlit double-height dining bay, full teakwood staircase, landscaped first-floor terrace planters, and dual water supply (deep borewell plus Metro Water sump). Flood-free elevated plinth with clear Patta and approved building plan.',
    createdAt: '2026-11-14T11:30:00.000Z',
  },
  {
    id: 'prop-nanganallur-03',
    title: 'Lakshmi Nagar Sunlit 2 BHK Family Apartment',
    listingType: 'Rent',
    category: 'Apartment',
    locality: 'Nanganallur',
    address: '14th Street, Lakshmi Nagar, Near Nanganallur Road Metro, Chennai 600061',
    priceInRupees: 24000,
    areaSqFt: 1090,
    configuration: '2 BHK',
    facing: 'North-East Facing',
    floorInfo: '1st of 3 Floors · Lift Available',
    amenities: [
      'Modular Kitchen',
      'Covered Car Parking',
      'Automatic Lift',
      'CCTV Security',
      'Borewell & Metro Water',
      '24/7 Power Backup',
    ],
    images: [
      GENERATED_IMAGES.nanganallurHome,
      GENERATED_IMAGES.keelkattalaiLiving,
      GENERATED_IMAGES.keelkattalaiApt,
    ],
    status: 'Available',
    description:
      'Well-maintained semi-furnished 2 BHK apartment located five minutes from Nanganallur Road Metro Station and Anjaneyar Temple. Equipped with a matte-white modular kitchen, chimney, built-in bedroom wardrobes, inverter backup, and one reserved covered car park. Ideal for IT professionals and small families looking for quiet neighborhood connectivity to Guindy and OMR.',
    createdAt: '2026-11-18T14:15:00.000Z',
  },
];

function safeReadStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): { ok: boolean; error?: string } {
  if (typeof window === 'undefined') return { ok: true };
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      error: isQuota
        ? 'Browser storage limit reached. Please attach fewer photos or remove an older listing.'
        : 'Could not save changes to browser storage.',
    };
  }
}

/**
 * Repository interface designed so localStorage can be cleanly swapped
 * for Supabase queries later without changing UI components.
 */
export const propertyRepository = {
  listProperties(): Property[] {
    const existing = safeReadStorage<Property[] | null>(
      STORAGE_KEYS.properties,
      null
    );
    if (!existing || !Array.isArray(existing)) {
      safeWriteStorage(STORAGE_KEYS.properties, SAMPLE_PROPERTIES);
      return [...SAMPLE_PROPERTIES];
    }
    return existing;
  },

  createProperty(
    input: Omit<Property, 'id' | 'createdAt'>
  ): { ok: boolean; property?: Property; error?: string } {
    const current = this.listProperties();
    const created: Property = {
      ...input,
      id: `prop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...current];
    const write = safeWriteStorage(STORAGE_KEYS.properties, next);
    if (!write.ok) {
      return { ok: false, error: write.error };
    }
    return { ok: true, property: created };
  },

  updateProperty(
    id: string,
    updates: Partial<Omit<Property, 'id' | 'createdAt'>>
  ): { ok: boolean; properties: Property[]; error?: string } {
    const current = this.listProperties();
    const next = current.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    const write = safeWriteStorage(STORAGE_KEYS.properties, next);
    if (!write.ok) {
      return { ok: false, properties: current, error: write.error };
    }
    return { ok: true, properties: next };
  },

  updatePropertyStatus(
    id: string,
    status: AvailabilityStatus
  ): { ok: boolean; properties: Property[]; error?: string } {
    return this.updateProperty(id, { status });
  },

  deleteProperty(id: string): Property[] {
    const current = this.listProperties();
    const next = current.filter((item) => item.id !== id);
    safeWriteStorage(STORAGE_KEYS.properties, next);
    return next;
  },

  resetToSampleProperties(): Property[] {
    safeWriteStorage(STORAGE_KEYS.properties, SAMPLE_PROPERTIES);
    return [...SAMPLE_PROPERTIES];
  },

  listSiteVisits(): SiteVisitRequest[] {
    return safeReadStorage<SiteVisitRequest[]>(STORAGE_KEYS.siteVisits, []);
  },

  createSiteVisit(
    input: Omit<SiteVisitRequest, 'id' | 'status' | 'createdAt'>
  ): SiteVisitRequest {
    const current = this.listSiteVisits();
    const created: SiteVisitRequest = {
      ...input,
      id: `visit-${Date.now()}`,
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    safeWriteStorage(STORAGE_KEYS.siteVisits, [created, ...current]);
    return created;
  },

  updateSiteVisitStatus(
    id: string,
    status: SiteVisitRequest['status']
  ): SiteVisitRequest[] {
    const current = this.listSiteVisits();
    const next = current.map((visit) =>
      visit.id === id ? { ...visit, status } : visit
    );
    safeWriteStorage(STORAGE_KEYS.siteVisits, next);
    return next;
  },

  listSellerLeads(): SellerLead[] {
    return safeReadStorage<SellerLead[]>(STORAGE_KEYS.sellerLeads, []);
  },

  createSellerLead(
    input: Omit<SellerLead, 'id' | 'status' | 'createdAt'>
  ): SellerLead {
    const current = this.listSellerLeads();
    const created: SellerLead = {
      ...input,
      id: `lead-${Date.now()}`,
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    safeWriteStorage(STORAGE_KEYS.sellerLeads, [created, ...current]);
    return created;
  },

  updateSellerLeadStatus(
    id: string,
    status: SellerLead['status']
  ): SellerLead[] {
    const current = this.listSellerLeads();
    const next = current.map((lead) =>
      lead.id === id ? { ...lead, status } : lead
    );
    safeWriteStorage(STORAGE_KEYS.sellerLeads, next);
    return next;
  },
};
