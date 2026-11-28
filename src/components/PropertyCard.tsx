import { ArrowUpRight, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { Property } from '../types/realEstate';
import {
  buildWhatsAppUrl,
  formatAreaSqFt,
  formatIndianPrice,
} from '../utils/formatters';
import { ResilientImage } from './ResilientImage';

interface PropertyCardProps {
  property: Property;
  onSelect: (property: Property) => void;
}

export function PropertyCard({ property, onSelect }: PropertyCardProps) {
  const formattedPrice = formatIndianPrice(
    property.priceInRupees,
    property.listingType
  );
  const formattedArea = formatAreaSqFt(property.areaSqFt);
  const coverImage = property.images[0] || '';

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Velan Estates, I am interested in "${property.title}" (${property.configuration}, ${property.locality}, listed at ${formattedPrice}). Please share more details and site visit availability.`
  );

  const isUnavailable =
    property.status === 'Sold' || property.status === 'Rented';

  return (
    <article className="group bg-white border border-slate-200/90 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:border-slate-300">
      {/* Cover photo — 4:3 consistent aspect ratio */}
      <button
        type="button"
        onClick={() => onSelect(property)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F4C3A]"
        aria-label={`View details for ${property.title}`}
      >
        <ResilientImage
          src={coverImage}
          alt={`${property.title} in ${property.locality}, Chennai`}
          fallbackTitle={property.title}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />

        {/* Subtle bottom scrim only when property has a non-standard availability notice */}
        {property.status !== 'Available' && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-4 py-3 flex items-center gap-1.5 text-white text-xs font-medium">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Status: {property.status}</span>
          </div>
        )}
      </button>

      {/* Card body */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Clean unboxed metadata kicker — zero pill boxes */}
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 font-medium">
          <span className="text-[#0F4C3A] font-semibold">
            {property.listingType === 'Buy' ? 'For Sale' : 'For Rent'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{property.category}</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-700">{property.locality}</span>
        </div>

        {/* Title */}
        <button
          type="button"
          onClick={() => onSelect(property)}
          className="mt-2 text-left cursor-pointer"
        >
          <h3 className="font-display text-lg font-medium text-slate-900 leading-snug group-hover:text-[#0F4C3A] transition-colors line-clamp-2">
            {property.title}
          </h3>
        </button>

        {/* Price + key dimensions in tabular numerals */}
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <p className="text-xl font-semibold text-slate-900 tabular-nums tracking-tight">
            {formattedPrice}
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
            <CheckCircle2
              className={`w-3.5 h-3.5 ${
                isUnavailable ? 'text-slate-400' : 'text-[#0F4C3A]'
              }`}
            />
            {property.status}
          </span>
        </div>

        {/* Inline specs */}
        <div className="mt-2.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm text-slate-600 tabular-nums">
          <span className="font-medium text-slate-800">{property.configuration}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>{formattedArea}</span>
          {property.facing && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>{property.facing}</span>
            </>
          )}
        </div>

        {/* Key amenities — clean unboxed typographic list separated by middots */}
        {property.amenities.length > 0 && (
          <p className="mt-3 mb-5 text-xs text-slate-500 leading-relaxed line-clamp-2">
            {property.amenities.slice(0, 4).join(' · ')}
            {property.amenities.length > 4
              ? ` · +${property.amenities.length - 4} more`
              : ''}
          </p>
        )}

        {/* Action footer */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelect(property)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors duration-150 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
