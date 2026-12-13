import { Suspense } from 'react';
import { ResultsClient } from '@/components/ResultsClient';

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center text-light-on-surface-variant text-sm">
          Loading hotel results...
        </div>
      }
    >
      <ResultsClient />
    </Suspense>
  );
}
