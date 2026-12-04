'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { filterAndSortProducts, formatFaNumber } from '@/lib/domain';
import { fetchPublicCategories, fetchPublicProducts } from '@/lib/firestore-service';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';
import { Category, ParentType, Product, ProductFilters } from '@/lib/types';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ProductCard } from './ProductCard';
import { OrderForm } from './OrderForm';

export function CatalogClient() {
  const searchParams = useSearchParams();
  const initialType = (searchParams.get('type') as ParentType | null) || 'all';
  const initialCat = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [loading, setLoading] = useState<boolean>(true);

  const [parentType, setParentType] = useState<'all' | ParentType>(
    initialType === 'memorial' || initialType === 'conference' ? initialType : 'all'
  );
  const [categoryId, setCategoryId] = useState<string>(initialCat);
  const [search, setSearch] = useState<string>('');
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(false);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<ProductFilters['sortBy']>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [inquireProduct, setInquireProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicCategories(), fetchPublicProducts()])
      .then(([cats, prods]) => {
        if (!active) return;
        setCategories(cats);
        setProducts(prods);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const t = searchParams.get('type');
    const c = searchParams.get('category');
    queueMicrotask(() => {
      if (t === 'memorial' || t === 'conference' || t === 'all') {
        setParentType(t);
      }
      if (c) {
        setCategoryId(c);
      }
    });
  }, [searchParams]);

  const activeSubcategories = useMemo(() => {
    if (parentType === 'all') return categories;
    return categories.filter((c) => c.parentType === parentType);
  }, [categories, parentType]);

  const filteredProducts = useMemo(() => {
    return filterAndSortProducts(products, {
      parentType,
      categoryId,
      search,
      featuredOnly,
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      sortBy,
    });
  }, [products, parentType, categoryId, search, featuredOnly, minPrice, maxPrice, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const resetFilters = () => {
    setParentType('all');
    setCategoryId('all');
    setSearch('');
    setFeaturedOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="border-b border-[#292929]/10 dark:border-white/10 pb-8">
          <p className="text-xs font-semibold text-[#9A7B42] dark:text-[#C6A56B]">
            کاتالوگ تخصصی محصولات تشریفاتی
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
            پک‌های ترحیم، یادبود، همایش و هدایای سازمانی
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#292929]/75 dark:text-[#F3EFE6]/75">
            مجموعه کامل محصولات را بر اساس نوع مراسم، زیرمجموعه، محدوده قیمت و حداقل تیراژ بررسی و مقایسه کنید.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 space-y-4 rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Main Category Segmented Buttons */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EAE7E0] dark:bg-[#161513] p-1">
              {[
                { key: 'all', label: 'همه پک‌ها' },
                { key: 'memorial', label: 'پک‌های ترحیم و یادبود' },
                { key: 'conference', label: 'پک‌های همایش و سازمانی' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setParentType(tab.key as 'all' | ParentType);
                    setCategoryId('all');
                  }}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    parentType === tab.key
                      ? 'bg-[#292929] text-[#F8F6F1] dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/75 dark:text-[#F3EFE6]/75 hover:text-[#292929]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search + View Switcher */}
            <div className="flex flex-1 flex-wrap items-center justify-end gap-3 min-w-[260px]">
              <div className="relative flex-1 max-w-xs">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#292929]/45 dark:text-[#F3EFE6]/45" />
                <input
                  type="search"
                  aria-label="جستجو در محصولات"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جستجو در نام، کد یا محتویات..."
                  className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] pr-9 pl-3 py-2 text-xs text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-[#292929]/15 dark:border-white/15 p-1">
                <button
                  type="button"
                  aria-label="نمایش شبکه‌ای"
                  onClick={() => setViewMode('grid')}
                  className={`rounded p-1.5 ${
                    viewMode === 'grid'
                      ? 'bg-[#292929] text-white dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/60 dark:text-[#F3EFE6]/60'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="نمایش لیستی"
                  onClick={() => setViewMode('list')}
                  className={`rounded p-1.5 ${
                    viewMode === 'list'
                      ? 'bg-[#292929] text-white dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/60 dark:text-[#F3EFE6]/60'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Subcategory & Secondary Controls */}
          <div className="flex flex-wrap items-center gap-3 border-t border-[#292929]/10 dark:border-white/10 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#292929]/70 dark:text-[#F3EFE6]/70">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C6A56B]" />
              <span>زیرمجموعه:</span>
            </div>

            <select
              aria-label="فیلتر زیرمجموعه"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-1.5 text-xs text-[#292929] dark:text-[#F3EFE6]"
            >
              <option value="all">همه زیرمجموعه‌ها</option>
              {activeSubcategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              aria-label="مرتب‌سازی محصولات"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProductFilters['sortBy'])}
              className="rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-1.5 text-xs text-[#292929] dark:text-[#F3EFE6]"
            >
              <option value="featured">پیشنهاد ویژه</option>
              <option value="price_asc">کمترین قیمت</option>
              <option value="price_desc">بیشترین قیمت</option>
              <option value="min_order_asc">کمترین حداقل سفارش</option>
              <option value="newest">جدیدترین</option>
            </select>

            <input
              type="number"
              aria-label="حداقل قیمت به تومان"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="حداقل قیمت (تومان)"
              className="w-36 rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-1.5 text-xs tabular-nums text-[#292929] dark:text-[#F3EFE6]"
            />

            <input
              type="number"
              aria-label="حداکثر قیمت به تومان"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="حداکثر قیمت (تومان)"
              className="w-36 rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-1.5 text-xs tabular-nums text-[#292929] dark:text-[#F3EFE6]"
            />

            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#292929] dark:text-[#F3EFE6] cursor-pointer">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
                className="accent-[#C6A56B]"
              />
              <span>فقط محصولات ویژه</span>
            </label>

            <span className="mr-auto text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60 tabular-nums">
              {formatFaNumber(filteredProducts.length)} محصول یافت شد
            </span>
          </div>
        </div>

        {/* Product List / Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-xl border border-[#292929]/10 bg-[#EAE7E0]/60 dark:bg-[#201E1B]"
              />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-12 text-center">
            <p className="text-base font-bold text-[#292929] dark:text-[#F3EFE6]">
              محصولی با فیلترهای انتخاب‌شده پیدا نشد
            </p>
            <p className="mt-2 text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
              عبارت جستجو را تغییر دهید یا فیلترها را بازنشانی کنید.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
            >
              نمایش همه محصولات
            </button>
          </div>
        ) : (
          <>
            <div
              data-testid="catalog-results"
              className={
                viewMode === 'grid'
                  ? 'mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
                  : 'mt-8 flex flex-col gap-5'
              }
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  viewMode={viewMode}
                  onInquire={(p) => setInquireProduct(p)}
                />
              ))}
            </div>

            {visibleCount < filteredProducts.length && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 6)}
                  className="rounded-lg border border-[#292929]/20 dark:border-white/20 bg-white dark:bg-[#201E1B] px-6 py-2.5 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] hover:border-[#C6A56B]"
                >
                  بارگذاری محصولات بیشتر
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />

      {inquireProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#292929]/15 bg-[#F8F6F1] dark:bg-[#201E1B] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#292929] dark:text-[#F3EFE6]">
                  استعلام قیمت: {inquireProduct.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65">
                  شناسه: {inquireProduct.sku} · حداقل سفارش: {inquireProduct.minOrder} عدد
                </p>
              </div>
              <button
                type="button"
                aria-label="بستن پنجره"
                onClick={() => setInquireProduct(null)}
                className="rounded-lg p-2 hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5">
              <OrderForm
                mode="standard"
                defaultPackageType={inquireProduct.categoryName}
                defaultProductId={inquireProduct.id}
                defaultProductName={inquireProduct.name}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
