'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Loader2, Search, XCircle } from 'lucide-react';
import { formatFaNumber, isValidIranianPhone } from '@/lib/domain';
import { lookupOrderTracking } from '@/lib/firestore-service';
import { ORDER_STATUSES, OrderTrackingRecord } from '@/lib/types';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

const ACTIVE_PIPELINE = ORDER_STATUSES.filter((s) => s !== 'لغو شده');

export function TrackPageClient() {
  const params = useSearchParams();
  const [trackingCode, setTrackingCode] = useState(params.get('code') || '');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [record, setRecord] = useState<OrderTrackingRecord | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setRecord(null);

    if (trackingCode.trim().length < 6) {
      setErrorMsg('کد پیگیری معتبر وارد کنید (مثال: AYN-20261204-AB12C).');
      return;
    }
    if (!isValidIranianPhone(phone)) {
      setErrorMsg('شماره تماس ثبت‌شده در سفارش را به شکل صحیح وارد کنید.');
      return;
    }

    setLoading(true);
    try {
      const found = await lookupOrderTracking(trackingCode, phone);
      if (!found) {
        setErrorMsg('سفارشی با این کد پیگیری و شماره تماس یافت نشد.');
      } else {
        setRecord(found);
      }
    } catch {
      setErrorMsg('خطا در بررسی وضعیت سفارش. لطفاً لحظاتی دیگر تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIdx = record
    ? ACTIVE_PIPELINE.indexOf(record.status as (typeof ACTIVE_PIPELINE)[number])
    : -1;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold text-[#9A7B42] dark:text-[#C6A56B]">
            پیگیری لحظه‌ای سفارش‌ها
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
            استعلام وضعیت سفارش و استعلام قیمت
          </h1>
          <p className="mt-2 text-sm text-[#292929]/75 dark:text-[#F3EFE6]/75">
            کد پیگیری اختصاصی و شماره تماس ثبت‌شده در فرم سفارش را وارد کنید.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="mt-8 rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 sm:p-8 space-y-4"
        >
          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 px-4 py-3 text-xs font-medium text-red-800 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="track-code"
                className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
              >
                کد پیگیری *
              </label>
              <input
                id="track-code"
                type="text"
                dir="ltr"
                required
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                placeholder="AYN-20261204-XXXXX"
                className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3.5 py-2.5 text-sm font-mono text-left text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="track-phone"
                className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
              >
                شماره تماس ثبت‌شده *
              </label>
              <input
                id="track-phone"
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3.5 py-2.5 text-sm font-mono text-left text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19] hover:bg-[#1a1a1a] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>مشاهده وضعیت سفارش</span>
          </button>
        </form>

        {record && (
          <div
            data-testid="tracking-result"
            className="mt-8 rounded-2xl border border-[#C6A56B]/40 bg-white dark:bg-[#201E1B] p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <div>
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  کد پیگیری
                </p>
                <p
                  dir="ltr"
                  className="mt-1 font-mono text-lg font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums"
                >
                  {record.trackingCode}
                </p>
              </div>
              <div className="text-left">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  وضعیت فعلی
                </p>
                <p className="mt-1 text-base font-bold text-[#9A7B42] dark:text-[#C6A56B]">
                  {record.status}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  نوع پک
                </p>
                <p className="mt-1 font-semibold">{record.packageType}</p>
              </div>
              <div>
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  تعداد
                </p>
                <p className="mt-1 font-semibold tabular-nums">
                  {formatFaNumber(record.quantity)} عدد
                </p>
              </div>
              <div>
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  تاریخ موردنیاز
                </p>
                <p className="mt-1 font-semibold">{record.neededDate}</p>
              </div>
            </div>

            {record.status === 'لغو شده' ? (
              <div className="mt-6 flex items-center gap-2 rounded-lg bg-red-50 dark:bg-red-950/40 p-4 text-xs font-semibold text-red-700 dark:text-red-300">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>این سفارش لغو شده است. برای ثبت مجدد با پشتیبانی تماس بگیرید.</span>
              </div>
            ) : (
              <ol className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ACTIVE_PIPELINE.map((step, idx) => {
                  const done = idx <= currentStepIdx;
                  return (
                    <li
                      key={step}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium ${
                        done
                          ? 'border-[#C6A56B] bg-[#C6A56B]/15 text-[#292929] dark:text-[#F3EFE6]'
                          : 'border-[#292929]/10 dark:border-white/10 text-[#292929]/50 dark:text-[#F3EFE6]/50'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          done ? 'text-[#C6A56B]' : 'text-[#292929]/25 dark:text-white/25'
                        }`}
                      />
                      <span>{step}</span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="mt-6 border-t border-[#292929]/10 dark:border-white/10 pt-4 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70 flex justify-between flex-wrap gap-2">
              <span>سوالی دارید؟ ۰۲۱-۸۸۷۷۶۶۵۵</span>
              <Link href="/order" className="font-semibold text-[#C6A56B] hover:underline">
                ثبت درخواست جدید
              </Link>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
