import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { CatalogClient } from '@/components/CatalogClient';

export const metadata: Metadata = {
  title: 'کاتالوگ محصولات | پک‌های ترحیم و همایش',
  description:
    'مشاهده و مقایسه انواع پک‌های ترحیم، یادبود، همایش و هدایای سازمانی آیین‌مهر با امکان فیلتر و استعلام قیمت آنلاین.',
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm">
          در حال بارگذاری کاتالوگ محصولات...
        </div>
      }
    >
      <CatalogClient />
    </Suspense>
  );
}
