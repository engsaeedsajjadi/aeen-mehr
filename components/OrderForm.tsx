'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Copy, Loader2, MessageCircle, Search } from 'lucide-react';
import { orderInputSchema } from '@/lib/domain';
import { submitGuestOrder } from '@/lib/firestore-service';

interface OrderFormProps {
  mode?: 'standard' | 'custom';
  defaultPackageType?: string;
  defaultProductId?: string | null;
  defaultProductName?: string | null;
  defaultFinish?: string;
  whatsappNumber?: string;
  onSuccess?: (trackingCode: string) => void;
}

const PACKAGE_TYPE_OPTIONS = [
  'پک پذیرایی مراسم ترحیم',
  'پک یادبود و ختم',
  'پک ویژه و لوکس ترحیم',
  'پک اقتصادی مراسم',
  'پک خوشامدگویی همایش',
  'پک مدیریتی و VIP',
  'پک هدیه سازمانی',
  'پک نمایشگاهی',
  'پک سفارشی اختصاصی',
];

const BUDGET_OPTIONS = [
  'تا ۳۰۰ هزار تومان برای هر پک',
  '۳۰۰ تا ۷۰۰ هزار تومان برای هر پک',
  '۷۰۰ هزار تا ۱.۵ میلیون تومان برای هر پک',
  'بالای ۱.۵ میلیون تومان (سطح VIP)',
  'نیاز به مشاوره بودجه‌بندی',
];

