/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Lock, MessageCircle, Phone, RotateCcw } from 'lucide-react';
import {
  ListingType,
  Property,
  PropertyCategory,
  PropertyFilterState,
  SellerLead,
  SiteVisitRequest,
} from './types/realEstate';
import {
  CHENNAI_LOCALITIES,
  propertyRepository,
} from './services/propertyRepository';
import { AGENCY_CONFIG, buildWhatsAppUrl } from './utils/formatters';
import { Header, NavSection } from './components/Header';
import { HeroSearchSection } from './components/HeroSearchSection';
import { PropertyCard } from './components/PropertyCard';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { SellPropertySection } from './components/SellPropertySection';
import { AboutAndContactSection } from './components/AboutAndContactSection';
import { AdminPanel } from './components/AdminPanel';

const INITIAL_FILTERS: PropertyFilterState = {
  listingType: 'All',
  category: 'All',
  locality: 'All',
  maxBudgetRupees: null,
  searchQuery: '',
};

export default function App() {
  const [properties, setProperties] = useState<Property[]>(() =>
    propertyRepository.listProperties()
  );
  const [siteVisits, setSiteVisits] = useState<SiteVisitRequest[]>(() =>
    propertyRepository.listSiteVisits()
  );
  const [sellerLeads, setSellerLeads] = useState<SellerLead[]>(() =>
    propertyRepository.listSellerLeads()
  );

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname === '/admin' ||
      window.location.hash === '#admin'
    );
  });
  const [activeSection, setActiveSection] = useState<NavSection>(() =>
    isAdminRoute ? 'admin' : 'home'
  );
  const [filters, setFilters] = useState<PropertyFilterState>(INITIAL_FILTERS);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(
    null
  );

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === selectedPropertyId) ?? null,
    [properties, selectedPropertyId]
  );

  // Sync browser back/forward navigation for /admin hash support
  useEffect(() => {
    const handleHashOrPop = () => {
      const adminActive =
        window.location.pathname === '/admin' ||
        window.location.hash === '#admin';
      setIsAdminRoute(adminActive);
      setActiveSection((prev) =>
        adminActive ? 'admin' : prev === 'admin' ? 'home' : prev
      );
    };
    window.addEventListener('popstate', handleHashOrPop);
    window.addEventListener('hashchange', handleHashOrPop);
    return () => {
      window.removeEventListener('popstate', handleHashOrPop);
      window.removeEventListener('hashchange', handleHashOrPop);
    };
  }, []);

  // Track visible section in top nav as user scrolls on public storefront
  useEffect(() => {
    if (isAdminRoute || typeof IntersectionObserver === 'undefined') return;

    const sectionPairs: { id: string; nav: Exclude<NavSection, 'admin'> }[] = [
      { id: 'home-hero', nav: 'home' },
      { id: 'properties-grid', nav: 'properties' },
      { id: 'sell-property', nav: 'sell' },
      { id: 'about-us', nav: 'about' },
      { id: 'contact-us', nav: 'contact' },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const matched = sectionPairs.find(
            (pair) => pair.id === visible[0].target.id
          );
          if (matched) setActiveSection(matched.nav);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.3, 0.5] }
    );

    sectionPairs.forEach((pair) => {
      const el = document.getElementById(pair.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isAdminRoute]);

  const availableLocalities = useMemo(() => {
    const set = new Set<string>(['Keelkattalai', 'Madipakkam', 'Nanganallur']);
    properties.forEach((p) => {
      if (p.locality.trim()) set.add(p.locality.trim());
    });
    CHENNAI_LOCALITIES.slice(0, 5).forEach((loc) => set.add(loc));
    return Array.from(set);
  }, [properties]);

  const filteredProperties = useMemo(() => {
    return properties.filter((prop) => {
      if (
        filters.listingType !== 'All' &&
        prop.listingType !== filters.listingType
      ) {
        return false;
      }
      if (filters.category !== 'All' && prop.category !== filters.category) {
        return false;
      }
      if (
        filters.locality !== 'All' &&
        prop.locality.toLowerCase() !== filters.locality.toLowerCase()
      ) {
        return false;
      }
      if (
        filters.maxBudgetRupees !== null &&
        prop.priceInRupees > filters.maxBudgetRupees
      ) {
        return false;
      }
      if (filters.searchQuery.trim() !== '') {
        const q = filters.searchQuery.trim().toLowerCase();
        const hay = `${prop.title} ${prop.locality} ${prop.configuration} ${prop.category} ${prop.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [properties, filters]);

  const openAdminView = () => {
    setIsAdminRoute(true);
    setActiveSection('admin');
    if (window.location.hash !== '#admin') {
      window.history.pushState(null, '', '#admin');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdminView = () => {
    setIsAdminRoute(false);
    setActiveSection('home');
    if (
      window.location.hash === '#admin' ||
      window.location.pathname === '/admin'
    ) {
      const cleanPath =
        window.location.pathname === '/admin' ? '/' : window.location.pathname || '/';
      window.history.pushState(null, '', cleanPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (section: NavSection) => {
    if (section === 'admin') {
      openAdminView();
      return;
    }

    if (isAdminRoute) {
      setIsAdminRoute(false);
      if (
        window.location.hash === '#admin' ||
        window.location.pathname === '/admin'
      ) {
        const cleanPath =
          window.location.pathname === '/admin' ? '/' : window.location.pathname || '/';
        window.history.pushState(null, '', cleanPath);
      }
    }

    setActiveSection(section);

    const sectionIdMap: Record<Exclude<NavSection, 'admin'>, string> = {
      home: 'home-hero',
      properties: 'properties-grid',
      sell: 'sell-property',
      about: 'about-us',
      contact: 'contact-us',
    };

    window.setTimeout(() => {
      const targetId = sectionIdMap[section];
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 30);
  };

  // Repository-backed handlers
  const handleCreateProperty = (
    input: Omit<Property, 'id' | 'createdAt'>
  ): { ok: boolean; error?: string } => {
    const res = propertyRepository.createProperty(input);
    if (res.ok) {
      setProperties(propertyRepository.listProperties());
    }
    return { ok: res.ok, error: res.error };
  };

  const handleUpdateProperty = (
    id: string,
    updates: Partial<Omit<Property, 'id' | 'createdAt'>>
  ): { ok: boolean; error?: string } => {
    const res = propertyRepository.updateProperty(id, updates);
    if (res.ok) {
      setProperties(res.properties);
    }
    return { ok: res.ok, error: res.error };
  };

  const handleDeleteProperty = (id: string) => {
    const next = propertyRepository.deleteProperty(id);
    setProperties(next);
    if (selectedPropertyId === id) {
      setSelectedPropertyId(null);
    }
  };

  const handleResetSampleProperties = () => {
    const next = propertyRepository.resetToSampleProperties();
    setProperties(next);
  };

  const handleBookSiteVisit = (payload: {
    propertyId: string;
    propertyTitle: string;
    propertyLocality: string;
    name: string;
    phone: string;
    preferredDate: string;
    preferredTime: string;
    notes: string;
  }) => {
    propertyRepository.createSiteVisit(payload);
    setSiteVisits(propertyRepository.listSiteVisits());
  };

  const handleUpdateSiteVisitStatus = (
    id: string,
    status: SiteVisitRequest['status']
  ) => {
    const next = propertyRepository.updateSiteVisitStatus(id, status);
    setSiteVisits(next);
  };

  const handleSubmitSellerLead = (payload: {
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
  }) => {
    propertyRepository.createSellerLead(payload);
    setSellerLeads(propertyRepository.listSellerLeads());
  };

  const handleUpdateSellerLeadStatus = (
    id: string,
    status: SellerLead['status']
  ) => {
    const next = propertyRepository.updateSellerLeadStatus(id, status);
    setSellerLeads(next);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#111827]">
      <Header activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="flex-1">
        {isAdminRoute ? (
          <AdminPanel
            properties={properties}
            siteVisits={siteVisits}
            sellerLeads={sellerLeads}
            onCreateProperty={handleCreateProperty}
            onUpdateProperty={handleUpdateProperty}
            onDeleteProperty={handleDeleteProperty}
            onResetSampleProperties={handleResetSampleProperties}
            onUpdateSiteVisitStatus={handleUpdateSiteVisitStatus}
            onUpdateSellerLeadStatus={handleUpdateSellerLeadStatus}
            onExitAdmin={exitAdminView}
          />
        ) : (
          <>
            {/* 1. Hero Banner + Property Search Filter Bar */}
            <HeroSearchSection
              filters={filters}
              availableLocalities={availableLocalities}
              totalResults={filteredProperties.length}
              onChangeFilters={setFilters}
              onResetFilters={() => setFilters(INITIAL_FILTERS)}
              onJumpToResults={() => handleNavigate('properties')}
            />

            {/* 2. Property Listings Grid */}
            <section
              id="properties-grid"
              className="py-16 sm:py-20 bg-[#F8F9FA]"
            >
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200/80">
                  <div>
                    <p className="text-sm font-medium text-[#0F4C3A]">
                      Curated Chennai Inventory
                    </p>
                    <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-medium tracking-tight text-slate-900">
                      Available Properties
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 tabular-nums">
                      Showing {filteredProperties.length} of {properties.length}{' '}
                      verified listings
                      {filters.locality !== 'All'
                        ? ` in ${filters.locality}`
                        : ' across South Chennai'}
                      .
                    </p>
                  </div>

                  {/* Workspace utility: quick Broker Admin toggle */}
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={openAdminView}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#0F4C3A]" />
                      <span>Broker Admin Panel</span>
                    </button>
                  </div>
                </div>

                {/* Quick Locality Filter Row */}
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 mr-1">
                    Quick filter:
                  </span>
                  {['All', 'Keelkattalai', 'Madipakkam', 'Nanganallur'].map(
                    (loc) => {
                      const active = filters.locality === loc;
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() =>
                            setFilters((prev) => ({ ...prev, locality: loc }))
                          }
                          className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#0F4C3A] text-white'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {loc === 'All' ? 'All South Chennai' : loc}
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Grid */}
                {filteredProperties.length === 0 ? (
                  <div className="mt-10 bg-white border border-slate-200 rounded-2xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
                    <h3 className="font-display text-xl font-medium text-slate-900">
                      No listings match your current filters
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Try broadening your budget or locality selection, or message
                      our broker desk directly—we often have upcoming off-market
                      homes in Keelkattalai, Madipakkam, and Nanganallur.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setFilters(INITIAL_FILTERS)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Show All Properties</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${AGENCY_CONFIG.name}, I am looking for a ${
                            filters.category === 'All'
                              ? 'property'
                              : filters.category
                          } in ${
                            filters.locality === 'All'
                              ? 'South Chennai'
                              : filters.locality
                          }. Can you share off-market options?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Ask on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {filteredProperties.map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        onSelect={(prop) => setSelectedPropertyId(prop.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 3. Sell / List Your Property Section */}
            <SellPropertySection onSubmitSellerLead={handleSubmitSellerLead} />

            {/* 4. About Us, RERA Verification, Testimonials & Contact Map */}
            <AboutAndContactSection />
          </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800/80">
            <div className="md:col-span-5">
              <p className="font-display text-lg font-semibold text-white">
                {AGENCY_CONFIG.name}
              </p>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed max-w-sm">
                {AGENCY_CONFIG.tagline}. TNRERA Registration:{' '}
                <span className="font-mono text-slate-300">
                  {AGENCY_CONFIG.reraNumber}
                </span>
              </p>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <a
                  href={`tel:${AGENCY_CONFIG.phoneRaw}`}
                  className="inline-flex items-center gap-1.5 text-white hover:text-emerald-300 transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{AGENCY_CONFIG.phoneDisplay}</span>
                </a>
                <span aria-hidden="true" className="text-slate-700">
                  ·
                </span>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${AGENCY_CONFIG.name}, I would like to enquire about properties in South Chennai.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-emerald-300 transition-colors"
                >
                  WhatsApp Desk
                </a>
              </div>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-semibold text-white tracking-wide">
                Quick Navigation
              </p>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('properties')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Verified Properties
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('sell')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Sell or Rent Your Property
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('about')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    About &amp; RERA Credentials
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('contact')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Madipakkam Office &amp; Map
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold text-white tracking-wide">
                Broker Access
              </p>
              <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                Add new listings, update availability, and review site visit
                requests.
              </p>
              <button
                type="button"
                onClick={openAdminView}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Open Broker Admin (/admin)</span>
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {AGENCY_CONFIG.name}. All rights
              reserved.
            </p>
            <p>Serving Keelkattalai · Madipakkam · Nanganallur · South Chennai</p>
          </div>
        </div>
      </footer>

      {/* Property Detail + Site Visit Booking Modal */}
      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedPropertyId(null)}
        onBookSiteVisit={handleBookSiteVisit}
      />
    </div>
  );
}
