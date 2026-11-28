import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AGENCY_CONFIG, buildWhatsAppUrl } from '../utils/formatters';

const TESTIMONIALS = [
  {
    quote:
      'We spent four months visiting unverified apartments along Medavakkam Main Road before meeting Velan Estates. Within two weekends they shortlisted three CMDA-approved East-facing units in Keelkattalai and handled the entire EC and bank legal check smoothly.',
    author: 'Aravindhan Krishnan',
    role: 'Principal Engineer, TCS Siruseri',
    context: 'Bought 3 BHK Apartment in Keelkattalai',
  },
  {
    quote:
      'Selling our parents’ independent house in Ram Nagar South while living abroad felt overwhelming. Their team handled photography, screened serious families only, and closed registration at ₹1.42 Cr in 34 days without a single wasted visit.',
    author: 'Dr. Revathi Narayanan',
    role: 'Consultant Physician, Adyar',
    context: 'Sold Independent House in Madipakkam',
  },
  {
    quote:
      'Relocating near Nanganallur Metro for work, I needed a quiet, well-ventilated 2 BHK within 10 days. Every photo matched the real flat, the rental agreement was transparent, and there were zero hidden maintenance surprises.',
    author: 'Prashanth Venkat',
    role: 'Product Manager, Guindy IT Park',
    context: 'Rented 2 BHK in Nanganallur',
  },
];

export function AboutAndContactSection() {
  const whatsappConsultationUrl = buildWhatsAppUrl(
    `Hello ${AGENCY_CONFIG.name}, I would like to schedule a consultation at your Madipakkam office.`
  );

  return (
    <>
      {/* About Us, RERA Verification & Client Testimonials */}
      <section id="about-us" className="py-16 sm:py-24 bg-[#F8F9FA]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          {/* Header & RERA Verification Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#0F4C3A]">
                About {AGENCY_CONFIG.name}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 text-balance">
                Fourteen years of clear-title brokerage across South Chennai neighborhoods.
              </h2>
              <p className="mt-4 text-[15px] text-slate-600 leading-relaxed max-w-2xl">
                Founded by R. Velan in 2012, our advisory focuses exclusively on
                Keelkattalai, Madipakkam, Nanganallur, Adambakkam, and
                Pallikaranai. We know every flood-line elevation, street width,
                UDS norm, and upcoming Metro station radius firsthand—so buyers
                never navigate legal or pricing ambiguity alone.
              </p>
            </div>

            {/* RERA Credential Box */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-6 h-6 text-[#0F4C3A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    TNRERA Registered Real Estate Agent
                  </p>
                  <p className="mt-1 text-sm font-mono text-slate-700 tabular-nums">
                    {AGENCY_CONFIG.reraNumber}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    Every listed resale home, new apartment, and residential plot
                    undergoes Encumbrance Certificate (EC), Patta, and CMDA/DTCP
                    sanction verification prior to site tours.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quantified Track Record Row */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-slate-200 py-8">
            <div>
              <p className="font-display text-3xl font-semibold text-slate-900 tabular-nums">
                420+
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                Closed Sales & Leases Since 2012
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Across Keelkattalai, Madipakkam & Nanganallur
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-slate-900 tabular-nums">
                100%
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                Clear Title & EC Verified Inventory
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Direct owner listings with verified Patta & approvals
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-slate-900 tabular-nums">
                21 Days
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                Median Time to Qualified Offer
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Measured across 2024–2026 residential mandates
              </p>
            </div>
          </div>

          {/* Attributable Client Testimonials adjacent to claims */}
          <div className="mt-12">
            <h3 className="font-display text-2xl font-medium text-slate-900">
              Client Stories
            </h3>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.author}
                  className="bg-white border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between"
                >
                  <blockquote className="text-sm text-slate-700 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-6 pt-4 border-t border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.author}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.role}</p>
                    <p className="text-xs font-medium text-[#0F4C3A] mt-1">
                      {item.context}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Office Map Section */}
      <section
        id="contact-us"
        className="py-16 sm:py-24 bg-white border-t border-slate-200/80"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Office Information */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-sm font-medium text-[#0F4C3A]">
                  Visit Our Office
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium tracking-tight text-slate-900 text-balance">
                  Speak directly with a South Chennai property advisor.
                </h2>
                <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">
                  Drop by our Madipakkam office for a site-map briefing, bank
                  loan comparison, or guided weekend tour across Keelkattalai,
                  Madipakkam, and Nanganallur.
                </p>

                <dl className="mt-8 space-y-5">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Office Address
                      </dt>
                      <dd className="mt-0.5 text-sm text-slate-800 leading-relaxed">
                        {AGENCY_CONFIG.officeAddress}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Direct Phone & WhatsApp
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
                        <a
                          href={`tel:${AGENCY_CONFIG.phoneRaw}`}
                          className="hover:text-[#0F4C3A] transition-colors"
                        >
                          {AGENCY_CONFIG.phoneDisplay}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Advisory Desk Email
                      </dt>
                      <dd className="mt-0.5 text-sm text-slate-800">
                        <a
                          href={`mailto:${AGENCY_CONFIG.email}`}
                          className="hover:text-[#0F4C3A] transition-colors"
                        >
                          {AGENCY_CONFIG.email}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#0F4C3A] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Working Hours
                      </dt>
                      <dd className="mt-0.5 text-sm text-slate-800">
                        {AGENCY_CONFIG.officeHours}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3">
                <a
                  href={`tel:${AGENCY_CONFIG.phoneRaw}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#0F4C3A]" />
                  <span>Call {AGENCY_CONFIG.phoneDisplay}</span>
                </a>
                <a
                  href={whatsappConsultationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] hover:bg-[#0A372A] rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right Google Maps Embed Card */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="flex-1 min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex flex-col">
                <iframe
                  title="Velan Estates Office Location — Madipakkam, Chennai"
                  src={AGENCY_CONFIG.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full flex-1 min-h-[300px] border-0"
                />
                <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-600 truncate">
                    Ram Nagar South, Madipakkam · 5 mins from Keelkattalai & Nanganallur
                  </span>
                  <a
                    href={AGENCY_CONFIG.googleMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C3A] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
