'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';

type PolicyTopic = 'support' | 'cancellation' | 'privacy' | null;

const POLICY_COPY: Record<Exclude<PolicyTopic, null>, { title: string; body: string }> = {
  support: {
    title: '24/7 Guest Support',
    body: 'Dedicated travel specialists are available around the clock for booking changes, late check-in coordination, and airport transfer inquiries at support@voyagestay.example or +1 (800) 555-0194.',
  },
  cancellation: {
    title: 'Transparent Cancellation Policy',
    body: 'Most VoyageStay properties offer free cancellation up to 24 hours prior to the check-in date. Eligible refunds are processed automatically back to your original payment method within 3–5 business days.',
  },
  privacy: {
    title: 'Guest Privacy & Data Security',
    body: 'Your guest contact details and booking confirmations are encrypted in transit and shared strictly with your confirmed property for check-in verification.',
  },
};

export function Footer() {
  const [topic, setTopic] = useState<PolicyTopic>(null);

  return (
    <>
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant py-6 no-print">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body text-[12px] leading-4 text-light-on-surface-variant">
            VoyageStay · Verified Hotel &amp; Resort Bookings with Transparent Pricing
          </p>
          <div className="flex items-center gap-6 font-body text-[12px] leading-4 text-light-on-surface-variant">
            <button
              type="button"
              onClick={() => setTopic('support')}
              className="hover:text-light-primary cursor-pointer whitespace-nowrap"
            >
              24/7 Support
            </button>
            <button
              type="button"
              onClick={() => setTopic('cancellation')}
              className="hover:text-light-primary cursor-pointer whitespace-nowrap"
            >
              Cancellation Policy
            </button>
            <button
              type="button"
              onClick={() => setTopic('privacy')}
              className="hover:text-light-primary cursor-pointer whitespace-nowrap"
            >
              Privacy
            </button>
          </div>
        </div>
      </footer>

      {topic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-policy-title"
          className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-xl max-w-md w-full p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 id="footer-policy-title" className="font-headline text-[18px] font-bold text-light-on-surface">
                {POLICY_COPY[topic].title}
              </h2>
              <button
                type="button"
                onClick={() => setTopic(null)}
                aria-label="Close policy modal"
                className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[14px] leading-6 text-light-on-surface-variant">
              {POLICY_COPY[topic].body}
            </p>
            <button
              type="button"
              onClick={() => setTopic(null)}
              className="mt-2 self-end px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
