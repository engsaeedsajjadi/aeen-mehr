'use client';

import React from 'react';
import Link from 'next/link';
import {
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { SiteContentSection } from '@/lib/types';
import { SEED_SITE_CONTENT } from '@/lib/seed-data';
import { useAppContext } from './Providers';

export function SiteFooter({
  contactContent,
}: {
  contactContent?: SiteContentSection;
}) {
  const { theme, toggleTheme } = useAppContext();
  const contact = contactContent ?? SEED_SITE_CONTENT.contact;
  const phone = contact.phone || '021-88776655';
  const whatsapp = contact.whatsapp || '989123456789';
  const email = contact.email || 'info@ayinmehr.ir';
  const address =
    contact.address ||
    'تهران، خیابان ولیعصر، بالاتر از پارک ساعی، کوچه تشریفات، پلاک ۱۸';

  return (
    <footer className="border-t border-[#292929]/10 dark:border-white/10 bg-[#EAE7E0] dark:bg-[#1B1A17] text-[#292929] dark:text-[#F3EFE6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div>
            <h2 className="text-xl font-bold tracking-tight">آیین‌مهر</h2>
            <p className="mt-3 text-sm leading-7 text-[#292929]/75 dark:text-[#F3EFE6]/75">
              طراحی و تولید تخصصی پک‌های تشریفاتی ترحیم، یادبود، همایش و هدایای سازمانی با بالاترین استاندارد بسته‌بندی و تعهد به زمان تحویل.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 rounded-lg border border-[#292929]/15 dark:border-white/15 bg-white/70 dark:bg-[#262420] px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white dark:hover:bg-[#2F2D28]"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span>نمای تیره</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span>نمای روشن</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
              دسترسی سریع
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#292929]/75 dark:text-[#F3EFE6]/75">
              <li>
                <Link href="/products" className="hover:text-[#C6A56B] transition-colors">
                  کاتالوگ کامل محصولات
                </Link>
              </li>
              <li>
                <Link href="/studio-3d" className="hover:text-[#C6A56B] transition-colors">
                  نمای تعاملی سه‌بعدی پک‌ها
                </Link>
              </li>
              <li>
                <Link href="/order" className="hover:text-[#C6A56B] transition-colors">
                  ثبت سفارش و استعلام قیمت
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-[#C6A56B] transition-colors">
                  پیگیری وضعیت سفارش
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#C6A56B] transition-colors">
                  ورود به پنل مدیریت
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
              دسته‌بندی محصولات
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#292929]/75 dark:text-[#F3EFE6]/75">
              <li>
                <Link
                  href="/products?type=memorial"
                  className="hover:text-[#C6A56B] transition-colors"
                >
                  پک‌های ترحیم و یادبود
                </Link>
              </li>
              <li>
                <Link
                  href="/products?type=conference"
                  className="hover:text-[#C6A56B] transition-colors"
                >
                  پک‌های همایش و سازمانی
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=cat-mem-vip"
                  className="hover:text-[#C6A56B] transition-colors"
                >
                  پک‌های ویژه و لوکس
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=cat-conf-executive"
                  className="hover:text-[#C6A56B] transition-colors"
                >
                  پک‌های مدیریتی و VIP
                </Link>
              </li>
              <li>
                <Link
                  href="/#custom-packages"
                  className="hover:text-[#C6A56B] transition-colors"
                >
                  سفارش پک اختصاصی
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Trust */}
          <div>
            <h3 className="text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
              اطلاعات تماس
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#292929]/80 dark:text-[#F3EFE6]/80">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C6A56B]" />
                <a href={`tel:${phone.replace(/[^0-9+]/g, '')}`} dir="ltr" className="tabular-nums hover:text-[#C6A56B]">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#C6A56B]" />
                <a
                  href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C6A56B]"
                >
                  مشاوره فوری در واتساپ
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C6A56B]" />
                <a href={`mailto:${email}`} className="hover:text-[#C6A56B]">
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-1 shrink-0 text-[#C6A56B]" />
                <span className="leading-6">{address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Trust */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#292929]/10 dark:border-white/10 pt-6 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70 sm:flex-row">
          <p>© ۱۴۰۵ مجموعه تشریفاتی آیین‌مهر. تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#C6A56B]" />
              <span>دارای مجوز رسمی چاپ، بسته‌بندی و تشریفات</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
