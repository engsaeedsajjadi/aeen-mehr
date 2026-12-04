'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Box,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  MessageCircle,
  Phone,
  Search,
  X,
} from 'lucide-react';
import {
  fetchPublicCategories,
  fetchPublicGallery,
  fetchPublicProducts,
  fetchPublicTestimonials,
  fetchSiteContent,
} from '@/lib/firestore-service';
import {
  ASSET_IMAGES,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_PRODUCTS,
  SEED_SITE_CONTENT,
  SEED_TESTIMONIALS,
} from '@/lib/seed-data';
import {
  Category,
  GalleryItem,
  Product,
  SiteContentSection,
  Testimonial,
} from '@/lib/types';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { ProductCard } from './ProductCard';
import { OrderForm } from './OrderForm';
import Package3DViewer from './Package3DViewer';

const ADVANTAGES = [
  {
    num: '۰۱',
    title: 'تنوع کامل پک‌های ترحیم و همایش',
    desc: 'بیش از ۱۳ دسته‌بندی تخصصی از پک‌های اقتصادی مراسم ختم تا هدایای مدیریتی و VIP اجلاس.',
  },
  {
    num: '۰۲',
    title: 'کیفیت ممتاز بسته‌بندی و هاردباکس',
    desc: 'استفاده از مقوای سخت، روکش‌های کتان و مخملی، فوم برش‌خورده اختصاصی و فویل طلاکوب دقیق.',
  },
  {
    num: '۰۳',
    title: 'امکان سفارش و چاپ اختصاصی',
    desc: 'حک لیزری لوگو، پلاک یادبود خانواده، انتخاب رنگ سازمانی جعبه و چیدمان آزاد محتویات.',
  },
  {
    num: '۰۴',
    title: 'مناسب سفارش‌های عمده و تیراژ بالا',
    desc: 'ظرفیت تولید کارگاهی برای رویدادهای ۵۰ تا ۵٬۰۰۰ نفری با قیمت‌گذاری شفاف تیراژ.',
  },
  {
    num: '۰۵',
    title: 'مشاوره تشریفاتی پیش از سفارش',
    desc: 'ارائه پیش‌نمایش ماکت و نمونه فیزیکی پیش از تولید انبوه متناسب با بودجه و شأن مراسم.',
  },
  {
    num: '۰۶',
    title: 'تعهد قطعی به زمان تحویل',
    desc: 'ارسال زمان‌بندی‌شده به سالن‌های همایش، مساجد و دفاتر شرکتی؛ امکان ارسال اضطراری ترحیم.',
  },
];

