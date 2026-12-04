import type { Metadata } from 'next';
import { JetBrains_Mono, Vazirmatn } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-vazirmatn',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-mono',
});

const siteUrl = process.env.APP_URL || 'https://ayinmehr.ir';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'آیین‌مهر | پک‌های لوکس ترحیم، یادبود، همایش و هدایای سازمانی',
    template: '%s | آیین‌مهر',
  },
  description:
    'طراحی و تولید پک‌های تشریفاتی ترحیم، یادبود، همایش و هدایای سازمانی با کیفیت ممتاز، نمای تعاملی سه‌بعدی و ثبت سفارش عمده.',
  keywords: [
    'پک ترحیم',
    'پک یادبود',
    'پک همایش',
    'هدیه سازمانی لوکس',
    'بسته‌بندی هاردباکس',
    'پک پذیرایی مراسم',
  ],
  openGraph: {
    title: 'آیین‌مهر | پک‌های لوکس ترحیم، یادبود، همایش و هدایای سازمانی',
    description:
      'ارائه مجموعه‌ای متنوع از پک‌های ترحیم، یادبود، همایش و هدایای سازمانی با طراحی حرفه‌ای و کیفیت ممتاز.',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'آیین‌مهر',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'آیین‌مهر | پک‌های ترحیم و هدایای سازمانی',
    description:
      'طراحی و تولید پک‌های تشریفاتی ترحیم، یادبود و همایش با کیفیت ممتاز و تحویل به‌موقع.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'آیین‌مهر',
    description:
      'مجموعه طراحی و تولید پک‌های تشریفاتی ترحیم، یادبود، همایش و هدایای سازمانی',
    url: siteUrl,
    telephone: '+982188776655',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'تهران',
      addressCountry: 'IR',
    },
  };

  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F8F6F1] text-[#292929] dark:bg-[#161513] dark:text-[#F3EFE6] font-[family-name:var(--font-vazirmatn)] antialiased selection:bg-[#C6A56B]/25"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
