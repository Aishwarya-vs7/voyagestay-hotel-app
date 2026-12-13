'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Calendar,
  Users,
  ChevronDown,
  Search,
  Tag,
  Umbrella,
  CreditCard,
  Utensils,
  ArrowRight,
  Copy,
  Check,
  Mountain,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useVoyageStay } from '@/components/VoyageStayProvider';
import {
  HERO_BANNER_IMAGE,
  DESTINATIONS,
  PROMO_OFFERS,
  HOTELS,
  SEARCH_CITY_OPTIONS,
  calculateNights,
  formatShortDate,
  formatMoney,
} from '@/lib/voyage-data';

export function HomeSearchClient() {
  const router = useRouter();
  const { currency, searchState, setSearchState, setBookingDraft } = useVoyageStay();

  const [cityDraft, setCityDraft] = useState<string | null>(null);
  const cityInput = cityDraft ?? searchState.city;
  const [cityOpen, setCityOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const cityRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const guestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (cityRef.current && !cityRef.current.contains(target)) setCityOpen(false);
      if (dateRef.current && !dateRef.current.contains(target)) setDateOpen(false);
      if (guestRef.current && !guestRef.current.contains(target)) setGuestOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const nights = calculateNights(searchState.checkInISO, searchState.checkOutISO);
  const dateRangeDisplay = `${formatShortDate(searchState.checkInISO)} – ${formatShortDate(searchState.checkOutISO)} (${nights} ${nights === 1 ? 'Night' : 'Nights'})`;
  const guestSummaryDisplay = `${searchState.adults} ${searchState.adults === 1 ? 'Adult' : 'Adults'}, ${searchState.childrenCount} ${searchState.childrenCount === 1 ? 'Child' : 'Children'} · ${searchState.rooms} ${searchState.rooms === 1 ? 'Room' : 'Rooms'}`;

  const filteredCities = SEARCH_CITY_OPTIONS.filter((opt) =>
    opt.label.toLowerCase().includes(cityInput.trim().toLowerCase()),
  );
  const displayCities = filteredCities.length > 0 ? filteredCities : SEARCH_CITY_OPTIONS;

  const updateStepper = (key: 'adults' | 'childrenCount' | 'rooms', dir: -1 | 1) => {
    setSearchState((prev) => {
      const min = key === 'childrenCount' ? 0 : 1;
      const max = key === 'rooms' ? 5 : 8;
      return {
        ...prev,
        [key]: Math.max(min, Math.min(max, prev[key] + dir)),
      };
    });
  };

  const handleCheckInChange = (nextCheckIn: string) => {
    if (!nextCheckIn) return;
    setSearchState((prev) => {
      const inDate = new Date(`${nextCheckIn}T00:00:00`);
      const outDate = new Date(`${prev.checkOutISO}T00:00:00`);
      let nextCheckOut = prev.checkOutISO;
      if (outDate <= inDate) {
        const bumped = new Date(inDate);
        bumped.setDate(bumped.getDate() + 1);
        nextCheckOut = bumped.toISOString().slice(0, 10);
      }
      return { ...prev, checkInISO: nextCheckIn, checkOutISO: nextCheckOut };
    });
  };

  const handleCheckOutChange = (nextCheckOut: string) => {
    if (!nextCheckOut) return;
    setSearchState((prev) => {
      const inDate = new Date(`${prev.checkInISO}T00:00:00`);
      const outDate = new Date(`${nextCheckOut}T00:00:00`);
      if (outDate <= inDate) return prev;
      return { ...prev, checkOutISO: nextCheckOut };
    });
  };

  const applyPresetNights = (presetNights: number) => {
    setSearchState((prev) => {
      const inDate = new Date(`${prev.checkInISO}T00:00:00`);
      inDate.setDate(inDate.getDate() + presetNights);
      return { ...prev, checkOutISO: inDate.toISOString().slice(0, 10) };
    });
    setDateOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCity = cityInput.trim() || 'Goa, India';
    setSearchState((prev) => ({ ...prev, city: resolvedCity }));
    setCityDraft(null);
    router.push(`/results?city=${encodeURIComponent(resolvedCity)}`);
  };

  const handleDestinationClick = (searchValue: string) => {
    setSearchState((prev) => ({ ...prev, city: searchValue }));
    setCityDraft(null);
    router.push(`/results?city=${encodeURIComponent(searchValue)}`);
  };

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Ignore clipboard permission errors in restricted frames
    }
    setBookingDraft((prev) => ({ ...prev, promoCode: code }));
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((curr) => (curr === code ? null : curr));
    }, 1800);
  };

  const trendingHotels = HOTELS.filter((h) => h.trending);

  return (
    <div className="min-h-screen flex flex-col">
      <Header sticky />

      <main className="flex-1">
        {/* Hero Banner & Multi-Field Search Widget */}
        <section className="relative bg-deep-navy">
          <div className="relative h-80 sm:h-96 overflow-hidden">
            <Image
              src={HERO_BANNER_IMAGE}
              alt="Luxury coastal resort infinity pool overlooking turquoise sea at sunset"
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-deep-navy/70 via-deep-navy/40 to-deep-navy/85" />
            <div className="relative z-10 h-full max-w-7xl mx-auto px-4 lg:px-6 flex flex-col justify-center pb-12">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="max-w-2xl flex flex-col gap-2.5"
              >
                <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded bg-light-tertiary text-light-on-tertiary">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-label text-[11px] leading-3.5 font-semibold tracking-wider">
                    SEASONAL ESCAPES · UP TO 30% OFF
                  </span>
                </span>
                <h1 className="font-display text-[28px] leading-9 sm:text-[40px] sm:leading-[48px] tracking-tight font-extrabold text-card-white text-balance">
                  Find your next stay with transparent pricing
                </h1>
                <p className="font-body text-[14px] leading-5 sm:text-[16px] sm:leading-6 text-light-surface-container-high text-pretty">
                  Verified guest reviews, instant free cancellation options, and zero hidden fees at checkout.
                </p>
              </motion.div>
            </div>
          </div>

          {/* Floating Search Widget */}
          <div className="max-w-7xl mx-auto px-4 lg:px-6 relative -mt-16 pb-8 z-20">
            <form
              onSubmit={handleSearchSubmit}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg p-4 sm:p-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                {/* City / Area / Hotel Autocomplete */}
                <div ref={cityRef} className="lg:col-span-4 relative">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                      City, Area, or Hotel
                    </span>
                    <div className="relative flex items-center">
                      <MapPin
                        className="w-4 h-4 absolute left-3 text-light-primary pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="cityInput"
                        type="text"
                        value={cityInput}
                        onFocus={() => setCityOpen(true)}
                        onChange={(e) => {
                          setCityDraft(e.target.value);
                          setCityOpen(true);
                        }}
                        placeholder="Where are you going?"
                        autoComplete="off"
                        className="w-full pl-9 pr-3 py-3 rounded bg-light-surface-container-low border border-light-outline-variant text-[15px] font-semibold text-light-on-surface focus:bg-light-surface-container-lowest focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                      />
                    </div>
                  </label>

                  {cityOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg z-30 py-1">
                      {displayCities.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            setCityDraft(null);
                            setSearchState((prev) => ({ ...prev, city: opt.label }));
                            setCityOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-light-primary-container flex items-center justify-between cursor-pointer transition-colors"
                        >
                          <span className="font-body text-[14px] text-light-on-surface">
                            {opt.label}
                          </span>
                          <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                            {opt.staysLabel}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Check-in & Check-out Date Range */}
                <div ref={dateRef} className="lg:col-span-3 relative">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                      Check-in &amp; Check-out
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDateOpen((prev) => !prev);
                        setGuestOpen(false);
                      }}
                      aria-expanded={dateOpen}
                      className="w-full pl-9 pr-3 py-3 rounded bg-light-surface-container-low border border-light-outline-variant text-left text-[14px] font-semibold text-light-on-surface tabular-nums flex items-center justify-between focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue cursor-pointer relative"
                    >
                      <Calendar
                        className="w-4 h-4 absolute left-3 text-light-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate">{dateRangeDisplay}</span>
                    </button>
                  </div>

                  {dateOpen && (
                    <div className="absolute left-0 right-0 sm:w-80 top-full mt-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-4 z-30 flex flex-col gap-3">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-light-on-surface-variant">
                            Check-in
                          </span>
                          <input
                            type="date"
                            value={searchState.checkInISO}
                            onChange={(e) => handleCheckInChange(e.target.value)}
                            className="px-2.5 py-2 rounded border border-light-outline-variant text-[13px] text-light-on-surface tabular-nums focus:border-travel-blue focus:outline-none"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-light-on-surface-variant">
                            Check-out
                          </span>
                          <input
                            type="date"
                            value={searchState.checkOutISO}
                            min={searchState.checkInISO}
                            onChange={(e) => handleCheckOutChange(e.target.value)}
                            className="px-2.5 py-2 rounded border border-light-outline-variant text-[13px] text-light-on-surface tabular-nums focus:border-travel-blue focus:outline-none"
                          />
                        </label>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                        <div className="flex items-center gap-1.5">
                          {[2, 3, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => applyPresetNights(n)}
                              className={`px-2.5 py-1 rounded text-[12px] font-semibold cursor-pointer ${
                                nights === n
                                  ? 'bg-light-primary-container text-light-on-primary-container'
                                  : 'bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface'
                              }`}
                            >
                              {n}N
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setDateOpen(false)}
                          className="text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Rooms & Guests Selector */}
                <div ref={guestRef} className="lg:col-span-3 relative">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-[12px] leading-4 font-semibold text-light-on-surface-variant">
                      Rooms &amp; Guests
                    </span>
                    <button
                      id="guestTrigger"
                      type="button"
                      aria-expanded={guestOpen}
                      onClick={() => {
                        setGuestOpen((prev) => !prev);
                        setDateOpen(false);
                      }}
                      className="w-full pl-9 pr-3 py-3 rounded bg-light-surface-container-low border border-light-outline-variant text-left text-[14px] font-semibold text-light-on-surface tabular-nums flex items-center justify-between focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue cursor-pointer relative"
                    >
                      <Users
                        className="w-4 h-4 absolute left-3 text-light-primary"
                        aria-hidden="true"
                      />
                      <span className="truncate">{guestSummaryDisplay}</span>
                      <ChevronDown
                        className="w-4 h-4 text-light-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  {guestOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-4 z-30 flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-label text-[14px] font-semibold text-light-on-surface">
                            Adults
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            Ages 13+
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateStepper('adults', -1)}
                            aria-label="Decrease adults"
                            className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-label text-[14px] font-semibold tabular-nums">
                            {searchState.adults}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateStepper('adults', 1)}
                            aria-label="Increase adults"
                            className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-label text-[14px] font-semibold text-light-on-surface">
                            Children
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            Ages 0–12
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateStepper('childrenCount', -1)}
                            aria-label="Decrease children"
                            className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-label text-[14px] font-semibold tabular-nums">
                            {searchState.childrenCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateStepper('childrenCount', 1)}
                            aria-label="Increase children"
                            className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-label text-[14px] font-semibold text-light-on-surface">
                            Rooms
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            Max 4 guests/room
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateStepper('rooms', -1)}
                            aria-label="Decrease rooms"
                            className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center font-label text-[14px] font-semibold tabular-nums">
                            {searchState.rooms}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateStepper('rooms', 1)}
                            aria-label="Increase rooms"
                            className="w-8 h-8 rounded-full border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Search CTA */}
                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 px-3 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue transition-colors duration-150 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-label text-[14px] font-semibold">SEARCH HOTELS</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Super Offers & Bank Discounts */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-[22px] leading-7 font-bold text-light-on-surface">
                Super Offers &amp; Bank Discounts
              </h2>
              <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                Apply a promo code at checkout for instant savings on eligible stays.
              </p>
            </div>
            <Link
              href="/results"
              className="hidden sm:inline-flex items-center gap-1 font-label text-[14px] font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View All Offers</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PROMO_OFFERS.map((offer) => {
              const isCopied = copiedCode === offer.code;
              const tagColors =
                offer.tagTone === 'deal'
                  ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                  : offer.tagTone === 'bank'
                    ? 'bg-light-primary-container text-light-on-primary-container'
                    : 'bg-success-container text-on-success-container';

              const iconWrapColors =
                offer.tagTone === 'first'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-primary-container text-light-primary';

              return (
                <article
                  key={offer.code}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex w-fit px-2 py-0.5 rounded font-label text-[11px] leading-3.5 font-semibold tracking-wide ${tagColors}`}
                      >
                        {offer.tag}
                      </span>
                      <h3 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                        {offer.title}
                      </h3>
                      <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                        {offer.description}
                      </p>
                    </div>
                    <span
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconWrapColors}`}
                    >
                      {offer.icon === 'beach' && <Umbrella className="w-5 h-5" aria-hidden="true" />}
                      {offer.icon === 'card' && <CreditCard className="w-5 h-5" aria-hidden="true" />}
                      {offer.icon === 'breakfast' && <Utensils className="w-5 h-5" aria-hidden="true" />}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded bg-light-surface-container border border-dashed border-light-outline font-mono text-[13px] font-semibold text-light-on-surface">
                      {offer.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPromo(offer.code)}
                      className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer whitespace-nowrap"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-success" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{isCopied ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Curated Destinations Grid */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          <div className="mb-6">
            <h2 className="font-headline text-[22px] leading-7 font-bold text-light-on-surface">
              Popular Destinations
            </h2>
            <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
              Handpicked cities with top-rated stays and flexible cancellation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {DESTINATIONS.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => handleDestinationClick(dest.searchValue)}
                className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm hover:border-travel-blue hover:shadow-md transition-all duration-150 overflow-hidden flex flex-col h-full cursor-pointer"
              >
                <div className="relative h-36 w-full overflow-hidden bg-light-surface-container">
                  {dest.image ? (
                    <Image
                      src={dest.image}
                      alt={dest.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="relative w-full h-full bg-gradient-to-br from-emerald-900 via-teal-800 to-slate-900 overflow-hidden flex flex-col justify-between p-3">
                      <div className="absolute -bottom-6 -left-6 w-40 h-24 rounded-full bg-emerald-600/35 blur-sm" />
                      <div className="absolute -bottom-8 right-0 w-44 h-28 rounded-full bg-teal-500/25 blur-sm" />
                      <div className="relative z-10 flex items-center justify-between text-emerald-100/90">
                        <Mountain className="w-5 h-5" aria-hidden="true" />
                        <span className="text-[11px] font-medium tracking-wide text-emerald-100/80">
                          {dest.scenicTag}
                        </span>
                      </div>
                      <p className="relative z-10 text-[12px] font-semibold text-white/95">
                        Misty Tea Estates
                      </p>
                    </div>
                  )}
                </div>
                <div className="p-4 flex flex-col gap-1 flex-1 justify-between w-full">
                  <div>
                    <h3 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                      {dest.name}
                    </h3>
                    <p className="font-body text-[12px] leading-4 text-light-on-surface-variant tabular-nums">
                      {dest.propertyCount.toLocaleString('en-US')} properties
                    </p>
                  </div>
                  <p className="font-label text-[12px] leading-4 font-semibold text-light-primary tabular-nums">
                    From {formatMoney(dest.startingPrice, currency)} / night
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Trending Luxury & Boutique Stays */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-headline text-[22px] leading-7 font-bold text-light-on-surface">
                Trending Luxury &amp; Boutique Stays
              </h2>
              <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                Guest-favorite resorts and architectural villas with verified 4.5+ ratings.
              </p>
            </div>
            <Link
              href="/results"
              className="hidden sm:inline-flex items-center gap-1 font-label text-[14px] font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>Explore All</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {trendingHotels.map((hotel) => (
              <article
                key={hotel.slug}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden flex flex-col h-full"
              >
                <div className="relative h-48 bg-light-surface-container">
                  <Image
                    src={hotel.heroImage}
                    alt={`${hotel.name} exterior`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  {hotel.badge && (
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded font-label text-[11px] font-semibold ${
                        hotel.badgeTone === 'deal'
                          ? 'bg-light-tertiary text-light-on-tertiary'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {hotel.badge === 'SAVE 20% TODAY'
                        ? 'SAVE 20%'
                        : hotel.badge === 'BREAKFAST INCLUDED'
                          ? 'FREE BREAKFAST'
                          : hotel.badge}
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col justify-between flex-1 gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-label font-semibold text-on-success-container tabular-nums">
                        {hotel.rating.toFixed(1)}/5 {hotel.ratingLabel}
                      </span>
                      <span className="font-body text-light-on-surface-variant">
                        {hotel.starCategory}-Star {hotel.propertyType}
                      </span>
                    </div>
                    <h3 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
                      {hotel.name}
                    </h3>
                    <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                      {hotel.area}, {hotel.cityKey === 'Goa' ? 'North Goa' : hotel.cityKey}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                    <div>
                      <span className="font-body text-[12px] text-light-on-surface-variant line-through tabular-nums">
                        {formatMoney(hotel.originalPrice, currency)}
                      </span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-headline text-[18px] font-bold text-light-on-surface tabular-nums">
                          {formatMoney(hotel.pricePerNight, currency)}
                        </span>
                        <span className="font-body text-[12px] text-light-on-surface-variant">
                          / night
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/hotels/${hotel.slug}`}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold transition-colors duration-150 whitespace-nowrap"
                    >
                      View Rooms
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
