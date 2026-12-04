'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, MessageCircle, Phone, Search } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { OrderForm } from './OrderForm';

export function OrderPageClient() {
  const params = useSearchParams();
  const initialProduct = params.get('product');
  const initialProductId = params.get('productId');
  const initialType = params.get('type') || '';
  const initialFinish = params.get('finish') || '';

  const [formMode, setFormMode] = useState<'standard' | 'custom'>(
    initialFinish ? 'custom' : 'standard'
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Info Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#9A7B42] dark:text-[#C6A56B]">
                ثبت سفارش و استعلام قیمت بدون نیاز به عضویت
              </p>
              <h1 className="mt-2 text-2xl font-extrabold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                درخواست مشاوره و سفارش عمده پک‌های تشریفاتی
              </h1>
              <p className="mt-3 text-sm leading-7 text-[#292929]/75 dark:text-[#F3EFE6]/75">
                مشخصات پک و تعداد موردنیاز را ثبت کنید. بلافاصله پس از ثبت، کد پیگیری اختصاصی برای شما صادر می‌شود و همکاران ما پیش‌فاکتور رسمی را ارسال می‌کنند.
              </p>
            </div>

            <div className="rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 space-y-3 text-sm text-[#292929]/80 dark:text-[#F3EFE6]/80">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-[#C6A56B]" />
                <span>ارسال نمونه فیزیکی برای سفارش‌های سازمانی بالای ۱۰۰ عدد</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-[#C6A56B]" />
                <span>آماده‌سازی فوری سفارش‌های مراسم ترحیم در همان روز (تهران و کرج)</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 mt-1 shrink-0 text-[#C6A56B]" />
                <span>امکان چاپ طلاکوب لوگو یا پلاک یادبود اختصاصی</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#292929]/10 dark:border-white/10 bg-[#EAE7E0]/70 dark:bg-[#201E1B] p-6 space-y-4">
              <h2 className="text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
                ارتباط مستقیم با واحد تشریفات
              </h2>
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:02188776655"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#292929] px-4 py-2.5 text-xs font-semibold text-white"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C6A56B]" />
                  <span dir="ltr" className="tabular-nums">021-88776655</span>
                </a>
                <a
                  href="https://wa.me/989123456789"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#292929]/20 dark:border-white/20 bg-white dark:bg-[#161513] px-4 py-2.5 text-xs font-semibold"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C6A56B]" />
                  <span>واتساپ مستقیم</span>
                </a>
              </div>
              <div className="border-t border-[#292929]/10 dark:border-white/10 pt-3">
                <Link
                  href="/track"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7B42] dark:text-[#C6A56B] hover:underline"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>قبلاً سفارش ثبت کرده‌اید؟ پیگیری وضعیت سفارش</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-1 rounded-lg bg-[#EAE7E0] dark:bg-[#161513] p-1">
                <button
                  type="button"
                  onClick={() => setFormMode('standard')}
                  className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                    formMode === 'standard'
                      ? 'bg-[#292929] text-white dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/75 dark:text-[#F3EFE6]/75'
                  }`}
                >
                  سفارش و استعلام پک آماده
                </button>
                <button
                  type="button"
                  onClick={() => setFormMode('custom')}
                  className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                    formMode === 'custom'
                      ? 'bg-[#292929] text-white dark:bg-[#C6A56B] dark:text-[#1E1C19]'
                      : 'text-[#292929]/75 dark:text-[#F3EFE6]/75'
                  }`}
                >
                  طراحی پک کاملاً سفارشی
                </button>
              </div>

              <OrderForm
                mode={formMode}
                defaultPackageType={initialType}
                defaultProductId={initialProductId}
                defaultProductName={initialProduct}
                defaultFinish={initialFinish}
              />
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
