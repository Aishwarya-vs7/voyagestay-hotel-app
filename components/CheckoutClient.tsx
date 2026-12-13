'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { BadgeCheck, PiggyBank } from 'lucide-react';
import { CheckoutHeader } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useVoyageStay } from '@/components/VoyageStayProvider';
import {
  PROMO_OFFERS,
  calculateNights,
  formatShortDate,
  formatMoney,
  getHotelBySlug,
} from '@/lib/voyage-data';

const SPECIAL_REQUEST_OPTIONS = [
  'High Floor Room',
  'Late Check-in (After 8 PM)',
  'Twin Beds Instead of King',
  'Airport Pickup Request',
] as const;

export function CheckoutClient() {
  const router = useRouter();
  const {
    currency,
    searchState,
    bookingDraft,
    setBookingDraft,
    createBooking,
  } = useVoyageStay();

  const hotel = getHotelBySlug(bookingDraft.hotelSlug);
  const room = hotel.rooms.find((r) => r.id === bookingDraft.roomId) ?? hotel.rooms[0];
  const plan = room.plans.find((p) => p.id === bookingDraft.planId) ?? room.plans[0];

  const nights = calculateNights(searchState.checkInISO, searchState.checkOutISO);
  const roomsCount = Math.max(1, searchState.rooms);

  // Base rate uses original rack rate if promo applies or nightly rate if none
  const rackRatePerNight = plan.originalPricePerNight ?? plan.pricePerNight;
  const basePriceUSD = rackRatePerNight * nights * roomsCount;
  const taxesUSD = plan.taxesPerNight * nights * roomsCount;

  const [guestTitle, setGuestTitle] = useState('Mr.');
  const [guestName, setGuestName] = useState('Aarav Sharma');
  const [guestEmail, setGuestEmail] = useState('aarav.sharma@voyagemail.com');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('98201 44510');
  const [specialRequests, setSpecialRequests] = useState<string[]>(['High Floor Room']);
  const [promoInput, setPromoInput] = useState(bookingDraft.promoCode || 'STAY20');
  const [activePromo, setActivePromo] = useState(bookingDraft.promoCode || 'STAY20');
  const [promoStatusMsg, setPromoStatusMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const matchedOffer = PROMO_OFFERS.find(
    (o) => o.code.toUpperCase() === activePromo.trim().toUpperCase(),
  );

  let discountUSD = 0;
  if (matchedOffer) {
    if (matchedOffer.discountType === 'percent') {
      const raw = Math.round((basePriceUSD * matchedOffer.discountValue) / 100);
      discountUSD = matchedOffer.maxDiscountUSD
        ? Math.min(raw, matchedOffer.maxDiscountUSD)
        : raw;
    } else {
      discountUSD = Math.min(matchedOffer.discountValue, basePriceUSD);
    }
  } else if (activePromo.trim().length > 0) {
    discountUSD = Math.min(Math.round(basePriceUSD * 0.2), 180);
  }

  const priceAfterDiscountUSD = Math.max(0, basePriceUSD - discountUSD);
  const totalPayableUSD = priceAfterDiscountUSD + taxesUSD;

  const handleApplyPromo = () => {
    const cleaned = promoInput.trim().toUpperCase();
    setActivePromo(cleaned);
    setBookingDraft((prev) => ({ ...prev, promoCode: cleaned }));
    if (!cleaned) {
      setPromoStatusMsg('Promo code removed.');
      return;
    }
    const found = PROMO_OFFERS.find((o) => o.code === cleaned);
    if (found) {
      const computed =
        found.discountType === 'percent'
          ? Math.min(
              Math.round((basePriceUSD * found.discountValue) / 100),
              found.maxDiscountUSD ?? 9999,
            )
          : found.discountValue;
      setPromoStatusMsg(
        `Code ${found.code} applied — you saved ${formatMoney(computed, currency)} on this stay.`,
      );
    } else {
      const fallbackDiscount = Math.min(Math.round(basePriceUSD * 0.2), 180);
      setPromoStatusMsg(
        `Code ${cleaned} applied — you saved ${formatMoney(fallbackDiscount, currency)} on this stay.`,
      );
    }
  };

  const toggleRequest = (req: string) => {
    setSpecialRequests((prev) =>
      prev.includes(req) ? prev.filter((item) => item !== req) : [...prev, req],
    );
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestEmail.trim() || !phoneNumber.trim()) {
      setFormError('Please enter guest full name, email address, and mobile number.');
      return;
    }
    setFormError(null);

    const created = createBooking({
      guestTitle,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: `${countryCode} ${phoneNumber.trim()}`,
      specialRequests,
      promoCode: activePromo,
      discountUSD,
      taxesUSD,
      totalPaidUSD: totalPayableUSD,
    });

    router.push(`/trips?confirmed=${encodeURIComponent(created.bookingId)}`);
  };

  const checkInDateObj = new Date(`${searchState.checkInISO}T00:00:00`);
  checkInDateObj.setDate(checkInDateObj.getDate() - 1);
  const cancelDeadlineLabel = formatShortDate(
    checkInDateObj.toISOString().slice(0, 10),
    true,
    true,
  );

  return (
    <div className="min-h-screen flex flex-col">
      <CheckoutHeader backHref={`/hotels/${hotel.slug}`} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6">
        <h1 className="font-headline text-[28px] leading-9 font-bold text-light-on-surface mb-6 text-balance">
          Review Your Booking &amp; Guest Details
        </h1>

        <form
          onSubmit={handleProceedToPayment}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Stay Summary, Guest Form & Promo Code */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Check-in / Check-out Summary Card */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
                <div className="flex items-center gap-4">
                  <div className="relative w-20 h-20 rounded overflow-hidden shrink-0 bg-light-surface-container">
                    <Image
                      src={hotel.heroImage}
                      alt={hotel.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="font-label font-semibold text-on-success-container tabular-nums">
                        {hotel.rating.toFixed(1)}/5 {hotel.ratingLabel}
                      </span>
                      <span className="text-light-outline-variant" aria-hidden="true">·</span>
                      <span className="font-body text-light-on-surface-variant">
                        {hotel.starCategory}-Star {hotel.propertyType}
                      </span>
                    </div>
                    <h2 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface text-balance">
                      {hotel.name}
                    </h2>
                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      {room.name} · {plan.name}
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit items-center gap-1 px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-[11px] font-semibold whitespace-nowrap">
                  <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{plan.freeCancellationText}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-2.5 rounded bg-light-surface-container-low">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    CHECK-IN
                  </span>
                  <p className="font-title text-[16px] font-semibold text-light-on-surface tabular-nums">
                    {formatShortDate(searchState.checkInISO, true, true)}
                  </p>
                  <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                    From 2:00 PM
                  </span>
                </div>
                <div className="p-2.5 rounded bg-light-surface-container-low">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    CHECK-OUT
                  </span>
                  <p className="font-title text-[16px] font-semibold text-light-on-surface tabular-nums">
                    {formatShortDate(searchState.checkOutISO, true, true)}
                  </p>
                  <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                    Until 12:00 PM
                  </span>
                </div>
                <div className="p-2.5 rounded bg-light-surface-container-low">
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    STAY &amp; GUESTS
                  </span>
                  <p className="font-title text-[16px] font-semibold text-light-on-surface tabular-nums">
                    {nights} {nights === 1 ? 'Night' : 'Nights'} · {roomsCount}{' '}
                    {roomsCount === 1 ? 'Room' : 'Rooms'}
                  </p>
                  <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                    {searchState.adults} {searchState.adults === 1 ? 'Adult' : 'Adults'}
                    {searchState.childrenCount > 0
                      ? `, ${searchState.childrenCount} ${searchState.childrenCount === 1 ? 'Child' : 'Children'}`
                      : ''}
                  </span>
                </div>
              </div>
            </section>

            {/* Guest Information Form */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4">
              <div>
                <h2 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
                  Guest Information
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Booking details and voucher will be sent to the primary guest below.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded bg-light-error-container text-light-on-error-container text-[13px] font-medium"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <label className="sm:col-span-3 flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Title
                  </span>
                  <select
                    value={guestTitle}
                    onChange={(e) => setGuestTitle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                  >
                    <option>Mr.</option>
                    <option>Ms.</option>
                    <option>Mrs.</option>
                    <option>Dr.</option>
                  </select>
                </label>

                <label className="sm:col-span-9 flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Enter full name as on ID"
                    className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                  />
                </label>

                <label className="sm:col-span-6 flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                  />
                </label>

                <div className="sm:col-span-6 flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Mobile Number
                  </span>
                  <div className="flex gap-1.5">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-24 px-2 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface tabular-nums focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                    >
                      <option>+91</option>
                      <option>+1</option>
                      <option>+44</option>
                      <option>+971</option>
                    </select>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Mobile number"
                      className="flex-1 px-3 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface tabular-nums focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                    />
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-2">
                <span className="font-label text-[14px] font-semibold text-light-on-surface">
                  Special Requests (Subject to availability)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SPECIAL_REQUEST_OPTIONS.map((opt) => (
                    <label
                      key={opt}
                      className="flex items-center gap-2 font-body text-[14px] text-light-on-surface cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={specialRequests.includes(opt)}
                        onChange={() => toggleRequest(opt)}
                        className="rounded border-light-outline-variant text-light-primary focus:ring-travel-blue"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>

            {/* Promo Code Box */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                  Have a Promo Code?
                </h2>
                <p className="font-body text-[12px] text-on-success-container tabular-nums">
                  {promoStatusMsg ||
                    (discountUSD > 0
                      ? `Code ${activePromo} applied — you saved ${formatMoney(discountUSD, currency)} on this stay.`
                      : 'Try STAY20, HDFC15, or WELCOME25 for instant savings.')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter promo code"
                  aria-label="Promo code"
                  className="w-40 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-[13px] font-semibold text-light-on-surface uppercase focus:border-travel-blue focus:outline-none focus:ring-1 focus:ring-travel-blue"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-[14px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Apply
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Price Breakup Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 shadow-lg flex flex-col gap-4">
            <div className="pb-2 border-b border-light-outline-variant">
              <h2 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
                Price Breakup
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                {roomsCount} {roomsCount === 1 ? 'Room' : 'Rooms'} × {nights}{' '}
                {nights === 1 ? 'Night' : 'Nights'} · All fees itemized
              </p>
            </div>

            <div className="flex flex-col gap-2 font-body text-[14px]">
              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">
                  Base Price ({roomsCount} {roomsCount === 1 ? 'Room' : 'Rooms'} × {nights}{' '}
                  {nights === 1 ? 'Night' : 'Nights'})
                </span>
                <span className="text-light-on-surface font-label font-semibold tabular-nums">
                  {formatMoney(basePriceUSD, currency)}
                </span>
              </div>

              {discountUSD > 0 && (
                <div className="flex items-center justify-between text-on-success-container">
                  <span>Instant Discount ({activePromo})</span>
                  <span className="font-label font-semibold tabular-nums">
                    -{formatMoney(discountUSD, currency)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">Price After Discount</span>
                <span className="text-light-on-surface font-label font-semibold tabular-nums">
                  {formatMoney(priceAfterDiscountUSD, currency)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-light-on-surface-variant">
                  Hotel Taxes &amp; Service Fees
                </span>
                <span className="text-light-on-surface font-label font-semibold tabular-nums">
                  {formatMoney(taxesUSD, currency)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between">
              <div>
                <span className="font-headline text-[18px] font-bold text-light-on-surface">
                  Total Payable
                </span>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Includes all taxes
                </p>
              </div>
              <span className="font-headline text-[28px] leading-9 font-bold text-light-on-surface tabular-nums">
                {formatMoney(totalPayableUSD, currency)}
              </span>
            </div>

            {discountUSD > 0 && (
              <div className="px-3 py-2 rounded bg-light-tertiary-container text-light-on-tertiary-container font-label text-[12px] font-semibold flex items-center gap-1.5">
                <PiggyBank className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  You save {formatMoney(discountUSD, currency)} with {activePromo} on this booking
                </span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold text-center shadow-sm transition-colors duration-150 cursor-pointer"
            >
              Proceed to Payment
            </button>

            <p className="font-body text-[12px] text-light-on-surface-variant text-center">
              Free cancellation until {cancelDeadlineLabel} (11:59 PM).
            </p>
          </aside>
        </form>
      </main>

      <Footer />
    </div>
  );
}