export function OrderForm({
  mode = 'standard',
  defaultPackageType = '',
  defaultProductId = null,
  defaultProductName = null,
  defaultFinish = '',
  whatsappNumber = '989123456789',
  onSuccess,
}: OrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [packageType, setPackageType] = useState(
    defaultPackageType || PACKAGE_TYPE_OPTIONS[0]
  );
  const [quantity, setQuantity] = useState('50');
  const [neededDate, setNeededDate] = useState('');
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [desiredContents, setDesiredContents] = useState('');
  const [finishPreference, setFinishPreference] = useState(defaultFinish);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const payload = {
      customerName,
      phone,
      organization,
      packageType: defaultProductName
        ? `${packageType} (${defaultProductName})`
        : packageType,
      productId: defaultProductId,
      productName: defaultProductName,
      quantity,
      neededDate,
      budgetRange: mode === 'custom' ? budgetRange : '',
      desiredContents: mode === 'custom' ? desiredContents : '',
      finishPreference,
      notes,
    };

    const validation = orderInputSchema.safeParse(payload);
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'لطفاً فیلدها را با دقت تکمیل کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitGuestOrder(payload);
      setSubmittedCode(result.trackingCode);
      onSuccess?.(result.trackingCode);
    } catch {
      setErrorMsg('ثبت درخواست با خطا مواجه شد. لطفاً مجدداً تلاش کنید یا با پشتیبانی تماس بگیرید.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!submittedCode) return;
    try {
      await navigator.clipboard.writeText(submittedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (submittedCode) {
    return (
      <div
        data-testid="order-confirmation"
        className="rounded-xl border border-[#C6A56B]/40 bg-white dark:bg-[#201E1B] p-6 sm:p-8 text-center"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-xl font-bold text-[#292929] dark:text-[#F3EFE6]">
          درخواست شما با موفقیت ثبت شد
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#292929]/75 dark:text-[#F3EFE6]/75">
          کارشناسان تشریفات آیین‌مهر درخواست شما را بررسی کرده و در کوتاه‌ترین زمان با شما تماس می‌گیرند.
        </p>

        <div className="mx-auto mt-6 max-w-sm rounded-lg border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] p-4">
          <p className="text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65">
            کد پیگیری اختصاصی شما:
          </p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span
              data-testid="generated-tracking-code"
              dir="ltr"
              className="font-mono text-lg font-bold tracking-wider text-[#292929] dark:text-[#F3EFE6] tabular-nums"
            >
              {submittedCode}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="کپی کد پیگیری"
              className="rounded-md p-1.5 text-[#292929]/70 dark:text-[#F3EFE6]/70 hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723]"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          {copied && (
            <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
              کد پیگیری کپی شد
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/track?code=${encodeURIComponent(submittedCode)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
          >
            <Search className="h-4 w-4" />
            <span>پیگیری وضعیت سفارش</span>
          </Link>
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`سلام، درخواست سفارش با کد پیگیری ${submittedCode} ثبت کرده‌ام.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-[#292929]/20 dark:border-white/20 px-5 py-2.5 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6]"
          >
            <MessageCircle className="h-4 w-4 text-[#C6A56B]" />
            <span>ارسال در واتساپ</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmittedCode(null);
              setNotes('');
            }}
            className="text-xs font-medium text-[#292929]/70 dark:text-[#F3EFE6]/70 underline underline-offset-4 hover:text-[#292929]"
          >
            ثبت درخواست جدید
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {defaultProductName && (
        <div className="rounded-lg border border-[#C6A56B]/30 bg-[#F8F6F1] dark:bg-[#161513] px-4 py-3 text-xs text-[#292929] dark:text-[#F3EFE6]">
          محصول انتخاب‌شده: <strong className="font-bold">{defaultProductName}</strong>
        </div>
      )}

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
            htmlFor={`name-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            نام و نام خانوادگی *
          </label>
          <input
            id={`name-${mode}`}
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="مثال: علی رضایی"
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`phone-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            شماره تماس (موبایل یا ثابت) *
          </label>
          <input
            id={`phone-${mode}`}
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09123456789"
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-left font-mono text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`type-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            {mode === 'custom' ? 'نوع مراسم / رویداد *' : 'نوع پک *'}
          </label>
          <select
            id={`type-${mode}`}
            value={packageType}
            onChange={(e) => setPackageType(e.target.value)}
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          >
            {PACKAGE_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`qty-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            تعداد پک موردنیاز *
          </label>
          <input
            id={`qty-${mode}`}
            type="number"
            min={1}
            max={1000000}
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm tabular-nums text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`date-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            تاریخ موردنیاز تحویل *
          </label>
          <input
            id={`date-${mode}`}
            type="text"
            required
            value={neededDate}
            onChange={(e) => setNeededDate(e.target.value)}
            placeholder="مثال: ۱۴۰۵/۰۹/۲۵ یا فوری فردا"
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`org-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            نام شرکت / سازمان (اختیاری)
          </label>
          <input
            id={`org-${mode}`}
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="در صورت سفارش سازمانی"
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          />
        </div>
      </div>

      {mode === 'custom' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`budget-${mode}`}
              className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
            >
              بودجه تقریبی هر پک
            </label>
            <select
              id={`budget-${mode}`}
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`finish-${mode}`}
              className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
            >
              رنگ و سبک بسته‌بندی
            </label>
            <input
              id={`finish-${mode}`}
              type="text"
              value={finishPreference}
              onChange={(e) => setFinishPreference(e.target.value)}
              placeholder="مثال: مشکی زغالی با فویل طلایی"
              className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
            />
          </div>
        </div>
      )}

      {mode === 'custom' && (
        <div>
          <label
            htmlFor={`contents-${mode}`}
            className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
          >
            محتویات موردنظر داخل پک
          </label>
          <input
            id={`contents-${mode}`}
            type="text"
            value={desiredContents}
            onChange={(e) => setDesiredContents(e.target.value)}
            placeholder="مثال: گلاب، خرما پیارم، دفترچه یادبود یا تراول ماگ و خودکار"
            className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
          />
        </div>
      )}

      <div>
        <label
          htmlFor={`notes-${mode}`}
          className="block text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] mb-1.5"
        >
          توضیحات و درخواست‌های اختصاصی
        </label>
        <textarea
          id={`notes-${mode}`}
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="جزئیات چاپ لوگو، متن یادبود، آدرس تحویل یا زمان تماس..."
          className="w-full rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#161513] px-3.5 py-2.5 text-sm text-[#292929] dark:text-[#F3EFE6] focus:border-[#C6A56B] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#1a1a1a] dark:hover:bg-[#d4b475] disabled:opacity-60"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{submitting ? 'در حال ثبت درخواست...' : 'ثبت درخواست سفارش و استعلام قیمت'}</span>
      </button>
    </form>
  );
}
