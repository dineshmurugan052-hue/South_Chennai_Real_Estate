import { FormEvent, useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { ListingType, PropertyCategory } from '../types/realEstate';
import { CHENNAI_LOCALITIES } from '../services/propertyRepository';
import { buildWhatsAppUrl, isValidIndianPhone } from '../utils/formatters';

interface SellPropertySectionProps {
  onSubmitSellerLead: (payload: {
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
  }) => void;
}

const CATEGORIES: PropertyCategory[] = [
  'Apartment',
  'Independent House',
  'Plot',
  'Commercial',
];

export function SellPropertySection({
  onSubmitSellerLead,
}: SellPropertySectionProps) {
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [listingType, setListingType] = useState<ListingType>('Buy');
  const [category, setCategory] = useState<PropertyCategory>('Apartment');
  const [locality, setLocality] = useState('Madipakkam');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('');
  const [configuration, setConfiguration] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submittedOwner, setSubmittedOwner] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError('');

    if (ownerName.trim().length < 2) {
      setError('Please enter the property owner name.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (!expectedPrice.trim()) {
      setError('Please provide an expected price or monthly rent.');
      return;
    }

    onSubmitSellerLead({
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      listingType,
      category,
      locality: locality.trim() || 'South Chennai',
      expectedPrice: expectedPrice.trim(),
      areaSqFt: areaSqFt.trim(),
      configuration: configuration.trim() || category,
      description: description.trim(),
    });

    setSubmittedOwner(ownerName.trim());
    setOwnerName('');
    setPhone('');
    setEmail('');
    setExpectedPrice('');
    setAreaSqFt('');
    setConfiguration('');
    setDescription('');
  };

  return (
    <section
      id="sell-property"
      className="py-16 sm:py-24 bg-white border-y border-slate-200/80"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left editorial column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#0F4C3A]">
              Homeowner Representation
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 text-balance">
              Sell or rent your South Chennai property directly through verified buyers.
            </h2>
            <p className="mt-4 text-[15px] text-slate-600 leading-relaxed">
              We inspect every property in person, benchmark against recent
              registration values in Keelkattalai, Madipakkam, and Nanganallur,
              and pre-qualify buyers before scheduling visits.
            </p>

            <div className="mt-10 space-y-6 border-t border-slate-200 pt-8">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  01. On-Site Inspection & Valuation
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Receive a realistic sale or rental price range based on recent
                  guideline and street-level closures within 24 hours.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  02. Clear-Title Photography & Listing
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  We organize daylight photos, verify CMDA/Patta paperwork, and
                  share your listing with our active buyer network.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  03. Screened Visits & Registration Support
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Every tour is accompanied by our team, with end-to-end support
                  for sale agreements, home loan coordination, and sub-registrar
                  closing.
                </p>
              </div>
            </div>
          </div>

          {/* Right homeowner submission form */}
          <div className="lg:col-span-7">
            <div className="bg-[#F8F9FA] border border-slate-200 rounded-2xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-medium text-slate-900">
                List Your Property
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Submit your property details below. Our senior advisor will
                contact you the same day.
              </p>

              {submittedOwner ? (
                <div className="mt-6 bg-white border border-[#0F4C3A]/30 rounded-xl p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-base font-semibold text-slate-900">
                        Property Details Received
                      </h4>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        Thank you, {submittedOwner}. Your submission has been
                        saved directly to our broker desk. We will reach out
                        within 4 business hours to arrange an inspection.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <a
                          href={buildWhatsAppUrl(
                            `Hello Velan Estates, I just submitted my property listing on your website under the name ${submittedOwner}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Share Photos on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmittedOwner(null)}
                          className="text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Submit Another Property
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  {/* Intent Segmented Toggle */}
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      I want to
                    </span>
                    <div className="inline-flex p-1 bg-slate-200/70 rounded-lg">
                      {(['Buy', 'Rent'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setListingType(type)}
                          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            listingType === type
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {type === 'Buy' ? 'Sell Property' : 'Rent Out Property'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="seller-name"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Owner Name
                      </label>
                      <input
                        id="seller-name"
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="e.g., Meenakshi Sundaram"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seller-phone"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Mobile Number
                      </label>
                      <input
                        id="seller-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g., 98401 55432"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="seller-category"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Property Category
                      </label>
                      <select
                        id="seller-category"
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as PropertyCategory)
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
                        htmlFor="seller-locality"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Locality in Chennai
                      </label>
                      <input
                        id="seller-locality"
                        list="chennai-localities-list"
                        value={locality}
                        onChange={(e) => setLocality(e.target.value)}
                        placeholder="e.g., Keelkattalai"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                      />
                      <datalist id="chennai-localities-list">
                        {CHENNAI_LOCALITIES.map((loc) => (
                          <option key={loc} value={loc} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="seller-price"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        {listingType === 'Buy'
                          ? 'Expected Price (₹)'
                          : 'Expected Rent (₹/mo)'}
                      </label>
                      <input
                        id="seller-price"
                        type="text"
                        required
                        value={expectedPrice}
                        onChange={(e) => setExpectedPrice(e.target.value)}
                        placeholder={
                          listingType === 'Buy' ? 'e.g., ₹95 Lakhs' : 'e.g., ₹26,000/mo'
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seller-area"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Area (Sq. Ft.)
                      </label>
                      <input
                        id="seller-area"
                        type="text"
                        value={areaSqFt}
                        onChange={(e) => setAreaSqFt(e.target.value)}
                        placeholder="e.g., 1,250"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seller-config"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Configuration
                      </label>
                      <input
                        id="seller-config"
                        type="text"
                        value={configuration}
                        onChange={(e) => setConfiguration(e.target.value)}
                        placeholder="e.g., 3 BHK / Plot"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="seller-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Email Address (Optional)
                    </label>
                    <input
                      id="seller-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="seller-desc"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Key Highlights (Age, Facing, Patta / CMDA Status)
                    </label>
                    <textarea
                      id="seller-desc"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Share road width, car parking availability, UDS share, or tenant preferences..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none resize-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <p className="text-xs text-slate-500">
                      Zero upfront listing fee. Direct broker follow-up only.
                    </p>
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Submit Property Details
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
