import { FormEvent, useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { Property } from '../types/realEstate';
import {
  AGENCY_CONFIG,
  buildWhatsAppUrl,
  formatAreaSqFt,
  formatIndianPrice,
  getLocalTodayIso,
  isValidIndianPhone,
} from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  onBookSiteVisit: (payload: {
    propertyId: string;
    propertyTitle: string;
    propertyLocality: string;
    name: string;
    phone: string;
    preferredDate: string;
    preferredTime: string;
    notes: string;
  }) => void;
}

const TIME_SLOTS = [
  'Morning (9:30 AM – 12:00 PM)',
  'Afternoon (2:00 PM – 4:30 PM)',
  'Evening (5:00 PM – 7:00 PM)',
];

export function PropertyDetailModal({
  property,
  onClose,
  onBookSiteVisit,
}: PropertyDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedVisit, setSubmittedVisit] = useState<{
    name: string;
    date: string;
    time: string;
  } | null>(null);

  useEffect(() => {
    setActiveImageIndex(0);
    setSubmittedVisit(null);
    setFormError('');
  }, [property?.id]);

  useEffect(() => {
    if (!property) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [property, onClose]);

  if (!property) return null;

  const images =
    property.images.length > 0 ? property.images : [''];
  const safeImageIndex = Math.min(activeImageIndex, images.length - 1);
  const formattedPrice = formatIndianPrice(
    property.priceInRupees,
    property.listingType
  );
  const formattedArea = formatAreaSqFt(property.areaSqFt);
  const todayIso = getLocalTodayIso();

  const whatsappDirectUrl = buildWhatsAppUrl(
    `Hello ${AGENCY_CONFIG.name}, I would like to discuss "${property.title}" in ${property.locality} (${formattedPrice}).`
  );

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFormError('');

    if (name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!preferredDate) {
      setFormError('Please choose a preferred date for your site visit.');
      return;
    }

    onBookSiteVisit({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocality: property.locality,
      name: name.trim(),
      phone: phone.trim(),
      preferredDate,
      preferredTime,
      notes: notes.trim(),
    });

    setSubmittedVisit({
      name: name.trim(),
      date: preferredDate,
      time: preferredTime,
    });
    setName('');
    setPhone('');
    setPreferredDate('');
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[1080px] max-h-[92vh] bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col my-auto">
        {/* Sticky modal header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-slate-200 bg-white shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="text-[#0F4C3A] font-semibold">
                {property.listingType === 'Buy' ? 'For Sale' : 'For Rent'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{property.category}</span>
              <span aria-hidden="true">·</span>
              <span>{property.locality}</span>
            </div>
            <h2
              id="property-detail-title"
              className="font-display text-lg sm:text-xl font-semibold text-slate-900 truncate mt-0.5"
            >
              {property.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close property details"
            className="w-10 h-10 rounded-lg border border-slate-200 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable modal body */}
        <div className="overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left column: Photo Gallery + Specs + Description + Amenities */}
            <div className="lg:col-span-7 space-y-7">
              {/* Interactive Photo Gallery */}
              <div>
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80">
                  <ResilientImage
                    src={images[safeImageIndex]}
                    alt={`${property.title} — photo ${safeImageIndex + 1}`}
                    fallbackTitle={property.title}
                    className="w-full h-full object-cover"
                  />

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevImage}
                        aria-label="Previous photo"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center border border-slate-200/80 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextImage}
                        aria-label="Next photo"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center border border-slate-200/80 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute right-3 bottom-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-xs font-medium tabular-nums">
                        {safeImageIndex + 1} / {images.length}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail selector */}
                {images.length > 1 && (
                  <div className="mt-3 grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                    {images.map((imgUrl, idx) => (
                      <button
                        key={`${property.id}-thumb-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-opacity cursor-pointer ${
                          idx === safeImageIndex
                            ? 'border-[#0F4C3A] opacity-100'
                            : 'border-transparent opacity-65 hover:opacity-100'
                        }`}
                      >
                        <ResilientImage
                          src={imgUrl}
                          alt={`${property.title} thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Location & Key Specifications */}
              <div className="border-t border-slate-200 pt-6">
                <div className="flex items-start gap-2 text-sm text-slate-600 mb-5">
                  <MapPin className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5" />
                  <span>{property.address || `${property.locality}, Chennai`}</span>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                  <div>
                    <dt className="text-xs text-slate-500">Built-up / Plot Area</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                      {formattedArea}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Configuration</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                      {property.configuration}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Availability</dt>
                    <dd className="mt-1 text-sm font-semibold text-slate-900">
                      {property.status}
                    </dd>
                  </div>
                  {property.facing && (
                    <div>
                      <dt className="text-xs text-slate-500">Orientation</dt>
                      <dd className="mt-1 text-sm font-semibold text-slate-900">
                        {property.facing}
                      </dd>
                    </div>
                  )}
                  {property.floorInfo && (
                    <div className="col-span-2">
                      <dt className="text-xs text-slate-500">Floor / Structure</dt>
                      <dd className="mt-1 text-sm font-semibold text-slate-900">
                        {property.floorInfo}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Full Description */}
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-base font-semibold text-slate-900">
                  Property Overview
                </h3>
                <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  {property.description}
                </p>
              </div>

              {/* Amenities List */}
              {property.amenities.length > 0 && (
                <div className="border-t border-slate-200 pt-6">
                  <h3 className="text-base font-semibold text-slate-900">
                    Amenities & Verification
                  </h3>
                  <ul className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {property.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-center gap-2.5 text-sm text-slate-700"
                      >
                        <Check className="w-4 h-4 text-[#0F4C3A] shrink-0" />
                        <span>{amenity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right column: Contiguous Price + Quick Contact + Book a Site Visit Form */}
            <div className="lg:col-span-5 lg:sticky lg:top-0">
              <div className="bg-[#F8F9FA] border border-slate-200 rounded-xl p-5 sm:p-6">
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">
                      {property.listingType === 'Buy'
                        ? 'Asking Price'
                        : 'Monthly Rent'}
                    </p>
                    <p className="text-2xl font-semibold text-slate-900 tabular-nums mt-0.5">
                      {formattedPrice}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C3A]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {property.status}
                  </span>
                </div>

                {/* Direct Call & WhatsApp actions */}
                <div className="grid grid-cols-2 gap-2.5 mt-4">
                  <a
                    href={`tel:${AGENCY_CONFIG.phoneRaw}`}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 text-[#0F4C3A] shrink-0" />
                    <span>Call Broker</span>
                  </a>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Book a Site Visit Form */}
                <div className="mt-6 pt-5 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#0F4C3A]" />
                    <h3 className="text-base font-semibold text-slate-900">
                      Book a Site Visit
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Schedule an accompanied tour with title document walkthrough.
                  </p>

                  {submittedVisit ? (
                    <div className="mt-4 bg-white border border-[#0F4C3A]/30 rounded-lg p-4">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-semibold text-slate-900">
                            Site Visit Requested
                          </p>
                          <p className="mt-1 text-slate-600 leading-relaxed">
                            Thank you, {submittedVisit.name}. We have logged your
                            visit for{' '}
                            <span className="font-medium text-slate-800">
                              {submittedVisit.date}
                            </span>{' '}
                            ({submittedVisit.time}). Our advisor will call to
                            confirm.
                          </p>
                          <div className="mt-3 flex items-center gap-3">
                            <a
                              href={buildWhatsAppUrl(
                                `Hi Velan Estates, I just booked a site visit for "${property.title}" on ${submittedVisit.date} (${submittedVisit.time}). My name is ${submittedVisit.name}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[#0F4C3A] hover:underline"
                            >
                              Confirm on WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => setSubmittedVisit(null)}
                              className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              Book Another Slot
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
                      <div>
                        <label
                          htmlFor="visit-name"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Full Name
                        </label>
                        <input
                          id="visit-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g., Karthik Subramanian"
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="visit-phone"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Phone Number (WhatsApp / Mobile)
                        </label>
                        <input
                          id="visit-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g., 98401 12345"
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="visit-date"
                            className="block text-xs font-medium text-slate-700 mb-1"
                          >
                            Preferred Date
                          </label>
                          <input
                            id="visit-date"
                            type="date"
                            min={todayIso}
                            required
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="visit-time"
                            className="block text-xs font-medium text-slate-700 mb-1"
                          >
                            Preferred Time
                          </label>
                          <select
                            id="visit-time"
                            value={preferredTime}
                            onChange={(e) => setPreferredTime(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0F4C3A] focus:outline-none"
                          >
                            {TIME_SLOTS.map((slot) => (
                              <option key={slot} value={slot}>
                                {slot}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="visit-notes"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Questions or Requirements (Optional)
                        </label>
                        <textarea
                          id="visit-notes"
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g., Looking for home loan pre-approval support"
                          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C3A] focus:outline-none resize-none"
                        />
                      </div>

                      {formError && (
                        <p role="alert" className="text-xs font-medium text-red-700">
                          {formError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className="w-full py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        Request Site Visit
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
