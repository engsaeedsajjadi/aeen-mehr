import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { OrderPageClient } from '@/components/OrderPageClient';

export const metadata: Metadata = {
  title: 'ثبت سفارش و استعلام قیمت',
  description:
    'ثبت آنلاین سفارش عمده یا استعلام قیمت پک‌های ترحیم، یادبود، همایش و هدایای سازمانی آیین‌مهر بدون نیاز به ثبت‌نام.',
};

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm">
          در حال بارگذاری فرم سفارش...
        </div>
      }
    >
      <OrderPageClient />
    </Suspense>
  );
}
