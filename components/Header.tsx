'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  Globe,
  Building2,
  Luggage,
  ArrowLeft,
  Lock,
  Check,
  X,
} from 'lucide-react';
import { CURRENCIES, type CurrencyCode } from '@/lib/voyage-data';
import { useVoyageStay } from '@/components/VoyageStayProvider';

export function Header({ sticky = false }: { sticky?: boolean }) {
  const pathname = usePathname();
  const { currency, setCurrency } = useVoyageStay();
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [partnerSubmitted, setPartnerSubmitted] = useState(false);
  const [propertyName, setPropertyName] = useState('');
  const [propertyCity, setPropertyCity] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isTripsPage = pathname?.startsWith('/trips');

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyName.trim() || !partnerEmail.trim()) return;
    setPartnerSubmitted(true);
  };

  return (
    <>
      <header
        className={`${
          sticky ? 'sticky top-0 z-40' : ''
        } bg-light-surface-container-lowest border-b border-light-outline-variant no-print`}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-[18px] leading-6 font-bold text-light-on-surface tracking-tight">
              VoyageStay
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setCurrencyOpen((prev) => !prev)}
                aria-expanded={currencyOpen}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded text-light-on-surface-variant hover:bg-light-surface-container transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-[12px] leading-4 font-semibold tabular-nums">
                  {CURRENCIES[currency].label}
                </span>
              </button>

              {currencyOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-44 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg py-1 z-50">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setCurrency(code);
                        setCurrencyOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[13px] font-medium text-light-on-surface hover:bg-light-primary-container flex items-center justify-between cursor-pointer"
                    >
                      <span>
                        {code} ({CURRENCIES[code].symbol.trim()})
                      </span>
                      {currency === code && (
                        <Check className="w-4 h-4 text-light-primary" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setPartnerSubmitted(false);
                setPartnerModalOpen(true);
              }}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded text-light-on-surface hover:text-light-primary transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Building2 className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span className="font-label text-[14px] leading-5 font-semibold">
                List Your Property
              </span>
            </button>

            <Link
              href="/trips"
              aria-current={isTripsPage ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded transition-colors duration-150 whitespace-nowrap shrink-0 ${
                isTripsPage
                  ? 'bg-light-primary-container text-light-on-primary-container border border-travel-blue'
                  : 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-primary-container'
              }`}
            >
              <Luggage className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-[14px] leading-5 font-semibold">My Trips</span>
            </Link>
          </nav>
        </div>
      </header>

      {partnerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-dialog-title"
          className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl max-w-md w-full p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="partner-dialog-title" className="font-headline text-[20px] font-bold text-light-on-surface">
                  List Your Property on VoyageStay
                </h2>
                <p className="text-[13px] text-light-on-surface-variant mt-1">
                  Join 8,500+ verified hotels, resorts, and boutique villas with zero listing fees.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {partnerSubmitted ? (
              <div className="p-4 rounded-md bg-success-container text-on-success-container flex flex-col gap-2">
                <p className="font-semibold text-[14px]">Onboarding request received</p>
                <p className="text-[13px]">
                  Our hospitality partnerships team will reach out to <span className="font-semibold">{partnerEmail}</span> within 24 hours regarding {propertyName}.
                </p>
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="mt-2 self-end px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-light-on-surface">Property Name</span>
                  <input
                    type="text"
                    required
                    value={propertyName}
                    onChange={(e) => setPropertyName(e.target.value)}
                    placeholder="e.g. Coral Sands Boutique Hotel"
                    className="px-3 py-2.5 rounded border border-light-outline-variant text-[14px] focus:border-travel-blue focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-light-on-surface">City &amp; Country</span>
                  <input
                    type="text"
                    required
                    value={propertyCity}
                    onChange={(e) => setPropertyCity(e.target.value)}
                    placeholder="e.g. Goa, India"
                    className="px-3 py-2.5 rounded border border-light-outline-variant text-[14px] focus:border-travel-blue focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-light-on-surface">Business Email</span>
                  <input
                    type="email"
                    required
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    placeholder="reservations@property.com"
                    className="px-3 py-2.5 rounded border border-light-outline-variant text-[14px] focus:border-travel-blue focus:outline-none"
                  />
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPartnerModalOpen(false)}
                    className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-travel-blue text-[13px] font-semibold cursor-pointer"
                  >
                    Submit Property
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function CheckoutHeader({ backHref }: { backHref: string }) {
  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant no-print">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1 font-label text-[14px] font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </Link>
          <span className="text-light-outline-variant" aria-hidden="true">|</span>
          <Link href="/" className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
            <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
              <Compass className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-[18px] leading-6 font-bold text-light-on-surface">
              VoyageStay
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-on-success-container font-label text-[12px] font-semibold whitespace-nowrap shrink-0">
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">256-bit Secure Checkout</span>
        </div>
      </div>
    </header>
  );
}
