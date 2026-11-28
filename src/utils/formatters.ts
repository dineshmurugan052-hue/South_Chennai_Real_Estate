import { ListingType } from '../types/realEstate';

export const AGENCY_CONFIG = {
  name: 'Velan Estates',
  tagline: 'Verified Homes, Plots & Rentals Across South Chennai',
  phoneDisplay: '+91 98401 42810',
  phoneRaw: '+919840142810',
  whatsappNumber: '919840142810',
  email: 'advisory@velanestates.in',
  reraNumber: 'TN/29/Agent/0418/2023',
  experienceYears: 14,
  officeAddress:
    'No. 42, Bazaar Main Road, Ram Nagar South, Madipakkam, Chennai, Tamil Nadu 600091',
  officeHours: 'Mon – Sun, 9:30 AM – 7:30 PM',
  googleMapsLink:
    'https://www.google.com/maps/search/?api=1&query=Ram+Nagar+South+Madipakkam+Chennai+600091',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=Madipakkam,Chennai,Tamil+Nadu+600091&t=&z=14&ie=UTF8&iwloc=&output=embed',
} as const;

export function formatIndianPrice(
  priceInRupees: number,
  listingType: ListingType
): string {
  if (!Number.isFinite(priceInRupees) || priceInRupees <= 0) {
    return 'Price on Request';
  }

  if (listingType === 'Rent') {
    if (priceInRupees >= 100000) {
      const lakhs = priceInRupees / 100000;
      const formatted = Number.isInteger(lakhs)
        ? lakhs.toString()
        : lakhs.toFixed(2).replace(/\.?0+$/, '');
      return `₹${formatted} L / mo`;
    }
    return `₹${priceInRupees.toLocaleString('en-IN')} / mo`;
  }

  if (priceInRupees >= 10000000) {
    const crores = priceInRupees / 10000000;
    const formatted = Number.isInteger(crores)
      ? crores.toString()
      : crores.toFixed(2).replace(/\.?0+$/, '');
    return `₹${formatted} Cr`;
  }

  if (priceInRupees >= 100000) {
    const lakhs = priceInRupees / 100000;
    const formatted = Number.isInteger(lakhs)
      ? lakhs.toString()
      : lakhs.toFixed(1).replace(/\.0$/, '');
    return `₹${formatted} Lakhs`;
  }

  return `₹${priceInRupees.toLocaleString('en-IN')}`;
}

export function formatAreaSqFt(areaSqFt: number): string {
  if (!Number.isFinite(areaSqFt) || areaSqFt <= 0) return '—';
  return `${areaSqFt.toLocaleString('en-IN')} Sq. Ft.`;
}

export function normalizeIndianWhatsAppNumber(phone?: string): string {
  if (!phone) return AGENCY_CONFIG.whatsappNumber;
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits;
  }
  return digits.length >= 10 ? digits : AGENCY_CONFIG.whatsappNumber;
}

export function buildWhatsAppUrl(message: string, targetPhone?: string): string {
  const recipient = normalizeIndianWhatsAppNumber(targetPhone);
  return `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
}

export function parseIndianPriceInput(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)/);
  if (!match) return '';
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0) return '';

  if (/\b(cr|crore|crores)\b/.test(cleaned)) {
    return String(Math.round(num * 10000000));
  }
  if (/\b(l|lac|lacs|lakh|lakhs)\b/.test(cleaned)) {
    return String(Math.round(num * 100000));
  }
  if (/\b(k|thousand)\b/.test(cleaned)) {
    return String(Math.round(num * 1000));
  }
  return String(Math.round(num));
}

export function getLocalTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidIndianPhone(input: string): boolean {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits);
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return false;
}

export const BUY_BUDGET_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Any Budget', value: null },
  { label: 'Up to ₹60 Lakhs', value: 6000000 },
  { label: 'Up to ₹90 Lakhs', value: 9000000 },
  { label: 'Up to ₹1.25 Cr', value: 12500000 },
  { label: 'Up to ₹1.75 Cr', value: 17500000 },
  { label: 'Up to ₹2.5 Cr', value: 25000000 },
  { label: 'Up to ₹5 Cr', value: 50000000 },
];

export const RENT_BUDGET_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Any Rent', value: null },
  { label: 'Up to ₹15,000 / mo', value: 15000 },
  { label: 'Up to ₹25,000 / mo', value: 25000 },
  { label: 'Up to ₹40,000 / mo', value: 40000 },
  { label: 'Up to ₹75,000 / mo', value: 75000 },
  { label: 'Up to ₹1.5 L / mo', value: 150000 },
];
