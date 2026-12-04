'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Package } from 'lucide-react';
import { formatFaNumber, formatToman } from '@/lib/domain';
import { Product } from '@/lib/types';

interface ProductCardProps {
  product: Product;
  viewMode?: 'grid' | 'list';
  onInquire?: (product: Product) => void;
}

export function ProductCard({
  product,
  viewMode = 'grid',
  onInquire,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const coverSrc = product.images[0] || '/assets/images/hero_luxury_packages_1796379987725.jpg';

  const typeLabel = product.parentType === 'memorial' ? 'ترحیم و یادبود' : 'همایش و سازمانی';

  if (viewMode === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row overflow-hidden rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] transition-transform duration-200 hover:-translate-y-0.5">
        <Link
          href={`/products/${product.slug}`}
          className="relative aspect-[4/3] w-full sm:w-72 shrink-0 overflow-hidden bg-[#EAE7E0] dark:bg-[#2A2723]"
        >
          {!imgError ? (
            <Image
              src={coverSrc}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 288px"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-[#292929]/50 dark:text-[#F3EFE6]/50">
              <Package className="h-8 w-8" />
              <span className="text-xs">{product.name}</span>
            </div>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
              <span>{typeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums" dir="ltr">
                {product.sku}
              </span>
            </div>

            <Link href={`/products/${product.slug}`}>
              <h3 className="mt-2 text-lg font-bold text-[#292929] dark:text-[#F3EFE6] group-hover:text-[#C6A56B] transition-colors">
                {product.name}
              </h3>
            </Link>

            <p className="mt-2 text-sm leading-6 text-[#292929]/75 dark:text-[#F3EFE6]/75 line-clamp-2">
              {product.shortDescription}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#292929]/10 dark:border-white/10 pt-4">
            <div className="flex items-center gap-4 text-sm">
              <span className="font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                {product.pricingMode === 'fixed'
                  ? formatToman(product.priceToman)
                  : 'استعلام قیمت بر اساس تیراژ'}
              </span>
              <span className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60 tabular-nums">
                حداقل سفارش: {formatFaNumber(product.minOrder)} عدد
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href={`/products/${product.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#292929]/20 dark:border-white/20 px-4 py-2 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] transition-colors hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723] whitespace-nowrap"
              >
                <span>مشاهده جزئیات</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
              {onInquire ? (
                <button
                  type="button"
                  onClick={() => onInquire(product)}
                  className="rounded-lg bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#1E1C19] transition-colors hover:bg-[#b59358] whitespace-nowrap"
                >
                  استعلام قیمت
                </button>
              ) : (
                <Link
                  href={`/order?product=${encodeURIComponent(product.name)}&productId=${encodeURIComponent(product.id)}&type=${encodeURIComponent(product.categoryName)}`}
                  className="rounded-lg bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#1E1C19] transition-colors hover:bg-[#b59358] whitespace-nowrap"
                >
                  استعلام قیمت
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE7E0] dark:bg-[#2A2723]"
      >
        {!imgError ? (
          <Image
            src={coverSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-[#292929]/50 dark:text-[#F3EFE6]/50">
            <Package className="h-8 w-8" />
            <span className="text-xs">{product.name}</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
            <span>{typeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{product.categoryName}</span>
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-2 text-base font-bold text-[#292929] dark:text-[#F3EFE6] group-hover:text-[#C6A56B] transition-colors">
              {product.name}
            </h3>
          </Link>

          <p className="mt-2 text-sm leading-6 text-[#292929]/75 dark:text-[#F3EFE6]/75 line-clamp-2">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-5 border-t border-[#292929]/10 dark:border-white/10 pt-4">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
              {product.pricingMode === 'fixed'
                ? formatToman(product.priceToman)
                : 'استعلام قیمت'}
            </span>
            <span className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60 tabular-nums">
              حداقل {formatFaNumber(product.minOrder)} عدد
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center justify-center rounded-lg border border-[#292929]/20 dark:border-white/20 px-3 py-2 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] transition-colors hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723] whitespace-nowrap"
            >
              مشاهده جزئیات
            </Link>
            {onInquire ? (
              <button
                type="button"
                onClick={() => onInquire(product)}
                className="inline-flex items-center justify-center rounded-lg bg-[#C6A56B] px-3 py-2 text-xs font-semibold text-[#1E1C19] transition-colors hover:bg-[#b59358] whitespace-nowrap"
              >
                استعلام قیمت
              </button>
            ) : (
              <Link
                href={`/order?product=${encodeURIComponent(product.name)}&productId=${encodeURIComponent(product.id)}&type=${encodeURIComponent(product.categoryName)}`}
                className="inline-flex items-center justify-center rounded-lg bg-[#C6A56B] px-3 py-2 text-xs font-semibold text-[#1E1C19] transition-colors hover:bg-[#b59358] whitespace-nowrap"
              >
                استعلام قیمت
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
