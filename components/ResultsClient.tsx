'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  MapPin,
  Pencil,
  SlidersHorizontal,
  Map as MapIcon,
  Star,
  Navigation,
  BadgeCheck,
  X,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useVoyageStay } from '@/components/VoyageStayProvider';
import {
  HOTELS,
  SEARCH_CITY_OPTIONS,
  calculateNights,
  formatShortDate,
  formatMoney,
  matchCityKey,
} from '@/lib/voyage-data';

type SortMode = 'popular' | 'price-asc' | 'price-desc' | 'rating';

const PROPERTY_TYPES = ['Hotel', 'Resort', 'Villa', 'Homestay'] as const;
const AMENITY_OPTIONS = [
  'Free Wi-Fi',
  'Swimming Pool',
  'Free Breakfast',
  'Spa',
  'Free Cancellation',
] as const;

export function ResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { currency, searchState, setSearchState } = useVoyageStay();

  const urlCity = searchParams.get('city');
  const activeCityLabel = urlCity || searchState.city || 'Goa, India';
  const activeCityKey = matchCityKey(activeCityLabel);

  useEffect(() => {
    if (urlCity && urlCity !== searchState.city) {
      setSearchState((prev) => ({ ...prev, city: urlCity }));
    }
  }, [urlCity, searchState.city, setSearchState]);

  const [editOpen, setEditOpen] = useState(false);
  const [editCity, setEditCity] = useState(activeCityLabel);
  const [editCheckIn, setEditCheckIn] = useState(searchState.checkInISO);
  const [editCheckOut, setEditCheckOut] = useState(searchState.checkOutISO);
  const [editAdults, setEditAdults] = useState(searchState.adults);
  const [editRooms, setEditRooms] = useState(searchState.rooms);

  const toggleEditForm = () => {
    if (!editOpen) {
      setEditCity(activeCityLabel);
      setEditCheckIn(searchState.checkInISO);
      setEditCheckOut(searchState.checkOutISO);
      setEditAdults(searchState.adults);
      setEditRooms(searchState.rooms);
    }
    setEditOpen((prev) => !prev);
  };

  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [maxPrice, setMaxPrice] = useState<number>(350);
  const [selectedStars, setSelectedStars] = useState<number[]>([5, 4, 3]);
  const [minRating, setMinRating] = useState<number>(4.0);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['Hotel', 'Resort', 'Villa']);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Free Wi-Fi', 'Free Cancellation']);
  const [mapOpen, setMapOpen] = useState(false);
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const cityHotels = useMemo(
    () => HOTELS.filter((h) => h.cityKey === activeCityKey),
    [activeCityKey],
  );

  const filteredAndSorted = useMemo(() => {
    const filtered = cityHotels.filter((hotel) => {
      if (maxPrice < 350 && hotel.pricePerNight > maxPrice) return false;
      if (selectedStars.length > 0 && !selectedStars.includes(hotel.starCategory)) return false;
      if (hotel.rating < minRating) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(hotel.propertyType)) return false;
      if (
        selectedAmenities.length > 0 &&
        !selectedAmenities.every((am) => hotel.amenities.includes(am))
      ) {
        return false;
      }
      return true;
    });

    const copy = [...filtered];
    if (sortMode === 'price-asc') copy.sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (sortMode === 'price-desc') copy.sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (sortMode === 'rating') copy.sort((a, b) => b.rating - a.rating);
    return copy;
  }, [cityHotels, maxPrice, selectedStars, minRating, selectedTypes, selectedAmenities, sortMode]);

  const toggleStar = (star: number) => {
    setSelectedStars((prev) =>
      prev.includes(star) ? prev.filter((s) => s !== star) : [...prev, star],
    );
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity],
    );
  };

  const resetFilters = () => {
    setMaxPrice(350);
    setSelectedStars([5, 4, 3]);
    setMinRating(4.0);
    setSelectedTypes(['Hotel', 'Resort', 'Villa']);
    setSelectedAmenities([]);
  };

  const handleApplyEditSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchState((prev) => ({
      ...prev,
      city: editCity,
      checkInISO: editCheckIn,
      checkOutISO: editCheckOut,
      adults: editAdults,
      rooms: editRooms,
    }));
    setEditOpen(false);
    router.replace(`/results?city=${encodeURIComponent(editCity)}`);
  };

  const nights = calculateNights(searchState.checkInISO, searchState.checkOutISO);
  const summaryDates = `${formatShortDate(searchState.checkInISO, true)} – ${formatShortDate(searchState.checkOutISO, true)} (${nights} ${nights === 1 ? 'Night' : 'Nights'})`;

  const starCounts = {
    5: cityHotels.filter((h) => h.starCategory === 5).length,
    4: cityHotels.filter((h) => h.starCategory === 4).length,
    3: cityHotels.filter((h) => h.starCategory === 3).length,
  };

  const filterSidebarContent = (
    <>
      <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant mb-4">
        <h2 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
          Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
        >
          Reset All
        </button>
      </div>

      <div className="flex flex-col gap-6">
        {/* Price Range Slider */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-[14px] font-semibold text-light-on-surface">
              Price per night
            </span>
            <span className="font-label text-[12px] font-semibold text-light-primary tabular-nums">
              {maxPrice >= 350
                ? `Up to ${formatMoney(350, currency)}+`
                : `Up to ${formatMoney(maxPrice, currency)}`}
            </span>
          </div>
          <input
            type="range"
            min={80}
            max={350}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price per night"
            className="w-full accent-light-primary cursor-pointer"
          />
          <div className="flex justify-between font-body text-[12px] text-light-on-surface-variant tabular-nums">
            <span>{formatMoney(80, currency)}</span>
            <span>{formatMoney(350, currency)}+</span>
          </div>
        </div>

        {/* Star Category */}
        <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Star Category
          </span>
          {[
            { star: 5, label: '5-Star Luxury', count: starCounts[5] },
            { star: 4, label: '4-Star Upscale', count: starCounts[4] },
            { star: 3, label: '3-Star Comfort', count: starCounts[3] },
          ].map((item) => (
            <label key={item.star} className="flex items-center justify-between cursor-pointer">
              <span className="flex items-center gap-2 font-body text-[14px] text-light-on-surface">
                <input
                  type="checkbox"
                  checked={selectedStars.includes(item.star)}
                  onChange={() => toggleStar(item.star)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-travel-blue"
                />
                <span>{item.label}</span>
              </span>
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                {item.count}
              </span>
            </label>
          ))}
        </div>

        {/* User Rating */}
        <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            User Rating
          </span>
          {[
            { value: 4.5, label: '4.5+ Excellent' },
            { value: 4.0, label: '4.0+ Very Good' },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 cursor-pointer font-body text-[14px] text-light-on-surface"
            >
              <input
                type="radio"
                name="ratingFilter"
                checked={minRating === opt.value}
                onChange={() => setMinRating(opt.value)}
                className="text-light-primary focus:ring-travel-blue"
              />
              <span className="tabular-nums">{opt.label}</span>
            </label>
          ))}
        </div>

        {/* Property Type */}
        <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Property Type
          </span>
          {PROPERTY_TYPES.map((type) => (
            <label
              key={type}
              className="flex items-center gap-2 font-body text-[14px] text-light-on-surface cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleType(type)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-travel-blue"
              />
              <span>{type}</span>
            </label>
          ))}
        </div>

        {/* Popular Amenities */}
        <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
          <span className="font-label text-[14px] font-semibold text-light-on-surface">
            Popular Amenities
          </span>
          {AMENITY_OPTIONS.map((amenity) => (
            <label
              key={amenity}
              className="flex items-center gap-2 font-body text-[14px] text-light-on-surface cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-travel-blue"
              />
              <span>{amenity}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Sticky Search Summary & Sort Bar */}
      <div className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span className="font-title text-[16px] font-semibold text-light-on-surface">
                  {activeCityLabel}
                </span>
              </div>
              <span className="text-light-outline-variant" aria-hidden="true">|</span>
              <span className="font-body text-[14px] text-light-on-surface-variant tabular-nums">
                {summaryDates}
              </span>
              <span className="text-light-outline-variant hidden sm:inline" aria-hidden="true">|</span>
              <span className="font-body text-[14px] text-light-on-surface-variant tabular-nums">
                {searchState.adults} {searchState.adults === 1 ? 'Adult' : 'Adults'} · {searchState.rooms} {searchState.rooms === 1 ? 'Room' : 'Rooms'}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleEditForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-[12px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{editOpen ? 'Close Edit' : 'Edit Search'}</span>
            </button>
          </div>

          {editOpen && (
            <form
              onSubmit={handleApplyEditSearch}
              className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
            >
              <label className="flex flex-col gap-1 lg:col-span-2">
                <span className="text-[11px] font-semibold text-light-on-surface-variant">
                  Destination
                </span>
                <select
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface"
                >
                  {SEARCH_CITY_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.label}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-light-on-surface-variant">
                  Check-in
                </span>
                <input
                  type="date"
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold text-light-on-surface-variant">
                  Check-out
                </span>
                <input
                  type="date"
                  value={editCheckOut}
                  min={editCheckIn}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] tabular-nums"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-light-on-surface-variant">
                    Adults
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={editAdults}
                    onChange={(e) => setEditAdults(Math.max(1, Number(e.target.value)))}
                    className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-light-on-surface-variant">
                    Rooms
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={editRooms}
                    onChange={(e) => setEditRooms(Math.max(1, Number(e.target.value)))}
                    className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] tabular-nums"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue text-[13px] font-semibold cursor-pointer"
              >
                Update Search
              </button>
            </form>
          )}

          {/* Sort Tabs & Map View Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <div role="tablist" aria-label="Sort results" className="flex flex-wrap items-center gap-1 sm:gap-3">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
                Sort by:
              </span>
              {(
                [
                  { id: 'popular', label: 'Popularity' },
                  { id: 'price-asc', label: 'Price: Low to High' },
                  { id: 'price-desc', label: 'Price: High to Low' },
                  { id: 'rating', label: 'User Rating' },
                ] as const
              ).map((tab) => {
                const active = sortMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSortMode(tab.id)}
                    className={`px-3 py-1.5 rounded font-label text-[12px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-[12px] font-semibold text-light-on-surface cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Filters</span>
              </button>
              <button
                type="button"
                aria-pressed={mapOpen}
                onClick={() => setMapOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border font-label text-[12px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  mapOpen
                    ? 'border-travel-blue bg-light-primary-container text-light-on-primary-container'
                    : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-travel-blue text-light-on-surface'
                }`}
              >
                <MapIcon className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span>Map View</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Mobile Filter Drawer */}
          {mobileFilterOpen && (
            <div className="lg:hidden bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm">
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-light-on-surface-variant"
                >
                  <X className="w-4 h-4" /> Close Filters
                </button>
              </div>
              {filterSidebarContent}
            </div>
          )}

          {/* Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm">
            {filterSidebarContent}
          </aside>

          {/* Hotel Results List */}
          <section className="lg:col-span-9 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-headline text-[22px] leading-7 font-bold text-light-on-surface tabular-nums">
                Showing {filteredAndSorted.length}{' '}
                {filteredAndSorted.length === 1 ? 'property' : 'properties'} in {activeCityKey}
              </h1>
              <span className="font-body text-[12px] text-light-on-surface-variant">
                Prices shown per night before taxes
              </span>
            </div>

            {/* Interactive Map View Panel */}
            {mapOpen && (
              <div className="bg-light-surface-container-lowest border border-travel-blue rounded-md p-4 shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-light-primary" aria-hidden="true" />
                    <div>
                      <p className="font-label text-[14px] font-semibold text-light-on-surface">
                        Interactive Area Map · {activeCityKey}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant">
                        Select any price pin below to highlight the property card.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMapOpen(false);
                      setHighlightedSlug(null);
                    }}
                    className="font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Hide Map
                  </button>
                </div>

                <div className="relative h-56 rounded bg-gradient-to-br from-sky-100 via-light-primary-container to-emerald-50 border border-light-outline-variant overflow-hidden">
                  {/* Subtle grid street lines */}
                  <div className="absolute inset-0 opacity-30 bg-[linear-gradient(to_right,#94a3b8_1px,transparent_1px),linear-gradient(to_bottom,#94a3b8_1px,transparent_1px)] bg-[size:40px_40px]" />
                  {filteredAndSorted.map((hotel) => {
                    const isSelected = highlightedSlug === hotel.slug;
                    return (
                      <button
                        key={hotel.slug}
                        type="button"
                        onClick={() => setHighlightedSlug(hotel.slug)}
                        style={{
                          left: `${hotel.coordinates.x}%`,
                          top: `${hotel.coordinates.y}%`,
                        }}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded font-label text-[12px] font-bold shadow-md tabular-nums transition-transform cursor-pointer ${
                          isSelected
                            ? 'bg-deep-navy text-white scale-110 z-20'
                            : 'bg-light-primary text-light-on-primary hover:bg-travel-blue z-10'
                        }`}
                      >
                        {formatMoney(hotel.pricePerNight, currency)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Empty Filter State */}
            {filteredAndSorted.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
                <p className="font-headline text-[18px] font-bold text-light-on-surface">
                  No properties match your selected filters
                </p>
                <p className="font-body text-[14px] text-light-on-surface-variant max-w-md">
                  Try widening your nightly price cap or resetting amenity and star category filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredAndSorted.map((hotel) => {
                  const isHighlighted = highlightedSlug === hotel.slug;
                  return (
                    <article
                      key={hotel.slug}
                      className={`bg-light-surface-container-lowest rounded-md shadow-sm hover:border-travel-blue transition-colors duration-150 overflow-hidden grid grid-cols-1 md:grid-cols-12 border ${
                        isHighlighted
                          ? 'border-2 border-travel-blue'
                          : 'border-light-outline-variant'
                      }`}
                    >
                      <div className="md:col-span-4 relative h-52 md:h-auto bg-light-surface-container">
                        <Image
                          src={hotel.heroImage}
                          alt={hotel.name}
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
                            {hotel.badge}
                          </span>
                        )}
                      </div>

                      <div className="md:col-span-5 p-4 flex flex-col justify-between gap-2.5">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 flex-wrap text-[12px]">
                            <span className="inline-flex items-center gap-1 text-warning font-label font-semibold tabular-nums">
                              <Star className="w-3.5 h-3.5 fill-warning" aria-hidden="true" />
                              <span>
                                {hotel.starCategory}-Star {hotel.propertyType}
                              </span>
                            </span>
                            <span className="text-light-outline-variant" aria-hidden="true">·</span>
                            <span className="font-label font-semibold text-on-success-container tabular-nums">
                              {hotel.rating.toFixed(1)}/5 {hotel.ratingLabel}
                            </span>
                            <span className="font-body text-light-on-surface-variant tabular-nums">
                              ({hotel.reviewCount.toLocaleString('en-US')} reviews)
                            </span>
                          </div>

                          <h2 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
                            {hotel.name}
                          </h2>

                          <p className="font-body text-[12px] text-light-on-surface-variant flex items-center gap-1">
                            <Navigation className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
                            <span>{hotel.distanceText}</span>
                          </p>
                        </div>

                        <p className="font-body text-[12px] text-light-on-surface-variant">
                          {hotel.amenities.slice(0, 3).join(' · ')}
                        </p>

                        <div className="flex items-center gap-1.5 text-on-success-container font-label text-[12px] font-semibold">
                          <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{hotel.cancellationPolicy}</span>
                        </div>
                      </div>

                      <div className="md:col-span-3 p-4 bg-light-surface-container-low border-t md:border-t-0 md:border-l border-light-outline-variant flex flex-row md:flex-col justify-between items-center md:items-end gap-2">
                        <div className="text-left md:text-right">
                          <span className="font-body text-[12px] text-light-on-surface-variant line-through tabular-nums">
                            {formatMoney(hotel.originalPrice, currency)}
                          </span>
                          <div className="font-headline text-[22px] leading-7 font-bold text-light-on-surface tabular-nums">
                            {formatMoney(hotel.pricePerNight, currency)}
                          </div>
                          <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                            + {formatMoney(hotel.taxesPerNight, currency)} taxes &amp; fees
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant">
                            per night
                          </p>
                        </div>
                        <Link
                          href={`/hotels/${hotel.slug}`}
                          className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold transition-colors duration-150 text-center whitespace-nowrap"
                        >
                          View Rooms
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
