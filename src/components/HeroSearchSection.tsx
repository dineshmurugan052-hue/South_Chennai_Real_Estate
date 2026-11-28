import { Phone, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  ListingType,
  PropertyCategory,
  PropertyFilterState,
} from '../types/realEstate';
import { GENERATED_IMAGES } from '../services/propertyRepository';
import {
  AGENCY_CONFIG,
  BUY_BUDGET_OPTIONS,
  RENT_BUDGET_OPTIONS,
} from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface HeroSearchSectionProps {
  filters: PropertyFilterState;
  availableLocalities: string[];
  totalResults: number;
  onChangeFilters: (next: PropertyFilterState) => void;
  onResetFilters: () => void;
  onJumpToResults: () => void;
}

const CATEGORIES: ('All' | PropertyCategory)[] = [
  'All',
  'Apartment',
  'Independent House',
  'Plot',
  'Commercial',
];

export function HeroSearchSection({
  filters,
  availableLocalities,
  totalResults,
  onChangeFilters,
  onResetFilters,
  onJumpToResults,
}: HeroSearchSectionProps) {
  const budgetOptions =
    filters.listingType === 'Rent' ? RENT_BUDGET_OPTIONS : BUY_BUDGET_OPTIONS;

  const handleListingTypeChange = (listingType: 'All' | ListingType) => {
    onChangeFilters({
      ...filters,
      listingType,
      maxBudgetRupees: null,
    });
  };

  const hasActiveFilter =
    filters.listingType !== 'All' ||
    filters.category !== 'All' ||
    filters.locality !== 'All' ||
    filters.maxBudgetRupees !== null ||
    filters.searchQuery.trim() !== '';

  return (
    <section id="home-hero" className="relative bg-slate-950">
      {/* Full-bleed 16:9 architectural residence hero backdrop with measured contrast scrim */}
      <div className="relative min-h-[470px] sm:min-h-[520px] flex flex-col justify-end overflow-hidden">
        <ResilientImage
          src={GENERATED_IMAGES.heroResidence}
          alt="Contemporary residential architecture in South Chennai"
          fallbackTitle={AGENCY_CONFIG.name}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/35"
        />

        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-16 pb-10 sm:pb-12">
          {/* Agency Tagline & Direct Call Action */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-medium text-white/90 tracking-wide">
              {AGENCY_CONFIG.tagline} · TNRERA {AGENCY_CONFIG.reraNumber}
            </p>
            <a
              href={`tel:${AGENCY_CONFIG.phoneRaw}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-white/95 hover:text-white underline-offset-4 hover:underline whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">Call {AGENCY_CONFIG.phoneDisplay}</span>
            </a>
          </div>

          {/* Balanced Display Headline */}
          <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium text-white leading-[1.1] tracking-tight max-w-3xl text-balance">
            Clear-title homes and plots across Keelkattalai, Madipakkam &amp; Nanganallur.
          </h1>
          <p className="mt-4 text-[15px] sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Direct owner listings inspected in person for CMDA approvals, Patta
            clarity, and honest neighborhood pricing—backed by 14 years of local
            advisory.
          </p>

          {/* Integrated Property Search Bar */}
          <div className="mt-8 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-lg">
            {/* Row 1: Listing Type Segmented Control + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div
                role="group"
                aria-label="Filter by listing type"
                className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
              >
                {(['All', 'Buy', 'Rent'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleListingTypeChange(type)}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      filters.listingType === type
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {type === 'All'
                      ? 'All Listings'
                      : type === 'Buy'
                      ? 'Buy'
                      : 'Rent'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F4C3A]" />
                  {totalResults} {totalResults === 1 ? 'property' : 'properties'} matched
                </span>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="inline-flex items-center gap-1 font-medium text-[#0F4C3A] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Category, Locality, Max Budget & Search Button */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="lg:col-span-3">
                <label
                  htmlFor="filter-category"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Property Category
                </label>
                <select
                  id="filter-category"
                  value={filters.category}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      category: e.target.value as 'All' | PropertyCategory,
                    })
                  }
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#0F4C3A] focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'All' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="filter-locality"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Locality
                </label>
                <select
                  id="filter-locality"
                  value={filters.locality}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      locality: e.target.value,
                    })
                  }
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#0F4C3A] focus:outline-none"
                >
                  <option value="All">All Chennai Localities</option>
                  {availableLocalities.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="filter-budget"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Max Budget ({filters.listingType === 'Rent' ? '₹ / month' : '₹ Lakhs / Crores'})
                </label>
                <select
                  id="filter-budget"
                  value={
                    filters.maxBudgetRupees === null
                      ? ''
                      : `${filters.listingType === 'Rent' ? 'Rent' : 'Buy'}:${filters.maxBudgetRupees}`
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      onChangeFilters({ ...filters, maxBudgetRupees: null });
                      return;
                    }
                    const [typePrefix, amountStr] = val.split(':');
                    const amount = Number(amountStr);
                    const nextListingType: 'All' | ListingType =
                      typePrefix === 'Rent' ? 'Rent' : 'Buy';
                    onChangeFilters({
                      ...filters,
                      listingType:
                        filters.listingType === 'All'
                          ? nextListingType
                          : filters.listingType,
                      maxBudgetRupees: Number.isFinite(amount) ? amount : null,
                    });
                  }}
                  className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-[#0F4C3A] focus:outline-none"
                >
                  {filters.listingType === 'All' ? (
                    <>
                      <option value="">Any Budget</option>
                      <optgroup label="Buy Budget (₹ Lakhs / Crores)">
                        {BUY_BUDGET_OPTIONS.filter((o) => o.value !== null).map(
                          (opt) => (
                            <option
                              key={`buy-${opt.label}`}
                              value={`Buy:${opt.value}`}
                            >
                              {opt.label}
                            </option>
                          )
                        )}
                      </optgroup>
                      <optgroup label="Rent Budget (₹ / Month)">
                        {RENT_BUDGET_OPTIONS.filter((o) => o.value !== null).map(
                          (opt) => (
                            <option
                              key={`rent-${opt.label}`}
                              value={`Rent:${opt.value}`}
                            >
                              {opt.label}
                            </option>
                          )
                        )}
                      </optgroup>
                    </>
                  ) : (
                    budgetOptions.map((opt) => (
                      <option
                        key={opt.label}
                        value={
                          opt.value === null
                            ? ''
                            : `${filters.listingType}:${opt.value}`
                        }
                      >
                        {opt.label}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="lg:col-span-3">
                <button
                  type="button"
                  onClick={onJumpToResults}
                  className="w-full h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span>Browse Properties</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
