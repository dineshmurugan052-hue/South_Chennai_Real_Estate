export type ListingType = 'Buy' | 'Rent';

export type PropertyCategory =
  | 'Apartment'
  | 'Independent House'
  | 'Plot'
  | 'Commercial';

export type AvailabilityStatus = 'Available' | 'Under Offer' | 'Sold' | 'Rented';

export interface Property {
  id: string;
  title: string;
  listingType: ListingType;
  category: PropertyCategory;
  locality: string;
  address: string;
  priceInRupees: number;
  areaSqFt: number;
  configuration: string;
  facing?: string;
  floorInfo?: string;
  amenities: string[];
  images: string[];
  status: AvailabilityStatus;
  description: string;
  createdAt: string;
}

export interface SiteVisitRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocality: string;
  name: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  notes?: string;
  status: 'New' | 'Contacted' | 'Scheduled';
  createdAt: string;
}

export interface SellerLead {
  id: string;
  ownerName: string;
  phone: string;
  email: string;
  listingType: ListingType;
  category: PropertyCategory;
  locality: string;
  expectedPrice: string;
  areaSqFt: string;
  configuration: string;
  description: string;
  status: 'New' | 'Reviewed' | 'Listed';
  createdAt: string;
}

export interface PropertyFilterState {
  listingType: 'All' | ListingType;
  category: 'All' | PropertyCategory;
  locality: string;
  maxBudgetRupees: number | null;
  searchQuery: string;
}
