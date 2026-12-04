import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrdersCsv,
  computeDashboardStats,
  filterAndSortProducts,
  generateTrackingCode,
  hashPhoneForTracking,
  isValidIranianPhone,
  normalizePersianPhone,
  orderInputSchema,
} from './domain';
import { Category, OrderRecord, Product } from './types';

test('normalizePersianPhone converts Persian digits and +98 prefix', () => {
  assert.equal(normalizePersianPhone('۰۹۱۲ ۳۴۵ ۶۷۸۹'), '09123456789');
  assert.equal(normalizePersianPhone('+98 912-345-6789'), '09123456789');
  assert.equal(isValidIranianPhone('۰۹۱۲۳۴۵۶۷۸۹'), true);
  assert.equal(isValidIranianPhone('02188776655'), true);
  assert.equal(isValidIranianPhone('12345'), false);
});

test('generateTrackingCode matches uppercase pattern', () => {
  const code = generateTrackingCode(new Date('2026-12-04T10:00:00Z'), new Uint8Array([0xab, 0xcd, 0xef]));
  assert.equal(code, 'AYN-20261204-ABCDE');
  assert.match(code, /^[A-Z0-9-]+$/);
});

test('hashPhoneForTracking produces stable 64-char sha256 hex regardless of digit locale', async () => {
  const h1 = await hashPhoneForTracking('AYN-20261204-ABCDE', '۰۹۱۲۳۴۵۶۷۸۹');
  const h2 = await hashPhoneForTracking('ayn-20261204-abcde', '+98 912-345-6789');
  assert.equal(h1.length, 64);
  assert.equal(h1, h2);
});

test('orderInputSchema rejects invalid phone and empty name', () => {
  const bad = orderInputSchema.safeParse({
    customerName: 'ع',
    phone: '999',
    packageType: 'پک ترحیم',
    quantity: 50,
    neededDate: '1405/09/20',
  });
  assert.equal(bad.success, false);

  const good = orderInputSchema.safeParse({
    customerName: 'علی رضایی',
    phone: '۰۹۱۲۱۱۱۲۲۳۳',
    packageType: 'پک ترحیم VIP',
    quantity: 120,
    neededDate: '1405/09/20',
  });
  assert.equal(good.success, true);
});

test('filterAndSortProducts filters published products and sorts accurately', () => {
  const sample: Product[] = [
    {
      id: 'p1',
      sku: 'MEM-01',
      name: 'پک یادبود عقیق',
      slug: 'mem-aghigh',
      categoryId: 'cat-1',
      categoryName: 'پک یادبود',
      parentType: 'memorial',
      shortDescription: 'پک تشریفاتی مراسم یادبود',
      fullDescription: 'توضیحات کامل محصول اول برای تست فیلتر',
      images: ['/assets/images/cat_memorial_tribute_1796379988689.jpg'],
      contents: ['گلاب', 'خرما'],
      dimensions: '25x20x8',
      minOrder: 30,
      stockStatus: 'available',
      priceToman: 450000,
      pricingMode: 'fixed',
      isFeatured: false,
      isPublished: true,
      model3dPreset: 'memorial',
    },
    {
      id: 'p2',
      sku: 'CONF-01',
      name: 'پک همایشی سرو',
      slug: 'conf-sarv',
      categoryId: 'cat-2',
      categoryName: 'پک همایش',
      parentType: 'conference',
      shortDescription: 'پک خوشامدگویی مدیران',
      fullDescription: 'توضیحات کامل محصول دوم برای تست فیلتر',
      images: ['/assets/images/cat_conference_executive_1796379989741.jpg'],
      contents: ['تراول ماگ', 'دفترچه'],
      dimensions: '30x25x10',
      minOrder: 20,
      stockStatus: 'available',
      priceToman: 980000,
      pricingMode: 'fixed',
      isFeatured: true,
      isPublished: true,
      model3dPreset: 'conference',
    },
    {
      id: 'p3',
      sku: 'MEM-DRAFT',
      name: 'پیش‌نویس ترحیم',
      slug: 'mem-draft',
      categoryId: 'cat-1',
      categoryName: 'پک یادبود',
      parentType: 'memorial',
      shortDescription: 'محصول منتشر نشده',
      fullDescription: 'این محصول نباید برای عموم نمایش داده شود',
      images: ['/assets/images/cat_memorial_tribute_1796379988689.jpg'],
      contents: ['گلاب'],
      dimensions: '20x20x6',
      minOrder: 10,
      stockStatus: 'available',
      priceToman: 200000,
      pricingMode: 'fixed',
      isFeatured: false,
      isPublished: false,
      model3dPreset: 'memorial',
    },
  ];

  const visible = filterAndSortProducts(sample, { parentType: 'all', sortBy: 'featured' });
  assert.equal(visible.length, 2);
  assert.equal(visible[0].id, 'p2');

  const memorialOnly = filterAndSortProducts(sample, { parentType: 'memorial', search: 'عقیق' });
  assert.equal(memorialOnly.length, 1);
  assert.equal(memorialOnly[0].id, 'p1');
});

test('computeDashboardStats and buildOrdersCsv aggregate accurately', () => {
  const categories: Category[] = [
    {
      id: 'c1',
      name: 'پک یادبود',
      slug: 'yadbood',
      parentType: 'memorial',
      description: 'توضیح',
      imageUrl: '/a.jpg',
      displayOrder: 1,
      isActive: true,
    },
  ];
  const orders: OrderRecord[] = [
    {
      id: 'o1',
      trackingCode: 'AYN-20261201-AAA11',
      customerName: 'مریم محمدی',
      phone: '09120000001',
      packageType: 'پک یادبود',
      quantity: 100,
      neededDate: '1405/09/18',
      status: 'جدید',
      internalNotes: '',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: 'o2',
      trackingCode: 'AYN-20261202-BBB22',
      customerName: 'شرکت فراز',
      phone: '09120000002',
      packageType: 'پک همایش',
      quantity: 250,
      neededDate: '1405/09/25',
      status: 'تکمیل شده',
      internalNotes: 'تحویل شد',
      createdAt: '2026-12-02T12:00:00Z',
      updatedAt: '2026-12-03T12:00:00Z',
    },
  ];

  const stats = computeDashboardStats([], categories, orders);
  assert.equal(stats.newInquiriesCount, 1);
  assert.equal(stats.activeOrdersCount, 0);
  assert.equal(stats.statusCounts['تکمیل شده'], 1);

  const csv = buildOrdersCsv(orders);
  assert.equal(csv.startsWith('\uFEFF'), true);
  assert.match(csv, /AYN-20261201-AAA11/);
  assert.match(csv, /شرکت فراز/);
});
