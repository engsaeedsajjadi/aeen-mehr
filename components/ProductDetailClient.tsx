'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Box,
  Check,
  Image as ImageIcon,
  Layers,
  PackageCheck,
  Ruler,
  ShoppingBag,
  X,
} from 'lucide-react';
import { formatFaNumber, formatToman } from '@/lib/domain';
import { fetchPublicProducts } from '@/lib/firestore-service';
import { SEED_PRODUCTS } from '@/lib/seed-data';
import { Product } from '@/lib/types';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ProductCard } from './ProductCard';
import { OrderForm } from './OrderForm';
import Package3DViewer from './Package3DViewer';

const STOCK_LABELS: Record<Product['stockStatus'], string> = {
  available: 'موجود و آماده ثبت سفارش',
  custom_order: 'تولید اختصاصی بر اساس سفارش',
  limited: 'موجودی محدود',
  out_of_stock: 'توقف موقت تولید',
};

export function ProductDetailClient({ slug }: { slug: string }) {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [activeImage, setActiveImage] = useState<number>(0);
  const [mediaTab, setMediaTab] = useState<'gallery' | '3d'>('gallery');
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetchPublicProducts().then((list) => {
      if (active) setProducts(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const product =
    products.find((p) => p.slug === slug || p.id === slug) ||
    SEED_PRODUCTS.find((p) => p.slug === slug || p.id === slug) ||
    products[0];

  const related = products
    .filter((p) => p.id !== product.id && p.parentType === product.parentType)
    .slice(0, 3);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    category: product.categoryName,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'IRR',
      price: product.priceToman ? product.priceToman * 10 : 0,
      availability:
        product.stockStatus === 'out_of_stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
    },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="مسیر راهنما"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65"
        >
          <Link href="/" className="hover:text-[#C6A56B]">
            صفحه اصلی
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/products?type=${product.parentType}`}
            className="hover:text-[#C6A56B]"
          >
            {product.parentType === 'memorial'
              ? 'پک‌های ترحیم و یادبود'
              : 'پک‌های همایش و سازمانی'}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[#292929] dark:text-[#F3EFE6] font-medium">
            {product.name}
          </span>
        </nav>

        {/* Product Primary Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Right Column in RTL: Gallery & 3D Switcher */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-[#EAE7E0] dark:bg-[#201E1B] p-1">
                <button
                  type="button"
                  onClick={() => setMediaTab('gallery')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mediaTab === 'gallery'
                      ? 'bg-[#292929] text-white dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/75 dark:text-[#F3EFE6]/75'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>گالری تصاویر</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTab('3d')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mediaTab === '3d'
                      ? 'bg-[#292929] text-white dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/75 dark:text-[#F3EFE6]/75'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                  <span>نمای سه‌بعدی پک</span>
                </button>
              </div>

              <span className="font-mono text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60 tabular-nums" dir="ltr">
                SKU: {product.sku}
              </span>
            </div>

            {mediaTab === 'gallery' ? (
              <>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-[#EAE7E0] dark:bg-[#201E1B]">
                  <Image
                    src={product.images[activeImage] || product.images[0]}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                {product.images.length > 1 && (
                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    {product.images.map((imgUrl, idx) => (
                      <button
                        key={imgUrl + idx}
                        type="button"
                        onClick={() => setActiveImage(idx)}
                        className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border transition-all ${
                          activeImage === idx
                            ? 'border-[#C6A56B] ring-2 ring-[#C6A56B]'
                            : 'border-[#292929]/15 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <Image
                          src={imgUrl}
                          alt={`${product.name} تصویر ${idx + 1}`}
                          fill
                          sizes="112px"
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <Package3DViewer
                initialPreset={product.model3dPreset}
                initialFinish={product.parentType === 'memorial' ? 'charcoal' : 'ivory'}
                showOrderAction={false}
              />
            )}
          </div>

          {/* Left Column in RTL: Contiguous Purchase / Inquiry Module */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65">
                <span>
                  {product.parentType === 'memorial' ? 'پک ترحیم و یادبود' : 'پک همایش و سازمانی'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.categoryName}</span>
              </div>

              <h1 className="mt-2.5 text-2xl font-extrabold text-[#292929] dark:text-[#F3EFE6]">
                {product.name}
              </h1>

              <p className="mt-3 text-sm leading-7 text-[#292929]/80 dark:text-[#F3EFE6]/80">
                {product.fullDescription}
              </p>

              {/* Price & Minimum Order */}
              <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#292929]/10 dark:border-white/10 bg-[#F8F6F1] dark:bg-[#161513] p-4">
                <div>
                  <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                    قیمت واحد
                  </p>
                  <p className="mt-1 text-base font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                    {product.pricingMode === 'fixed'
                      ? formatToman(product.priceToman)
                      : 'استعلام قیمت'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                    حداقل تعداد سفارش
                  </p>
                  <p className="mt-1 text-base font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                    {formatFaNumber(product.minOrder)} عدد
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#292929]/80 dark:text-[#F3EFE6]/80">
                <PackageCheck className="h-4 w-4 text-[#C6A56B]" />
                <span>وضعیت: {STOCK_LABELS[product.stockStatus]}</span>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-6 py-3.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#1a1a1a] dark:hover:bg-[#d4b475]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>ثبت درخواست سفارش و استعلام قیمت</span>
                </button>

                <Link
                  href="/products"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#292929]/20 dark:border-white/20 px-6 py-2.5 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723]"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span>بازگشت به کاتالوگ</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Contents, Technical Specs, Customization Options */}
        <section className="mt-14 grid grid-cols-1 gap-8 border-t border-[#292929]/10 dark:border-white/10 pt-12 lg:grid-cols-3">
          {/* Contents */}
          <div className="rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#292929] dark:text-[#F3EFE6]">
              <Layers className="h-4 w-4 text-[#C6A56B]" />
              <span>محتویات استاندارد پک</span>
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#292929]/80 dark:text-[#F3EFE6]/80">
              {product.contents.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-1 shrink-0 text-[#C6A56B]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Technical Specs */}
          <div className="rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#292929] dark:text-[#F3EFE6]">
              <Ruler className="h-4 w-4 text-[#C6A56B]" />
              <span>مشخصات فنی و ابعاد</span>
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-2 border-b border-[#292929]/10 dark:border-white/10 pb-2">
                <dt className="text-[#292929]/65 dark:text-[#F3EFE6]/65">ابعاد جعبه</dt>
                <dd className="font-medium tabular-nums">{product.dimensions}</dd>
              </div>
              {product.weight && (
                <div className="flex justify-between gap-2 border-b border-[#292929]/10 dark:border-white/10 pb-2">
                  <dt className="text-[#292929]/65 dark:text-[#F3EFE6]/65">وزن تقریبی</dt>
                  <dd className="font-medium tabular-nums">{product.weight}</dd>
                </div>
              )}
              {product.packagingMaterial && (
                <div className="flex flex-col gap-1 pt-1">
                  <dt className="text-[#292929]/65 dark:text-[#F3EFE6]/65">متریال بسته‌بندی</dt>
                  <dd className="font-medium leading-6">{product.packagingMaterial}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Customization */}
          <div className="rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
            <h2 className="text-base font-bold text-[#292929] dark:text-[#F3EFE6]">
              گزینه‌های سفارشی‌سازی
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#292929]/80 dark:text-[#F3EFE6]/80">
              {(product.customizationOptions && product.customizationOptions.length > 0
                ? product.customizationOptions
                : ['امکان چاپ لوگو یا پلاک یادبود اختصاصی', 'انتخاب رنگ روبان و کارت تشریفات']
              ).map((opt, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="h-4 w-4 mt-1 shrink-0 text-[#C6A56B]" />
                  <span>{opt}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-[#292929]/10 dark:border-white/10 pt-12">
            <h2 className="text-xl font-bold text-[#292929] dark:text-[#F3EFE6]">
              محصولات مرتبط
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />

      {orderModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#292929]/15 bg-[#F8F6F1] dark:bg-[#201E1B] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#292929] dark:text-[#F3EFE6]">
                  ثبت سفارش محصول: {product.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65">
                  شناسه: {product.sku} · حداقل تیراژ: {product.minOrder} عدد
                </p>
              </div>
              <button
                type="button"
                aria-label="بستن پنجره"
                onClick={() => setOrderModalOpen(false)}
                className="rounded-lg p-2 hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5">
              <OrderForm
                mode="standard"
                defaultPackageType={product.categoryName}
                defaultProductId={product.id}
                defaultProductName={product.name}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
