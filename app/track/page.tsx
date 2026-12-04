import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { TrackPageClient } from '@/components/TrackPageClient';

export const metadata: Metadata = {
  title: 'پیگیری وضعیت سفارش',
  description: 'مشاهده وضعیت لحظه‌ای سفارش‌های ثبت‌شده در آیین‌مهر با کد پیگیری اختصاصی.',
};

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm">
          در حال بارگذاری صفحه پیگیری...
        </div>
      }
    >
      <TrackPageClient />
    </Suspense>
  );
}