export function HomePageClient() {
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(SEED_GALLERY);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(SEED_TESTIMONIALS);
  const [siteContent, setSiteContent] = useState<Record<string, SiteContentSection>>(SEED_SITE_CONTENT);

  const [inquireProduct, setInquireProduct] = useState<Product | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublicCategories(),
      fetchPublicProducts(),
      fetchPublicGallery(),
      fetchPublicTestimonials(),
      fetchSiteContent(),
    ]).then(([cats, prods, gals, tests, content]) => {
      if (!active) return;
      setCategories(cats);
      setProducts(prods);
      setGallery(gals);
      setTestimonials(tests);
      setSiteContent(content);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (lightboxIndex === null && !inquireProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setInquireProduct(null);
      } else if (lightboxIndex !== null && gallery.length > 0) {
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((i) => (i === null ? null : (i + 1) % gallery.length));
        } else if (e.key === 'ArrowRight') {
          setLightboxIndex((i) =>
            i === null ? null : (i - 1 + gallery.length) % gallery.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, inquireProduct, gallery.length]);

  const hero = siteContent.hero ?? SEED_SITE_CONTENT.hero;
  const about = siteContent.about ?? SEED_SITE_CONTENT.about;
  const contact = siteContent.contact ?? SEED_SITE_CONTENT.contact;

  const featuredProducts = products.filter((p) => p.isFeatured && p.isPublished).slice(0, 6);
  const memorialSubs = categories.filter((c) => c.parentType === 'memorial').slice(0, 4);
  const conferenceSubs = categories.filter((c) => c.parentType === 'conference').slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="border-b border-[#292929]/10 dark:border-white/10 bg-[#F8F6F1] dark:bg-[#161513]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Text Column */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-center lg:col-span-6"
              >
                <p className="text-xs font-semibold tracking-wide text-[#9A7B42] dark:text-[#C6A56B]">
                  خانه تخصصی بسته‌بندی تشریفاتی · تهران و ارسال سراسری
                </p>

                <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.25] text-[#292929] dark:text-[#F3EFE6] sm:text-4xl lg:text-[3.1rem]">
                  {hero.title || 'جزئیاتی که تفاوت می‌آفرینند'}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-8 text-[#292929]/78 dark:text-[#F3EFE6]/78">
                  {hero.subtitle ||
                    'ارائه مجموعه‌ای متنوع از پک‌های ترحیم، یادبود، همایش و هدایای سازمانی با طراحی حرفه‌ای و کیفیت ممتاز.'}
                </p>

                <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5">
                  <Link
                    href="/products"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-6 py-3.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#1a1a1a] dark:hover:bg-[#d4b475] whitespace-nowrap"
                  >
                    <span>مشاهده محصولات</span>
                    <ArrowLeft className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/order"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#292929]/25 dark:border-white/25 bg-white dark:bg-[#201E1B] px-6 py-3.5 text-sm font-semibold text-[#292929] dark:text-[#F3EFE6] transition-colors hover:border-[#C6A56B] whitespace-nowrap"
                  >
                    <span>درخواست مشاوره و سفارش</span>
                  </Link>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-medium text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  <Link
                    href="/studio-3d"
                    className="inline-flex items-center gap-1.5 hover:text-[#C6A56B] transition-colors"
                  >
                    <Box className="h-4 w-4 text-[#C6A56B]" />
                    <span>بررسی سه‌بعدی جعبه‌ها</span>
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link
                    href="/track"
                    className="inline-flex items-center gap-1.5 hover:text-[#C6A56B] transition-colors"
                  >
                    <Search className="h-4 w-4 text-[#C6A56B]" />
                    <span>پیگیری سفارش با کد پیگیری</span>
                  </Link>
                </div>
              </motion.div>

              {/* Hero Image Column */}
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative min-h-[300px] lg:min-h-[460px] lg:col-span-6 overflow-hidden rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-[#EAE7E0] dark:bg-[#201E1B]"
              >
                <Image
                  src={hero.imageUrl || ASSET_IMAGES.hero}
                  alt="پک‌های تشریفاتی ترحیم و همایش آیین‌مهر"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-5 text-[#F8F6F1]">
                  <p className="text-xs font-medium text-[#E5C993]">
                    طراحی اختصاصی و چاپ طلاکوب لوگو
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    آماده‌سازی پک‌های سازمانی و یادبود در تیراژ ۲۰ تا ۵٬۰۰۰ عدد
                  </p>
                </div>
              </motion.div>
            </div>

            {/* 4-Column Full-Width Proof Strip Below Hero */}
            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#292929]/10 dark:border-white/10 pt-8 lg:grid-cols-4 lg:gap-8">
              <div>
                <p className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                  +۱٬۲۰۰
                </p>
                <p className="mt-1 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  همایش و مراسم اجراشده در ۴ سال اخیر
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                  ۲۴ ساعت
                </p>
                <p className="mt-1 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  تحویل فوری پک‌های ترحیم در تهران و کرج
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                  ۱۳ دسته
                </p>
                <p className="mt-1 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  تنوع کامل از اقتصادی تا پک‌های مدیریتی VIP
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] tabular-nums">
                  ۱۰۰٪
                </p>
                <p className="mt-1 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  ارائه نمونه و پیش‌فاکتور رسمی پیش از تولید
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Main Categories Section */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                دسته‌بندی‌های اصلی محصولات
              </h2>
              <p className="mt-2 text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
                انتخاب تخصصی برای مراسم یادبود یا رویدادهای رسمی و همایش‌ها
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A7B42] dark:text-[#C6A56B] hover:underline whitespace-nowrap"
            >
              <span>مشاهده همه دسته‌بندی‌ها</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Memorial Category Card */}
            <div className="group overflow-hidden rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE7E0] dark:bg-[#2A2723]">
                <Image
                  src={ASSET_IMAGES.memorialCat}
                  alt="پک‌های ترحیم و یادبود"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="text-xl font-bold">پک‌های ترحیم و یادبود</h3>
                  <p className="mt-1.5 text-sm text-white/85">
                    پذیرایی موقر مراسم ختم، سوم، هفتم و چهلم با بسته‌بندی بهداشتی و پلاک یادبود
                  </p>
                </div>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#292929]/75 dark:text-[#F3EFE6]/75">
                  {memorialSubs.map((sub, idx) => (
                    <React.Fragment key={sub.id}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <Link
                        href={`/products?type=memorial&category=${encodeURIComponent(sub.id)}`}
                        className="hover:text-[#C6A56B] transition-colors"
                      >
                        {sub.name}
                      </Link>
                    </React.Fragment>
                  ))}
                </div>
                <div className="mt-5">
                  <Link
                    href="/products?type=memorial"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#1a1a1a]"
                  >
                    <span>مشاهده پک‌های ترحیم</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Conference Category Card */}
            <div className="group overflow-hidden rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE7E0] dark:bg-[#2A2723]">
                <Image
                  src={ASSET_IMAGES.conferenceCat}
                  alt="پک‌های همایش و سازمانی"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="text-xl font-bold">پک‌های همایش و سازمانی</h3>
                  <p className="mt-1.5 text-sm text-white/85">
                    ست‌های خوشامدگویی، پک‌های مدیریتی و هدایای تبلیغاتی با حک لوگو و رنگ سازمانی
                  </p>
                </div>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#292929]/75 dark:text-[#F3EFE6]/75">
                  {conferenceSubs.map((sub, idx) => (
                    <React.Fragment key={sub.id}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <Link
                        href={`/products?type=conference&category=${encodeURIComponent(sub.id)}`}
                        className="hover:text-[#C6A56B] transition-colors"
                      >
                        {sub.name}
                      </Link>
                    </React.Fragment>
                  ))}
                </div>
                <div className="mt-5">
                  <Link
                    href="/products?type=conference"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#1a1a1a]"
                  >
                    <span>مشاهده پک‌های همایش</span>
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Featured Products */}
        <section className="border-y border-[#292929]/10 dark:border-white/10 bg-[#EAE7E0]/45 dark:bg-[#1B1A17]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                  محصولات منتخب و پرفروش
                </h2>
                <p className="mt-2 text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  مجموعه‌ای از پک‌های آماده سفارش با امکان تغییر محتویات و چاپ اختصاصی
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A7B42] dark:text-[#C6A56B] hover:underline whitespace-nowrap"
              >
                <span>مشاهده تمام محصولات کاتالوگ</span>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onInquire={(p) => setInquireProduct(p)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. Interactive 3D Package Studio */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                نمای سه‌بعدی و شخصی‌سازی بسته‌بندی
              </h2>
              <p className="mt-2 text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
                پک را بچرخانید، درب آن را باز کنید و رنگ بدنه و چیدمان داخلی را پیش از سفارش بررسی کنید
              </p>
            </div>
            <Link
              href="/studio-3d"
              className="inline-flex items-center gap-2 rounded-lg border border-[#292929]/20 dark:border-white/20 px-4 py-2 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6] hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B] whitespace-nowrap"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#C6A56B]" />
              <span>باز کردن در نمای تمام‌صفحه</span>
            </Link>
          </div>

          <Package3DViewer initialPreset="memorial" initialFinish="charcoal" />
        </section>

        {/* 5. Why Choose Us + About Us */}
        <section
          id="about"
          className="border-y border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold text-[#9A7B42] dark:text-[#C6A56B]">
                  درباره مجموعه تشریفاتی آیین‌مهر
                </p>
                <h2 className="mt-3 text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                  {about.title}
                </h2>
                <p className="mt-4 text-sm leading-8 text-[#292929]/78 dark:text-[#F3EFE6]/78">
                  {about.body}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/order"
                    className="rounded-lg bg-[#C6A56B] px-5 py-2.5 text-xs font-semibold text-[#1E1C19] hover:bg-[#b59358]"
                  >
                    درخواست ارسال نمونه فیزیکی
                  </Link>
                  <Link
                    href="/track"
                    className="rounded-lg border border-[#292929]/20 dark:border-white/20 px-5 py-2.5 text-xs font-semibold text-[#292929] dark:text-[#F3EFE6]"
                  >
                    پیگیری سفارش‌های ثبت‌شده
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {ADVANTAGES.map((adv) => (
                    <div
                      key={adv.num}
                      className="border-t border-[#292929]/12 dark:border-white/12 pt-4"
                    >
                      <span className="font-mono text-xs font-bold text-[#C6A56B] tabular-nums">
                        {adv.num}.
                      </span>
                      <h3 className="mt-1.5 text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
                        {adv.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-6 text-[#292929]/70 dark:text-[#F3EFE6]/70">
                        {adv.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Custom Packages Builder Section */}
        <section id="custom-packages" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#9A7B42] dark:text-[#C6A56B]">
                طراحی و بسته‌بندی اختصاصی
              </p>
              <h2 className="mt-3 text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                سفارش پک‌های سفارشی بر اساس نیاز شما
              </h2>
              <p className="mt-4 text-sm leading-8 text-[#292929]/75 dark:text-[#F3EFE6]/75">
                اگر به دنبال ترکیب خاصی از اقلام پذیرایی یا هدایای سازمانی متناسب با بودجه و رنگ برند خود هستید، مشخصات مراسم را ثبت کنید تا پیش‌فاکتور اختصاصی همراه با پیشنهاد چیدمان برایتان ارسال شود.
              </p>

              <div className="mt-6 space-y-3 border-t border-[#292929]/10 dark:border-white/10 pt-5 text-xs text-[#292929]/75 dark:text-[#F3EFE6]/75">
                <p>۰۱. امکان ثبت سفارش بدون نیاز به عضویت در سایت</p>
                <p>۰۲. صدور فوری کد پیگیری جهت مشاهده وضعیت در تمام مراحل</p>
                <p>۰۳. طراحی رایگان لیبل یادبود یا لوگوی سازمانی روی بسته‌بندی</p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 sm:p-8">
              <OrderForm
                mode="custom"
                whatsappNumber={contact.whatsapp || '989123456789'}
              />
            </div>
          </div>
        </section>

        {/* 7. Gallery with Lightbox */}
        <section
          id="gallery"
          className="border-y border-[#292929]/10 dark:border-white/10 bg-[#EAE7E0]/45 dark:bg-[#1B1A17]"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
                  گالری نمونه سفارش‌های اجراشده
                </h2>
                <p className="mt-2 text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
                  برای مشاهده جزئیات و تصویر در اندازه بزرگ روی هر نمونه کلیک کنید
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-right overflow-hidden rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE7E0] dark:bg-[#2A2723]">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                      <span>{item.categoryLabel}</span>
                      {item.clientName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.clientName}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
                      {item.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Testimonials */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] sm:text-3xl">
              تجربه همکاری سازمان‌ها و خانواده‌ها
            </h2>
            <p className="mt-2 text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
              دیدگاه مدیران رویدادها و کارفرمایان درباره کیفیت بسته‌بندی و دقت تحویل آیین‌مهر
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6"
              >
                <p className="text-sm leading-7 text-[#292929]/85 dark:text-[#F3EFE6]/85">
                  «{t.quote}»
                </p>
                <footer className="mt-6 border-t border-[#292929]/10 dark:border-white/10 pt-4">
                  <p className="text-sm font-bold text-[#292929] dark:text-[#F3EFE6]">
                    {t.authorName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65">
                    {t.role} · {t.organization}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* 9. Final Bulk Order CTA & Contact Section */}
        <section
          id="contact"
          className="border-t border-[#292929]/10 dark:border-white/10 bg-[#292929] text-[#F8F6F1]"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <h2 className="text-balance text-2xl font-bold sm:text-3xl">
                  آماده ثبت سفارش عمده یا دریافت مشاوره فوری هستید؟
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#F8F6F1]/80">
                  {contact.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/order"
                    className="rounded-lg bg-[#C6A56B] px-6 py-3 text-sm font-semibold text-[#1E1C19] transition-colors hover:bg-[#d4b475]"
                  >
                    ثبت سفارش آنلاین
                  </Link>
                  <a
                    href={`https://wa.me/${(contact.whatsapp || '989123456789').replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C6A56B]" />
                    <span>گفت‌وگو در واتساپ</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4 rounded-xl border border-white/15 bg-white/5 p-6 text-sm">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#C6A56B] shrink-0" />
                  <span>تلفن مستقیم سفارش‌ها:</span>
                  <a
                    href={`tel:${(contact.phone || '02188776655').replace(/[^0-9+]/g, '')}`}
                    dir="ltr"
                    className="font-mono font-semibold tabular-nums hover:text-[#C6A56B]"
                  >
                    {contact.phone || '021-88776655'}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 mt-1 text-[#C6A56B] shrink-0" />
                  <span className="leading-6 text-[#F8F6F1]/85">
                    {contact.workingHours}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter contactContent={contact} />

      {/* Product Quick Inquiry Modal */}
      {inquireProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`استعلام قیمت ${inquireProduct.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#292929]/15 bg-[#F8F6F1] dark:bg-[#201E1B] p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#292929] dark:text-[#F3EFE6]">
                  استعلام قیمت و سفارش سریع
                </h3>
                <p className="mt-0.5 text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65">
                  {inquireProduct.name} · حداقل سفارش {inquireProduct.minOrder} عدد
                </p>
              </div>
              <button
                type="button"
                aria-label="بستن پنجره"
                onClick={() => setInquireProduct(null)}
                className="rounded-lg p-2 text-[#292929]/70 dark:text-[#F3EFE6]/70 hover:bg-[#EAE7E0] dark:hover:bg-[#2A2723]"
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
                whatsappNumber={contact.whatsapp || '989123456789'}
              />
            </div>
          </div>
        </div>
      )}

      {/* Gallery Lightbox Modal */}
      {lightboxIndex !== null && gallery[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="نمایش بزرگ تصویر گالری"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <button
            type="button"
            aria-label="بستن گالری"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-5 left-5 rounded-lg bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            aria-label="تصویر قبلی"
            onClick={() =>
              setLightboxIndex(
                (lightboxIndex - 1 + gallery.length) % gallery.length
              )
            }
            className="absolute right-4 rounded-lg bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-[#1E1C19] text-white">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={gallery[lightboxIndex].imageUrl}
                alt={gallery[lightboxIndex].title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                referrerPolicy="no-referrer"
                className="object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
              <div>
                <p className="text-xs text-[#C6A56B]">
                  {gallery[lightboxIndex].categoryLabel}
                </p>
                <h4 className="mt-0.5 text-base font-bold">
                  {gallery[lightboxIndex].title}
                </h4>
              </div>
              {gallery[lightboxIndex].clientName && (
                <span className="text-xs text-white/70">
                  کارفرما: {gallery[lightboxIndex].clientName}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="تصویر بعدی"
            onClick={() => setLightboxIndex((lightboxIndex + 1) % gallery.length)}
            className="absolute left-4 rounded-lg bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
