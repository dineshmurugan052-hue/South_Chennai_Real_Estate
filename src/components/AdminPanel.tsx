import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Edit3,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  AvailabilityStatus,
  ListingType,
  Property,
  PropertyCategory,
  SellerLead,
  SiteVisitRequest,
} from '../types/realEstate';
import {
  CHENNAI_LOCALITIES,
  COMMON_AMENITIES,
  PRESET_GALLERY_OPTIONS,
} from '../services/propertyRepository';
import {
  buildWhatsAppUrl,
  formatAreaSqFt,
  formatIndianPrice,
  parseIndianPriceInput,
} from '../utils/formatters';
import { ResilientImage } from './ResilientImage';
import { PropertyPhotoUploader } from './PropertyPhotoUploader';

const ADMIN_PASSCODE = 'velan2026';

interface AdminPanelProps {
  properties: Property[];
  siteVisits: SiteVisitRequest[];
  sellerLeads: SellerLead[];
  onCreateProperty: (
    input: Omit<Property, 'id' | 'createdAt'>
  ) => { ok: boolean; error?: string };
  onUpdateProperty: (
    id: string,
    updates: Partial<Omit<Property, 'id' | 'createdAt'>>
  ) => { ok: boolean; error?: string };
  onDeleteProperty: (id: string) => void;
  onResetSampleProperties: () => void;
  onUpdateSiteVisitStatus: (
    id: string,
    status: SiteVisitRequest['status']
  ) => void;
  onUpdateSellerLeadStatus: (
    id: string,
    status: SellerLead['status']
  ) => void;
  onExitAdmin: () => void;
}

type AdminTab = 'properties' | 'visits' | 'leads';

interface PropertyFormState {
  title: string;
  listingType: ListingType;
  category: PropertyCategory;
  locality: string;
  address: string;
  priceInRupees: string;
  areaSqFt: string;
  configuration: string;
  facing: string;
  floorInfo: string;
  selectedAmenities: string[];
  customAmenities: string;
  images: string[];
  status: AvailabilityStatus;
  description: string;
}

const EMPTY_FORM: PropertyFormState = {
  title: '',
  listingType: 'Buy',
  category: 'Apartment',
  locality: 'Keelkattalai',
  address: '',
  priceInRupees: '',
  areaSqFt: '',
  configuration: '2 BHK',
  facing: 'East Facing',
  floorInfo: '',
  selectedAmenities: ['Covered Car Parking', 'CMDA Approved'],
  customAmenities: '',
  images: [],
  status: 'Available',
  description: '',
};

const CATEGORIES: PropertyCategory[] = [
  'Apartment',
  'Independent House',
  'Plot',
  'Commercial',
];

const STATUSES: AvailabilityStatus[] = [
  'Available',
  'Under Offer',
  'Sold',
  'Rented',
];

