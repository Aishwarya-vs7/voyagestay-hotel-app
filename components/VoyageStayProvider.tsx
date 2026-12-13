'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  type CurrencyCode,
  type TripRecord,
  INITIAL_TRIPS,
  HOTELS,
  calculateNights,
  getHotelBySlug,
  formatShortDate,
} from '@/lib/voyage-data';

export interface SearchState {
  city: string;
  checkInISO: string;
  checkOutISO: string;
  adults: number;
  childrenCount: number;
  rooms: number;
}

export interface SelectedBookingDraft {
  hotelSlug: string;
  roomId: string;
  planId: string;
  promoCode: string;
}

interface VoyageStayContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  searchState: SearchState;
  setSearchState: React.Dispatch<React.SetStateAction<SearchState>>;
  bookingDraft: SelectedBookingDraft;
  setBookingDraft: React.Dispatch<React.SetStateAction<SelectedBookingDraft>>;
  trips: TripRecord[];
  lastConfirmedBookingId: string;
  createBooking: (input: {
    guestTitle: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    specialRequests: string[];
    promoCode: string;
    discountUSD: number;
    taxesUSD: number;
    totalPaidUSD: number;
  }) => TripRecord;
  modifyTripDates: (bookingId: string, checkInISO: string, checkOutISO: string) => void;
  cancelTrip: (bookingId: string) => void;
  hydrated: boolean;
}

const DEFAULT_SEARCH: SearchState = {
  city: 'Goa, India',
  checkInISO: '2026-08-14',
  checkOutISO: '2026-08-17',
  adults: 2,
  childrenCount: 0,
  rooms: 1,
};

const DEFAULT_DRAFT: SelectedBookingDraft = {
  hotelSlug: 'azure-bay-resort-spa',
  roomId: 'ocean-view-suite',
  planId: 'ocean-suite-lounge',
  promoCode: 'STAY20',
};

const STORAGE_KEY = 'voyagestay_state_v1';

const VoyageStayContext = createContext<VoyageStayContextValue | null>(null);

