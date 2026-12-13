'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Download, Printer, X } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { useVoyageStay } from '@/components/VoyageStayProvider';
import {
  type TripRecord,
  type TripStatus,
  formatShortDate,
  formatMoney,
} from '@/lib/voyage-data';

export function TripsClient() {
  const searchParams = useSearchParams();
  const {
    currency,
    trips,
    lastConfirmedBookingId,
    modifyTripDates,
    cancelTrip,
  } = useVoyageStay();

  const confirmedParam = searchParams.get('confirmed');
  const [activeTab, setActiveTab] = useState<TripStatus>('upcoming');

  const [voucherTrip, setVoucherTrip] = useState<TripRecord | null>(null);
  const [invoiceTrip, setInvoiceTrip] = useState<TripRecord | null>(null);
  const [modifyTrip, setModifyTrip] = useState<TripRecord | null>(null);
  const [modifyIn, setModifyIn] = useState('');
  const [modifyOut, setModifyOut] = useState('');
  const [cancelTarget, setCancelTarget] = useState<TripRecord | null>(null);

  const upcomingTrips = trips.filter((t) => t.status === 'upcoming');
  const completedTrips = trips.filter((t) => t.status === 'completed');
  const cancelledTrips = trips.filter((t) => t.status === 'cancelled');

  const bannerTrip =
    trips.find((t) => t.bookingId === (confirmedParam || lastConfirmedBookingId)) ??
    upcomingTrips[0] ??
    trips[0];

  const handleDownloadVoucher = (trip: TripRecord) => {
    const content = [
      '====================================================',
      'VOYAGESTAY CONFIRMED HOTEL RESERVATION VOUCHER',
      '====================================================',
      `Booking ID:   ${trip.bookingId}`,
      `Status:       ${trip.status.toUpperCase()}`,
      `Guest:        ${trip.guestTitle} ${trip.guestName}`,
      `Email:        ${trip.guestEmail}`,
      `Phone:        ${trip.guestPhone}`,
      '----------------------------------------------------',
      `Property:     ${trip.hotelName}`,
      `Location:     ${trip.locationLabel}`,
      `Room Plan:    ${trip.roomSummary}`,
      `Check-in:     ${formatShortDate(trip.checkInISO, true, true)} (From 2:00 PM)`,
      `Check-out:    ${formatShortDate(trip.checkOutISO, true, true)} (Until 12:00 PM)`,
      `Stay:         ${trip.nights} Nights · ${trip.adults} Adults · ${trip.roomsCount} Room(s)`,
      '----------------------------------------------------',
      `Total Paid:   ${formatMoney(trip.totalPaidUSD, currency)}`,
      `Cancellation: Free cancellation until ${trip.freeCancellationDeadline}`,
      '====================================================',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VoyageStay-Voucher-${trip.bookingId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const openModifyModal = (trip: TripRecord) => {
    setModifyTrip(trip);
    setModifyIn(trip.checkInISO);
    setModifyOut(trip.checkOutISO);
  };

  const handleSaveModify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modifyTrip || !modifyIn || !modifyOut) return;
    if (new Date(`${modifyOut}T00:00:00`) <= new Date(`${modifyIn}T00:00:00`)) return;
    modifyTripDates(modifyTrip.bookingId, modifyIn, modifyOut);
    setModifyTrip(null);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelTrip(cancelTarget.bookingId);
    setCancelTarget(null);
    setActiveTab('cancelled');
  };

  const visibleTrips =
    activeTab === 'upcoming'
      ? upcomingTrips
      : activeTab === 'completed'
        ? completedTrips
        : cancelledTrips;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-8">
        {/* Booking Confirmation Banner */}
        {bannerTrip && bannerTrip.status !== 'cancelled' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm overflow-hidden">
            <div className="bg-success-container px-6 py-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="w-11 h-11 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="font-headline text-[22px] leading-7 font-bold text-on-success-container">
                    Booking Confirmed!
                  </h1>
                  <p className="font-body text-[14px] text-on-success-container">
                    Confirmation sent to {bannerTrip.guestEmail} · Booking ID:{' '}
                    <span className="font-mono text-[13px] font-bold">{bannerTrip.bookingId}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDownloadVoucher(bannerTrip)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold shadow-sm cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Voucher</span>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  HOTEL &amp; ROOM
                </span>
                <p className="font-title text-[16px] font-semibold text-light-on-surface mt-1">
                  {bannerTrip.hotelName}
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  {bannerTrip.roomSummary}
                </p>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  CHECK-IN INSTRUCTIONS
                </span>
                <p className="font-body text-[14px] text-light-on-surface mt-1 tabular-nums">
                  Check-in from 2:00 PM on {formatShortDate(bannerTrip.checkInISO, true, true)}.
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Present Booking ID {bannerTrip.bookingId} and a valid government photo ID at reception.
                </p>
              </div>
              <div>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  PAYMENT SUMMARY
                </span>
                <p className="font-headline text-[18px] font-bold text-light-on-surface mt-1 tabular-nums">
                  {formatMoney(bannerTrip.totalPaidUSD, currency)} Paid
                </p>
                <p className="font-body text-[12px] text-on-success-container">
                  Free cancellation until {bannerTrip.freeCancellationDeadline}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* My Trips Tab Switcher & Bookings */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-[22px] leading-7 font-bold text-light-on-surface">
                My Trips
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                Manage your upcoming reservations, past stays, and cancellations.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Trip status"
              className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant w-fit"
            >
              {(
                [
                  { id: 'upcoming', label: `Upcoming (${upcomingTrips.length})` },
                  { id: 'completed', label: `Completed (${completedTrips.length})` },
                  { id: 'cancelled', label: `Cancelled (${cancelledTrips.length})` },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded font-label text-[14px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                      selected
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {visibleTrips.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-[18px] font-bold text-light-on-surface">
                No {activeTab} reservations
              </p>
              <p className="font-body text-[14px] text-light-on-surface-variant">
                Explore curated hotels and resorts to plan your next trip.
              </p>
              <Link
                href="/"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[14px] font-semibold"
              >
                Search Hotels
              </Link>
            </div>
          ) : (
            <div role="tabpanel" className="flex flex-col gap-4">
              {visibleTrips.map((trip) => (
                <article
                  key={trip.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-24 rounded overflow-hidden shrink-0 bg-light-surface-container">
                      <Image
                        src={trip.hotelImage}
                        alt={trip.hotelName}
                        fill
                        sizes="96px"
                        className={`object-cover ${trip.status === 'cancelled' ? 'opacity-80' : ''}`}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap text-[12px]">
                        <span
                          className={`font-label font-semibold ${
                            trip.status === 'upcoming'
                              ? 'text-on-success-container'
                              : trip.status === 'completed'
                                ? 'text-light-on-surface-variant'
                                : 'text-light-on-error-container'
                          }`}
                        >
                          {trip.status === 'upcoming'
                            ? 'CONFIRMED'
                            : trip.status === 'completed'
                              ? 'COMPLETED'
                              : 'CANCELLED · FULL REFUND'}
                        </span>
                        <span className="text-light-outline-variant" aria-hidden="true">·</span>
                        <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant">
                          {trip.bookingId}
                        </span>
                      </div>

                      <h3 className="font-headline text-[18px] leading-6 font-bold text-light-on-surface text-balance">
                        {trip.hotelName}
                      </h3>

                      <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                        {trip.locationLabel} · {formatShortDate(trip.checkInISO)} –{' '}
                        {formatShortDate(trip.checkOutISO, false, true)} ({trip.nights}{' '}
                        {trip.nights === 1 ? 'Night' : 'Nights'}) ·{' '}
                        {trip.status === 'cancelled'
                          ? `Refunded ${formatMoney(trip.refundAmountUSD ?? trip.totalPaidUSD, currency)}`
                          : trip.status === 'completed'
                            ? formatMoney(trip.totalPaidUSD, currency)
                            : `${trip.adults} ${trip.adults === 1 ? 'Adult' : 'Adults'}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                    {trip.status === 'upcoming' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setVoucherTrip(trip)}
                          className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          View Voucher
                        </button>
                        <button
                          type="button"
                          onClick={() => openModifyModal(trip)}
                          className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container font-label text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Modify Dates
                        </button>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(trip)}
                          className="px-4 py-2 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container font-label text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Cancel Booking
                        </button>
                      </>
                    )}

                    {trip.status === 'completed' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setInvoiceTrip(trip)}
                          className="px-4 py-2 rounded border border-light-outline-variant text-light-primary hover:bg-light-primary-container font-label text-[12px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          View Invoice
                        </button>
                        <Link
                          href={`/hotels/${trip.hotelSlug}`}
                          className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue font-label text-[12px] font-semibold whitespace-nowrap"
                        >
                          Book Again
                        </Link>
                      </>
                    )}

                    {trip.status === 'cancelled' && (
                      <Link
                        href={`/results?city=${encodeURIComponent(trip.locationLabel)}`}
                        className="px-4 py-2 rounded border border-light-primary text-light-primary hover:bg-light-primary-container font-label text-[12px] font-semibold whitespace-nowrap"
                      >
                        Search {trip.locationLabel.split(',')[0]} Again
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />

      {/* Voucher Modal */}
      {voucherTrip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voucher-modal-title"
          className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl max-w-lg w-full p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-3">
              <div>
                <p className="font-mono text-[12px] font-semibold text-light-primary">
                  RESERVATION VOUCHER · {voucherTrip.bookingId}
                </p>
                <h2 id="voucher-modal-title" className="font-headline text-[20px] font-bold text-light-on-surface mt-0.5">
                  {voucherTrip.hotelName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setVoucherTrip(null)}
                aria-label="Close voucher"
                className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant">PRIMARY GUEST</span>
                <p className="font-semibold text-light-on-surface">
                  {voucherTrip.guestTitle} {voucherTrip.guestName}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant">ROOM PLAN</span>
                <p className="font-semibold text-light-on-surface">{voucherTrip.roomSummary}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant">CHECK-IN</span>
                <p className="font-semibold text-light-on-surface tabular-nums">
                  {formatShortDate(voucherTrip.checkInISO, true, true)} · 2:00 PM
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant">CHECK-OUT</span>
                <p className="font-semibold text-light-on-surface tabular-nums">
                  {formatShortDate(voucherTrip.checkOutISO, true, true)} · 12:00 PM
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant">AMOUNT PAID</span>
                <p className="font-bold text-light-on-surface tabular-nums">
                  {formatMoney(voucherTrip.totalPaidUSD, currency)}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant">CANCELLATION</span>
                <p className="text-on-success-container font-medium">
                  Free until {voucherTrip.freeCancellationDeadline}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
              <button
                type="button"
                onClick={() => handleDownloadVoucher(voucherTrip)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue text-[13px] font-semibold cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceTrip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
          className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-3">
              <div>
                <p className="font-mono text-[12px] font-semibold text-light-on-surface-variant">
                  TAX INVOICE · {invoiceTrip.bookingId}
                </p>
                <h2 id="invoice-modal-title" className="font-headline text-[18px] font-bold text-light-on-surface">
                  {invoiceTrip.hotelName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceTrip(null)}
                aria-label="Close invoice"
                className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Room Charges ({invoiceTrip.nights} Nights)</span>
                <span className="font-semibold tabular-nums">
                  {formatMoney(invoiceTrip.totalPaidUSD - invoiceTrip.taxesUSD, currency)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Hospitality Taxes &amp; Fees</span>
                <span className="font-semibold tabular-nums">
                  {formatMoney(invoiceTrip.taxesUSD, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-light-outline-variant font-bold text-[15px]">
                <span>Total Paid</span>
                <span className="tabular-nums">{formatMoney(invoiceTrip.totalPaidUSD, currency)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInvoiceTrip(null)}
              className="self-end px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Modify Dates Modal */}
      {modifyTrip && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modify-modal-title"
          className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveModify}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl max-w-md w-full p-6 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="modify-modal-title" className="font-headline text-[18px] font-bold text-light-on-surface">
                  Modify Stay Dates
                </h2>
                <p className="text-[12px] text-light-on-surface-variant mt-0.5">
                  {modifyTrip.hotelName} · {modifyTrip.bookingId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModifyTrip(null)}
                aria-label="Close modify dialog"
                className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">New Check-in</span>
                <input
                  type="date"
                  required
                  value={modifyIn}
                  onChange={(e) => setModifyIn(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant text-[13px] tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">New Check-out</span>
                <input
                  type="date"
                  required
                  min={modifyIn}
                  value={modifyOut}
                  onChange={(e) => setModifyOut(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant text-[13px] tabular-nums"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModifyTrip(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue text-[13px] font-semibold cursor-pointer"
              >
                Save New Dates
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Cancel Booking Confirmation Modal */}
      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
            <h2 id="cancel-modal-title" className="font-headline text-[18px] font-bold text-light-on-surface">
              Cancel Reservation {cancelTarget.bookingId}?
            </h2>
            <p className="text-[14px] text-light-on-surface-variant">
              Your stay at <span className="font-semibold text-light-on-surface">{cancelTarget.hotelName}</span> qualifies for free cancellation. A full refund of{' '}
              <span className="font-semibold text-on-success-container tabular-nums">
                {formatMoney(cancelTarget.totalPaidUSD, currency)}
              </span>{' '}
              will be returned to your original payment method.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-semibold cursor-pointer"
              >
                Keep Reservation
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-semibold cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
