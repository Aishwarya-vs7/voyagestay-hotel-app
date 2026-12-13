import { Suspense } from 'react';
import { TripsClient } from '@/components/TripsClient';

export default function TripsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center text-light-on-surface-variant text-sm">
          Loading your trips...
        </div>
      }
    >
      <TripsClient />
    </Suspense>
  );
}