export function VoyageStayProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [searchState, setSearchState] = useState<SearchState>(DEFAULT_SEARCH);
  const [bookingDraft, setBookingDraft] = useState<SelectedBookingDraft>(DEFAULT_DRAFT);
  const [trips, setTrips] = useState<TripRecord[]>(INITIAL_TRIPS);
  const [lastConfirmedBookingId, setLastConfirmedBookingId] = useState<string>('VS-849201');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.currency) setCurrency(parsed.currency);
          if (parsed.searchState) setSearchState(parsed.searchState);
          if (parsed.bookingDraft) setBookingDraft(parsed.bookingDraft);
          if (Array.isArray(parsed.trips) && parsed.trips.length > 0) {
            const restoredTrips: TripRecord[] = parsed.trips.map((t: TripRecord) => {
              const matchedHotel = HOTELS.find((h) => h.slug === t.hotelSlug) ?? HOTELS[0];
              return {
                ...t,
                hotelImage: matchedHotel.heroImage,
              };
            });
            setTrips(restoredTrips);
          }
          if (parsed.lastConfirmedBookingId) {
            setLastConfirmedBookingId(parsed.lastConfirmedBookingId);
          }
        }
      } catch {
        // Ignore storage read errors
      } finally {
        if (active) setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const serializableTrips = trips.map(({ hotelImage: _img, ...rest }) => rest);
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currency,
          searchState,
          bookingDraft,
          trips: serializableTrips,
          lastConfirmedBookingId,
        }),
      );
    } catch {
      // Ignore storage write errors
    }
  }, [currency, searchState, bookingDraft, trips, lastConfirmedBookingId, hydrated]);

  const createBooking = useCallback(
    (input: {
      guestTitle: string;
      guestName: string;
      guestEmail: string;
      guestPhone: string;
      specialRequests: string[];
      promoCode: string;
      discountUSD: number;
      taxesUSD: number;
      totalPaidUSD: number;
    }) => {
      const hotel = getHotelBySlug(bookingDraft.hotelSlug);
      const room = hotel.rooms.find((r) => r.id === bookingDraft.roomId) ?? hotel.rooms[0];
      const plan = room.plans.find((p) => p.id === bookingDraft.planId) ?? room.plans[0];
      const nights = calculateNights(searchState.checkInISO, searchState.checkOutISO);
      const randomNum = Math.floor(100000 + Math.random() * 899999);
      const bookingId = `VS-${randomNum}`;

      const checkInDate = new Date(`${searchState.checkInISO}T00:00:00`);
      checkInDate.setDate(checkInDate.getDate() - 1);
      const cancelDeadline = formatShortDate(checkInDate.toISOString().slice(0, 10), false, true);

      const newTrip: TripRecord = {
        id: `trip-${Date.now()}`,
        bookingId,
        hotelSlug: hotel.slug,
        hotelName: hotel.name,
        hotelImage: hotel.heroImage,
        locationLabel: `${hotel.area}, ${hotel.cityKey}`,
        roomSummary: `${room.name} · ${plan.name}`,
        checkInISO: searchState.checkInISO,
        checkOutISO: searchState.checkOutISO,
        nights,
        adults: searchState.adults,
        childrenCount: searchState.childrenCount,
        roomsCount: searchState.rooms,
        guestTitle: input.guestTitle,
        guestName: input.guestName,
        guestEmail: input.guestEmail,
        guestPhone: input.guestPhone,
        specialRequests: input.specialRequests,
        promoCode: input.promoCode || undefined,
        discountUSD: input.discountUSD,
        taxesUSD: input.taxesUSD,
        totalPaidUSD: input.totalPaidUSD,
        status: 'upcoming',
        freeCancellationDeadline: cancelDeadline,
      };

      setTrips((prev) => [newTrip, ...prev]);
      setLastConfirmedBookingId(bookingId);
      return newTrip;
    },
    [bookingDraft, searchState],
  );

  const modifyTripDates = useCallback((bookingId: string, checkInISO: string, checkOutISO: string) => {
    const nights = calculateNights(checkInISO, checkOutISO);
    const checkInDate = new Date(`${checkInISO}T00:00:00`);
    checkInDate.setDate(checkInDate.getDate() - 1);
    const cancelDeadline = formatShortDate(checkInDate.toISOString().slice(0, 10), false, true);

    setTrips((prev) =>
      prev.map((trip) => {
        if (trip.bookingId !== bookingId) return trip;
        const oldNights = Math.max(1, trip.nights);
        const perNightEffective = trip.totalPaidUSD / oldNights;
        const updatedTotal = Math.round(perNightEffective * nights);
        return {
          ...trip,
          checkInISO,
          checkOutISO,
          nights,
          totalPaidUSD: updatedTotal,
          freeCancellationDeadline: cancelDeadline,
        };
      }),
    );
  }, []);

  const cancelTrip = useCallback((bookingId: string) => {
    setTrips((prev) =>
      prev.map((trip) =>
        trip.bookingId === bookingId
          ? {
              ...trip,
              status: 'cancelled',
              refundAmountUSD: trip.totalPaidUSD,
            }
          : trip,
      ),
    );
  }, []);

  return (
    <VoyageStayContext.Provider
      value={{
        currency,
        setCurrency,
        searchState,
        setSearchState,
        bookingDraft,
        setBookingDraft,
        trips,
        lastConfirmedBookingId,
        createBooking,
        modifyTripDates,
        cancelTrip,
        hydrated,
      }}
    >
      {children}
    </VoyageStayContext.Provider>
  );
}

export function useVoyageStay() {
  const ctx = useContext(VoyageStayContext);
  if (!ctx) {
    throw new Error('useVoyageStay must be used within VoyageStayProvider');
  }
  return ctx;
}
