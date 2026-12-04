'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAppContext } from './Providers';

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useAppContext();

  return (
    <header className="sticky top-0 z-40 border-b border-[#292929]/10 dark:border-white/10 bg-[#F8F6F1]/95 dark:bg-[#161513]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-[#292929] dark:text-[#F3EFE6] whitespace-nowrap shrink-0"
        >
          آیین‌مهر
        </Link>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="منوی اصلی"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#292929]/80 dark:text-[#F3EFE6]/80"
        >
          <Link
            href="/products?type=memorial"
            className="hover:text-[#C6A56B] transition-colors whitespace-nowrap shrink-0"
          >
            پک‌های ترحیم
          </Link>
          <Link
            href="/products?type=conference"
            className="hover:text-[#C6A56B] transition-colors whitespace-nowrap shrink-0"
          >
            پک‌های همایش
          </Link>
          <Link
            href="/#about"
            className="hover:text-[#C6A56B] transition-colors whitespace-nowrap shrink-0"
          >
            درباره ما
          </Link>
          <Link
            href="/#gallery"
            className="hover:text-[#C6A56B] transition-colors whitespace-nowrap shrink-0"
          >
            گالری محصولات
          </Link>
          <Link
            href="/#contact"
            className="hover:text-[#C6A56B] transition-colors whitespace-nowrap shrink-0"
          >
            تماس با ما
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/order"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#3a3a3a] dark:hover:bg-[#d4b475] whitespace-nowrap shrink-0"
          >
            درخواست مشاوره
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#292929]/15 dark:border-white/15 text-[#292929] dark:text-[#F3EFE6] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#292929]/10 dark:border-white/10 bg-[#F8F6F1] dark:bg-[#161513] px-4 py-5 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#292929] dark:text-[#F3EFE6]">
            <Link
              href="/products?type=memorial"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              پک‌های ترحیم و یادبود
            </Link>
            <Link
              href="/products?type=conference"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              پک‌های همایش و سازمانی
            </Link>
            <Link
              href="/studio-3d"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              نمای سه‌بعدی تعاملی
            </Link>
            <Link
              href="/#gallery"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              گالری محصولات
            </Link>
            <Link
              href="/#about"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              درباره ما
            </Link>
            <Link
              href="/track"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              پیگیری سفارش
            </Link>
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              تماس با ما
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              پنل مدیریت
            </Link>
          </nav>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#292929]/10 dark:border-white/10 pt-4">
            <Link
              href="/order"
              onClick={() => setMobileOpen(false)}
              className="flex-1 rounded-lg bg-[#C6A56B] py-2.5 text-center text-sm font-semibold text-[#1E1C19]"
            >
              درخواست مشاوره و سفارش
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تغییر تم روشن و تیره"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#292929]/15 dark:border-white/15"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
