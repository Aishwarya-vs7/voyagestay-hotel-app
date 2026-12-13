'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Star,
  MapPin,
  Images,
  Maximize2,
  BedDouble,
  CheckCircle2,
  Zap,
  Wifi,
  Waves,
  Sparkles,
  Utensils,
  Car,
  Coffee,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useVoyageStay } from '@/components/VoyageStayProvider';
import {
  type Hotel,
  calculateNights,
  formatShortDate,
  formatMoney,
} from '@/lib/voyage-data';

type SectionTabId =
  | 'overview-section'
  | 'rooms-section'
  | 'amenities-section'
  | 'location-section'
  | 'reviews-section';

function AmenityIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'wifi':
      return <Wifi className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
    case 'pool':
      return <Waves className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
    case 'spa':
      return <Sparkles className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
    case 'car':
      return <Car className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
    case 'coffee':
      return <Coffee className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
    default:
      return <Utensils className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />;
  }
}

export function HotelDetailsClient({ hotel }: { hotel: Hotel }) {
  const router = useRouter();
  const { currency, searchState, setBookingDraft } = useVoyageStay();

  const [activeTab, setActiveTab] = useState<SectionTabId>('rooms-section');
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);

  const mosaicSlots = Array.from({ length: 5 }, (_, idx) => {
    return hotel.galleryImages[idx % hotel.galleryImages.length];
  });

  const nights = calculateNights(searchState.checkInISO, searchState.checkOutISO);
  const rateRangeLabel = `Rates for ${formatShortDate(searchState.checkInISO)} – ${formatShortDate(searchState.checkOutISO)} (${nights} ${nights === 1 ? 'Night' : 'Nights'} · ${searchState.adults} ${searchState.adults === 1 ? 'Adult' : 'Adults'})`;

  const handleSelectRoomPlan = (roomId: string, planId: string) => {
    setBookingDraft((prev) => ({
      ...prev,
      hotelSlug: hotel.slug,
      roomId,
      planId,
    }));
    router.push('/checkout');
  };

  const handleTabClick = (targetId: SectionTabId) => {
    setActiveTab(targetId);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openLightbox = (index: number) => {
    setGalleryIndex(index % hotel.galleryImages.length);
    setGalleryOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-6">
        {/* Breadcrumb Back Link */}
        <div className="flex flex-wrap items-center gap-1.5 font-body text-[12px] text-light-on-surface-variant">
          <Link
            href={`/results?city=${encodeURIComponent(hotel.cityLabel)}`}
            className="inline-flex items-center gap-1 text-light-primary hover:underline font-label font-semibold"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to {hotel.cityKey} Hotels</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span>{hotel.area}</span>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface">{hotel.name}</span>
        </div>

        {/* Photo Mosaic Header (1 Large Hero + 4 Smaller Thumbnails) */}
        <section
          aria-label="Hotel photo gallery"
          className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-lg overflow-hidden"
        >
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="relative md:col-span-2 md:row-span-2 h-64 md:h-96 bg-light-surface-container cursor-pointer overflow-hidden group"
          >
            <Image
              src={mosaicSlots[0].src}
              alt={mosaicSlots[0].alt}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </button>

          {mosaicSlots.slice(1, 4).map((slot, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => openLightbox(idx + 1)}
              className="relative h-32 md:h-[188px] bg-light-surface-container cursor-pointer overflow-hidden group"
            >
              <Image
                src={slot.src}
                alt={slot.alt}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
            </button>
          ))}

          <div className="relative h-32 md:h-[188px] bg-light-surface-container overflow-hidden">
            <Image
              src={mosaicSlots[4].src}
              alt={mosaicSlots[4].alt}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => openLightbox(0)}
              className="absolute inset-0 bg-deep-navy/55 hover:bg-deep-navy/45 text-card-white flex flex-col items-center justify-center gap-1 transition-colors duration-150 cursor-pointer"
            >
              <Images className="w-6 h-6" aria-hidden="true" />
              <span className="font-label text-[14px] font-semibold">
                View All {hotel.galleryImages.length} Photos
              </span>
            </button>
          </div>
        </section>

        {/* Hotel Title, Address, Verified Review Summary & Key Highlights */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1 text-warning font-label font-semibold">
                <Star className="w-4 h-4 fill-warning" aria-hidden="true" />
                <span>
                  {hotel.starCategory}-Star Luxury {hotel.propertyType}
                </span>
              </span>
              {hotel.highlights.map((item) => (
                <React.Fragment key={item}>
                  <span className="text-light-outline-variant" aria-hidden="true">·</span>
                  <span className="font-label font-semibold text-light-on-primary-container">
                    {item}
                  </span>
                </React.Fragment>
              ))}
            </div>
            <h1 className="font-headline text-[28px] leading-9 font-bold text-light-on-surface text-balance">
              {hotel.name}
            </h1>
            <p className="font-body text-[14px] text-light-on-surface-variant flex items-center gap-1">
              <MapPin className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
              <span>
                {hotel.address} · {hotel.distanceText.split('·')[1]?.trim() || hotel.distanceText}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-light-outline-variant">
            <div className="text-left md:text-right">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded bg-success text-on-success font-label text-[14px] font-semibold tabular-nums">
                {hotel.rating.toFixed(1)}/5 {hotel.ratingLabel}
              </span>
              <p className="font-body text-[12px] text-light-on-surface-variant mt-1 tabular-nums">
                Based on {hotel.reviewCount.toLocaleString('en-US')} verified stays
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleTabClick('rooms-section')}
              className="px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              Select Room
            </button>
          </div>
        </section>

        {/* Sticky Sub-Navigation Tabs */}
        <nav
          aria-label="Hotel details sections"
          className="sticky top-0 z-20 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-4 shadow-sm"
        >
          <div role="tablist" className="flex items-center gap-6 overflow-x-auto">
            {(
              [
                { id: 'overview-section', label: 'Overview' },
                { id: 'rooms-section', label: 'Rooms' },
                { id: 'amenities-section', label: 'Amenities' },
                { id: 'location-section', label: 'Location' },
                { id: 'reviews-section', label: 'Guest Reviews' },
              ] as const
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabClick(tab.id)}
                  className={`py-3.5 border-b-2 font-label text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    selected
                      ? 'border-light-primary text-light-primary'
                      : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Room Selection Section */}
        <section id="rooms-section" className="scroll-mt-16 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[22px] leading-7 font-bold text-light-on-surface">
                Choose Your Room
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant tabular-nums">
                {rateRangeLabel}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded bg-light-tertiary-container text-light-on-tertiary-container font-label text-[12px] font-semibold">
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>Instant Confirmation</span>
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {hotel.rooms.map((room) => (
              <article
                key={room.id}
                className={`bg-light-surface-container-lowest rounded-md shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${
                  room.highlighted
                    ? 'border-2 border-travel-blue'
                    : 'border border-light-outline-variant'
                }`}
              >
                <div className="lg:col-span-3 p-4 bg-light-surface-container-low border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col gap-2">
                  <div className="relative w-full h-36 rounded overflow-hidden bg-light-surface-container">
                    <Image
                      src={room.image}
                      alt={room.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
                    {room.name}
                  </h3>
                  <div className="flex flex-col gap-1 font-body text-[12px] text-light-on-surface-variant">
                    <span className="flex items-center gap-1.5">
                      <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{room.sizeText}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{room.bedText}</span>
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-9 divide-y divide-light-outline-variant">
                  {room.plans.map((plan) => (
                    <div
                      key={plan.id}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        plan.badge === 'POPULAR' ? 'bg-light-primary-container/30' : ''
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-title text-[16px] font-semibold text-light-on-surface">
                            {plan.name}
                          </span>
                          {plan.badge && (
                            <span
                              className={`px-2 py-0.5 rounded font-label text-[11px] font-semibold ${
                                plan.badgeTone === 'deal'
                                  ? 'bg-light-tertiary text-light-on-tertiary'
                                  : 'bg-success-container text-on-success-container'
                              }`}
                            >
                              {plan.badge}
                            </span>
                          )}
                        </div>
                        <span className="font-body text-[12px] text-light-on-surface-variant flex items-center gap-1">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-on-success-container shrink-0"
                            aria-hidden="true"
                          />
                          <span>{plan.subtitle}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-6">
                        <div className="text-left sm:text-right">
                          {plan.originalPricePerNight && (
                            <span className="font-body text-[12px] text-light-on-surface-variant line-through tabular-nums">
                              {formatMoney(plan.originalPricePerNight, currency)}
                            </span>
                          )}
                          <div className="font-headline text-[18px] font-bold text-light-on-surface tabular-nums">
                            {formatMoney(plan.pricePerNight, currency)}{' '}
                            <span className="font-body text-[12px] font-normal text-light-on-surface-variant">
                              / night
                            </span>
                          </div>
                          <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                            + {formatMoney(plan.taxesPerNight, currency)} taxes &amp; fees
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectRoomPlan(room.id, plan.id)}
                          className={`px-5 py-2.5 rounded font-label text-[14px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            plan.isPrimaryCta === false
                              ? 'border border-light-primary text-light-primary hover:bg-light-primary-container'
                              : 'bg-light-primary text-light-on-primary hover:bg-travel-blue'
                          }`}
                        >
                          Select Room
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Overview, Amenities, Location & Guest Reviews Summary */}
        <section id="overview-section" className="scroll-mt-16 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            id="amenities-section"
            className="scroll-mt-16 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2.5"
          >
            <h3 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
              Top Amenities
            </h3>
            <ul className="grid grid-cols-2 gap-2 font-body text-[14px] text-light-on-surface-variant">
              {hotel.topAmenities.map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <AmenityIcon icon={item.icon} />
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            id="location-section"
            className="scroll-mt-16 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2"
          >
            <h3 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
              Location Highlights
            </h3>
            <p className="font-body text-[14px] leading-5 text-light-on-surface-variant tabular-nums">
              {hotel.locationSummary}
            </p>
          </div>

          <div
            id="reviews-section"
            className="scroll-mt-16 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col gap-2"
          >
            <h3 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
              Guest Reviews
            </h3>
            <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
              &ldquo;{hotel.review.quote}&rdquo;
            </p>
            <span className="font-body text-[12px] text-light-on-surface-variant">
              — {hotel.review.author}, {hotel.review.dateLabel}
            </span>
          </div>
        </section>
      </main>

      <Footer />

      {/* Interactive Photo Gallery Lightbox Modal */}
      {galleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property photo gallery"
          className="fixed inset-0 z-50 bg-deep-navy/90 flex flex-col items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full flex flex-col gap-3">
            <div className="flex items-center justify-between text-white">
              <div>
                <h2 className="font-headline text-[18px] font-bold">{hotel.name}</h2>
                <p className="text-[13px] text-slate-300">
                  {hotel.galleryImages[galleryIndex].caption} ({galleryIndex + 1} /{' '}
                  {hotel.galleryImages.length})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                aria-label="Close gallery"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative h-[55vh] w-full rounded-lg overflow-hidden bg-deep-navy">
              <Image
                src={hotel.galleryImages[galleryIndex].src}
                alt={hotel.galleryImages[galleryIndex].alt}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
              />
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setGalleryIndex(
                    (prev) => (prev - 1 + hotel.galleryImages.length) % hotel.galleryImages.length,
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-deep-navy/70 hover:bg-deep-navy text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setGalleryIndex((prev) => (prev + 1) % hotel.galleryImages.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-deep-navy/70 hover:bg-deep-navy text-white cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto py-1">
              {hotel.galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setGalleryIndex(idx)}
                  className={`relative w-20 h-14 rounded overflow-hidden shrink-0 cursor-pointer border-2 ${
                    galleryIndex === idx ? 'border-travel-blue' : 'border-transparent opacity-65'
                  }`}
                >
                  <Image src={img.src} alt={img.alt} fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