export function AdminPanel({
  properties,
  siteVisits,
  sellerLeads,
  onCreateProperty,
  onUpdateProperty,
  onDeleteProperty,
  onResetSampleProperties,
  onUpdateSiteVisitStatus,
  onUpdateSellerLeadStatus,
  onExitAdmin,
}: AdminPanelProps) {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem('velan_admin_unlocked') === '1';
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const formContainerRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('properties');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<PropertyFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetSamples, setConfirmResetSamples] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const scrollToForm = () => {
    window.setTimeout(() => {
      formContainerRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  const triggerToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 3200);
  };

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (passcodeInput.trim() === ADMIN_PASSCODE) {
      setIsUnlocked(true);
      setAuthError('');
      window.sessionStorage.setItem('velan_admin_unlocked', '1');
    } else {
      setAuthError('Incorrect broker passcode. Please try again.');
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setPasscodeInput('');
    window.sessionStorage.removeItem('velan_admin_unlocked');
  };

  const filteredProperties = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.configuration.toLowerCase().includes(q)
    );
  }, [properties, searchTerm]);

  const openAddForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormError('');
    setActiveTab('properties');
    setShowForm(true);
    scrollToForm();
  };

  const openEditForm = (property: Property) => {
    const standardSet = new Set(COMMON_AMENITIES);
    const standard = property.amenities.filter((a) => standardSet.has(a));
    const custom = property.amenities.filter((a) => !standardSet.has(a));

    setEditingId(property.id);
    setFormState({
      title: property.title,
      listingType: property.listingType,
      category: property.category,
      locality: property.locality,
      address: property.address,
      priceInRupees: String(property.priceInRupees),
      areaSqFt: String(property.areaSqFt),
      configuration: property.configuration,
      facing: property.facing || '',
      floorInfo: property.floorInfo || '',
      selectedAmenities: standard,
      customAmenities: custom.join(', '),
      images: [...property.images],
      status: property.status,
      description: property.description,
    });
    setFormError('');
    setShowForm(true);
    scrollToForm();
  };

  const openFormFromSellerLead = (lead: SellerLead) => {
    const numericArea = lead.areaSqFt.replace(/[^\d]/g, '');
    const parsedPrice = parseIndianPriceInput(lead.expectedPrice);
    setEditingId(null);
    setFormState({
      ...EMPTY_FORM,
      title: `${lead.configuration || lead.category} in ${lead.locality}`,
      listingType: lead.listingType,
      category: lead.category,
      locality: lead.locality,
      address: `${lead.locality}, Chennai`,
      priceInRupees: parsedPrice,
      areaSqFt: numericArea,
      configuration: lead.configuration || lead.category,
      description:
        lead.description ||
        `Owner-submitted ${lead.category} in ${lead.locality}. Expected price: ${lead.expectedPrice}.`,
    });
    setFormError('');
    setActiveTab('properties');
    setShowForm(true);
    scrollToForm();
  };

  const toggleAmenity = (amenity: string) => {
    setFormState((prev) => {
      const exists = prev.selectedAmenities.includes(amenity);
      return {
        ...prev,
        selectedAmenities: exists
          ? prev.selectedAmenities.filter((a) => a !== amenity)
          : [...prev.selectedAmenities, amenity],
      };
    });
  };

  const handleSaveProperty = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

    const parsedPrice = Number(formState.priceInRupees.replace(/[^\d]/g, ''));
    const parsedArea = Number(formState.areaSqFt.replace(/[^\d]/g, ''));

    if (formState.title.trim().length < 4) {
      setFormError('Please enter a descriptive property title.');
      return;
    }
    if (!formState.locality.trim()) {
      setFormError('Please specify the Chennai locality.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid numeric price in Rupees (e.g., 8500000 for ₹85 Lakhs or 24000 for rent).');
      return;
    }
    if (!Number.isFinite(parsedArea) || parsedArea <= 0) {
      setFormError('Please enter a valid area in Sq. Ft.');
      return;
    }

    const extraAmenities = formState.customAmenities
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    const amenities = Array.from(
      new Set([...formState.selectedAmenities, ...extraAmenities])
    );

    const payload: Omit<Property, 'id' | 'createdAt'> = {
      title: formState.title.trim(),
      listingType: formState.listingType,
      category: formState.category,
      locality: formState.locality.trim(),
      address:
        formState.address.trim() || `${formState.locality.trim()}, Chennai`,
      priceInRupees: parsedPrice,
      areaSqFt: parsedArea,
      configuration: formState.configuration.trim() || formState.category,
      facing: formState.facing.trim() || undefined,
      floorInfo: formState.floorInfo.trim() || undefined,
      amenities,
      images:
        formState.images.length > 0
          ? formState.images
          : [PRESET_GALLERY_OPTIONS[0].url],
      status: formState.status,
      description:
        formState.description.trim() ||
        `Verified ${formState.category.toLowerCase()} located in ${formState.locality.trim()}, Chennai.`,
    };

    if (editingId) {
      const result = onUpdateProperty(editingId, payload);
      if (!result.ok) {
        setFormError(result.error || 'Could not save changes.');
        return;
      }
      triggerToast(`Updated "${payload.title}"`);
    } else {
      const result = onCreateProperty(payload);
      if (!result.ok) {
        setFormError(result.error || 'Could not publish property.');
        return;
      }
      triggerToast(`Published "${payload.title}" to live listings`);
    }

    setShowForm(false);
    setEditingId(null);
  };

  const livePricePreview = useMemo(() => {
    const num = Number(formState.priceInRupees.replace(/[^\d]/g, ''));
    if (!num) return null;
    return formatIndianPrice(num, formState.listingType);
  }, [formState.priceInRupees, formState.listingType]);

  // Password Gate Screen
  if (!isUnlocked) {
    return (
      <section className="min-h-[75vh] bg-[#F8F9FA] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-7 sm:p-8">
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Property Storefront</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#0F4C3A]/10 text-[#0F4C3A] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold text-slate-900">
                Broker Admin Panel
              </h1>
              <p className="text-xs text-slate-500">
                Manage Chennai inventory, site visits & seller leads
              </p>
            </div>
          </div>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Broker Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors cursor-pointer"
            >
              Unlock Broker Portal
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Prototype passcode:{' '}
              <code className="font-mono font-semibold text-slate-800">
                {ADMIN_PASSCODE}
              </code>
            </span>
            <button
              type="button"
              onClick={() => setPasscodeInput(ADMIN_PASSCODE)}
              className="font-medium text-[#0F4C3A] hover:underline cursor-pointer"
            >
              Auto-fill
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[80vh] bg-[#F8F9FA] py-8 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Workspace Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Site</span>
            </button>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-slate-900">
              Broker Inventory & Leads Desk
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Changes save automatically in browser localStorage and update the
              live storefront immediately.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Property</span>
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {/* Toast confirmation */}
        {toastMessage && (
          <div
            role="status"
            className="mt-4 px-4 py-3 rounded-lg bg-[#0F4C3A] text-white text-sm font-medium flex items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="Dismiss message"
              className="text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('properties')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                activeTab === 'properties'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Properties ({properties.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('visits')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                activeTab === 'visits'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Site Visits ({siteVisits.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                activeTab === 'leads'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Owner Submissions ({sellerLeads.length})
            </button>
          </div>

          {activeTab === 'properties' && (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search title or locality..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                />
              </div>
              {confirmResetSamples ? (
                <div className="inline-flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSampleProperties();
                      setConfirmResetSamples(false);
                      triggerToast('Restored 3 default Chennai sample properties');
                    }}
                    className="px-2.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetSamples(false)}
                    className="px-2 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetSamples(true)}
                  title="Reset to 3 sample Chennai properties"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Samples</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Add / Edit Property Form Panel */}
        {showForm && (
          <div
            ref={formContainerRef}
            className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 scroll-mt-20"
          >
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <h2 className="font-display text-xl font-medium text-slate-900">
                  {editingId ? 'Edit Property Listing' : 'Add New Property'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fill in accurate Chennai specifications and Indian pricing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                aria-label="Close form"
                className="w-9 h-9 rounded-lg border border-slate-200 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="mt-6 space-y-5" noValidate>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label
                    htmlFor="prop-title"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Property Title
                  </label>
                  <input
                    id="prop-title"
                    type="text"
                    required
                    value={formState.title}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g., East-Facing 3 BHK Corner Flat Near Keelkattalai Metro"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-type"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Listing Type
                  </label>
                  <select
                    id="prop-type"
                    value={formState.listingType}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        listingType: e.target.value as ListingType,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  >
                    <option value="Buy">Buy (For Sale)</option>
                    <option value="Rent">Rent (Monthly Lease)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prop-category"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Property Category
                  </label>
                  <select
                    id="prop-category"
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        category: e.target.value as PropertyCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prop-locality"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Locality
                  </label>
                  <input
                    id="prop-locality"
                    list="admin-locality-list"
                    required
                    value={formState.locality}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, locality: e.target.value }))
                    }
                    placeholder="e.g., Madipakkam"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  />
                  <datalist id="admin-locality-list">
                    {CHENNAI_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="prop-status"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Availability Status
                  </label>
                  <select
                    id="prop-status"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        status: e.target.value as AvailabilityStatus,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="prop-price"
                      className="block text-xs font-medium text-slate-700"
                    >
                      {formState.listingType === 'Buy'
                        ? 'Total Price in Rupees (₹)'
                        : 'Monthly Rent in Rupees (₹)'}
                    </label>
                    {livePricePreview && (
                      <span className="text-xs font-semibold text-[#0F4C3A] tabular-nums">
                        Displays as: {livePricePreview}
                      </span>
                    )}
                  </div>
                  <input
                    id="prop-price"
                    type="number"
                    min="1000"
                    step="1000"
                    required
                    value={formState.priceInRupees}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        priceInRupees: e.target.value,
                      }))
                    }
                    placeholder={
                      formState.listingType === 'Buy'
                        ? 'e.g., 8500000 for ₹85 Lakhs'
                        : 'e.g., 24000 for ₹24,000/mo'
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-area"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Area (Sq. Ft.)
                  </label>
                  <input
                    id="prop-area"
                    type="number"
                    min="100"
                    required
                    value={formState.areaSqFt}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, areaSqFt: e.target.value }))
                    }
                    placeholder="e.g., 1350"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-config"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Configuration
                  </label>
                  <input
                    id="prop-config"
                    type="text"
                    value={formState.configuration}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        configuration: e.target.value,
                      }))
                    }
                    placeholder="e.g., 2 BHK, 3 BHK Duplex, Corner Plot"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-facing"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Facing / Orientation (Optional)
                  </label>
                  <input
                    id="prop-facing"
                    type="text"
                    value={formState.facing}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, facing: e.target.value }))
                    }
                    placeholder="e.g., East Facing"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-address"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Street Address / Landmark
                  </label>
                  <input
                    id="prop-address"
                    type="text"
                    value={formState.address}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, address: e.target.value }))
                    }
                    placeholder="e.g., Off Medavakkam Main Road, Keelkattalai"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prop-floor"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Floor / Structure Details (Optional)
                  </label>
                  <input
                    id="prop-floor"
                    type="text"
                    value={formState.floorInfo}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, floorInfo: e.target.value }))
                    }
                    placeholder="e.g., 2nd of 4 Floors · 8 Units Total"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
              </div>

              {/* Amenities selection */}
              <div className="pt-2 border-t border-slate-100">
                <span className="block text-xs font-medium text-slate-700 mb-2.5">
                  Select Amenities
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {COMMON_AMENITIES.map((amenity) => {
                    const checked = formState.selectedAmenities.includes(amenity);
                    return (
                      <label
                        key={amenity}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#0F4C3A]/8 border-[#0F4C3A]/40 text-[#0F4C3A]'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAmenity(amenity)}
                          className="accent-[#0F4C3A]"
                        />
                        <span className="truncate">{amenity}</span>
                      </label>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={formState.customAmenities}
                  onChange={(e) =>
                    setFormState((p) => ({
                      ...p,
                      customAmenities: e.target.value,
                    }))
                  }
                  placeholder="Additional amenities (comma-separated, e.g., Intercom, Clubhouse, Solar Heater)"
                  className="mt-3 w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                />
              </div>

              {/* Photo Gallery Upload + Live Camera Capture */}
              <PropertyPhotoUploader
                images={formState.images}
                onChange={(nextImages) =>
                  setFormState((p) => ({ ...p, images: nextImages }))
                }
              />

              {/* Description */}
              <div>
                <label
                  htmlFor="prop-description"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Full Property Description
                </label>
                <textarea
                  id="prop-description"
                  rows={3}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe layout, proximity to Metro/main roads, UDS share, title verification, and water supply..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Publish Property'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 1: Properties Table */}
        {activeTab === 'properties' && (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            {filteredProperties.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No matching properties found.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Clear your search query or add a new Chennai property listing.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                      <th className="py-3.5 px-4">Property</th>
                      <th className="py-3.5 px-4">Type & Locality</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Specs</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-sm">
                    {filteredProperties.map((prop) => (
                      <tr key={prop.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="w-14 h-11 rounded-lg overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                              <ResilientImage
                                src={prop.images[0] || ''}
                                alt={prop.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate max-w-[240px]">
                                {prop.title}
                              </p>
                              <p className="text-xs text-slate-500 truncate max-w-[240px]">
                                {prop.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="text-slate-900 font-medium">
                            {prop.locality}
                          </p>
                          <p className="text-xs text-slate-500">
                            {prop.listingType === 'Buy' ? 'For Sale' : 'For Rent'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatIndianPrice(
                            prop.priceInRupees,
                            prop.listingType
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                          <span>{prop.configuration}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span>{formatAreaSqFt(prop.areaSqFt)}</span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Availability status for ${prop.title}`}
                            value={prop.status}
                            onChange={(e) => {
                              const nextStatus = e.target
                                .value as AvailabilityStatus;
                              const res = onUpdateProperty(prop.id, {
                                status: nextStatus,
                              });
                              if (res.ok) {
                                triggerToast(
                                  `Marked "${prop.title}" as ${nextStatus}`
                                );
                              } else {
                                triggerToast(
                                  res.error || 'Could not update status.'
                                );
                              }
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800 focus:border-[#0F4C3A] focus:outline-none"
                          >
                            {STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          {confirmDeleteId === prop.id ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProperty(prop.id);
                                  setConfirmDeleteId(null);
                                  triggerToast(`Deleted "${prop.title}"`);
                                }}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditForm(prop)}
                                aria-label={`Edit ${prop.title}`}
                                className="p-2 text-slate-600 hover:text-[#0F4C3A] hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(prop.id)}
                                aria-label={`Delete ${prop.title}`}
                                className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Site Visit Bookings */}
        {activeTab === 'visits' && (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            {siteVisits.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No site visit bookings yet.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  When buyers book a site visit from any property detail modal,
                  their requests appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {siteVisits.map((visit) => (
                  <div
                    key={visit.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500">
                        {visit.propertyLocality} · Preferred: {visit.preferredDate}{' '}
                        ({visit.preferredTime})
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {visit.name}{' '}
                        <span className="font-normal text-slate-500">
                          for {visit.propertyTitle}
                        </span>
                      </h3>
                      <p className="text-xs font-mono text-slate-700 tabular-nums">
                        {visit.phone}
                      </p>
                      {visit.notes && (
                        <p className="text-xs text-slate-600 pt-1">
                          Note: {visit.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={`tel:${visit.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${visit.name}, confirming your site visit request for ${visit.propertyTitle} on ${visit.preferredDate} (${visit.preferredTime}).`,
                          visit.phone
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-md"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <select
                        aria-label={`Status for ${visit.name}`}
                        value={visit.status}
                        onChange={(e) =>
                          onUpdateSiteVisitStatus(
                            visit.id,
                            e.target.value as SiteVisitRequest['status']
                          )
                        }
                        className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Scheduled">Scheduled</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Homeowner "Sell Your Property" Submissions */}
        {activeTab === 'leads' && (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
            {sellerLeads.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium text-slate-900">
                  No homeowner submissions yet.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Submissions from the “List Your Property” section will appear
                  here for broker review.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {sellerLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500">
                        {lead.listingType === 'Buy' ? 'For Sale' : 'For Rent'} ·{' '}
                        {lead.category} · {lead.locality}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {lead.ownerName}{' '}
                        <span className="font-normal text-slate-600">
                          — {lead.expectedPrice}
                          {lead.areaSqFt ? ` · ${lead.areaSqFt} Sq. Ft.` : ''}
                        </span>
                      </h3>
                      <p className="text-xs font-mono text-slate-700 tabular-nums">
                        {lead.phone}
                        {lead.email ? ` · ${lead.email}` : ''}
                      </p>
                      {lead.description && (
                        <p className="text-xs text-slate-600 pt-1 max-w-2xl">
                          {lead.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call</span>
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${lead.ownerName}, thank you for submitting your ${lead.category} in ${lead.locality} to Velan Estates. When is a good time for an inspection?`,
                          lead.phone
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-md"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => openFormFromSellerLead(lead)}
                        className="px-3 py-1.5 text-xs font-medium text-[#0F4C3A] bg-[#0F4C3A]/10 hover:bg-[#0F4C3A]/15 rounded-md transition-colors cursor-pointer"
                      >
                        Create Listing Draft
                      </button>
                      <select
                        aria-label={`Status for ${lead.ownerName}`}
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateSellerLeadStatus(
                            lead.id,
                            e.target.value as SellerLead['status']
                          )
                        }
                        className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md text-slate-800"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Listed">Listed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
