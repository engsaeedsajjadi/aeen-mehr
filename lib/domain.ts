import { z } from 'zod';
import {
  Category,
  ORDER_STATUSES,
  OrderRecord,
  OrderStatus,
  Product,
  ProductFilters,
} from './types';

export function toAsciiDigits(input: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return input
    .split('')
    .map((ch) => {
      const pIdx = persian.indexOf(ch);
      if (pIdx !== -1) return String(pIdx);
      const aIdx = arabic.indexOf(ch);
      if (aIdx !== -1) return String(aIdx);
      return ch;
    })
    .join('');
}

export function normalizePersianPhone(raw: string): string {
  const ascii = toAsciiDigits(raw).replace(/[\s\-()]/g, '');
  if (ascii.startsWith('+98')) {
    return '0' + ascii.slice(3);
  }
  if (ascii.startsWith('0098')) {
    return '0' + ascii.slice(4);
  }
  return ascii;
}

export function isValidIranianPhone(raw: string): boolean {
  const normalized = normalizePersianPhone(raw);
  return /^(09\d{9}|0\d{2,3}\d{7,8})$/.test(normalized);
}

export function formatToman(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return 'استعلام قیمت';
  return `${new Intl.NumberFormat('fa-IR').format(amount)} تومان`;
}

export function formatFaNumber(num: number): string {
  return new Intl.NumberFormat('fa-IR').format(num);
}

export function generateTrackingCode(now = new Date(), randomBytes?: Uint8Array): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const bytes =
    randomBytes ??
    (() => {
      const arr = new Uint8Array(3);
      if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
        globalThis.crypto.getRandomValues(arr);
      } else {
        arr[0] = Math.floor(Math.random() * 256);
        arr[1] = Math.floor(Math.random() * 256);
        arr[2] = Math.floor(Math.random() * 256);
      }
      return arr;
    })();
  const suffix = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
    .slice(0, 5);
  return `AYN-${y}${m}${d}-${suffix}`;
}

export async function hashPhoneForTracking(
  trackingCode: string,
  phone: string
): Promise<string> {
  const normalized = normalizePersianPhone(phone);
  const payload = `${trackingCode.trim().toUpperCase()}:${normalized}`;
  const encoded = new TextEncoder().encode(payload);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const orderInputSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'نام و نام خانوادگی حداقل باید ۲ حرف باشد')
    .max(120, 'نام و نام خانوادگی بیش از حد طولانی است'),
  phone: z
    .string()
    .trim()
    .refine(isValidIranianPhone, 'شماره تماس معتبر نیست (مثال: 09123456789 یا 02188776655)'),
  organization: z.string().trim().max(150).optional().default(''),
  packageType: z
    .string()
    .trim()
    .min(2, 'نوع پک را انتخاب یا وارد کنید')
    .max(150),
  productId: z.string().trim().max(128).nullable().optional(),
  productName: z.string().trim().max(150).nullable().optional(),
  quantity: z.coerce
    .number()
    .int('تعداد باید عدد صحیح باشد')
    .min(1, 'حداقل تعداد ۱ عدد است')
    .max(1000000, 'تعداد خارج از محدوده مجاز است'),
  neededDate: z
    .string()
    .trim()
    .min(4, 'تاریخ موردنیاز را وارد کنید')
    .max(40),
  budgetRange: z.string().trim().max(100).optional().default(''),
  desiredContents: z.string().trim().max(600).optional().default(''),
  finishPreference: z.string().trim().max(80).optional().default(''),
  notes: z.string().trim().max(1500).optional().default(''),
});

export const productInputSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .regex(/^[a-zA-Z0-9_-]+$/, 'شناسه محصول باید فقط شامل حروف انگلیسی، عدد، خط تیره یا زیرخط باشد'),
  name: z.string().trim().min(2).max(150),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(150)
    .regex(/^[a-zA-Z0-9_-]+$/, 'نامک باید لاتین و بدون فاصله باشد'),
  categoryId: z.string().trim().min(1).max(128),
  categoryName: z.string().trim().min(2).max(100),
  parentType: z.enum(['memorial', 'conference']),
  shortDescription: z.string().trim().min(5).max(300),
  fullDescription: z.string().trim().min(10).max(3000),
  images: z.array(z.string().trim().min(1).max(500)).min(1).max(8),
  contents: z.array(z.string().trim().min(1).max(200)).max(20),
  dimensions: z.string().trim().min(2).max(120),
  weight: z.string().trim().max(80).optional().default(''),
  packagingMaterial: z.string().trim().max(120).optional().default(''),
  customizationOptions: z.array(z.string().trim().min(1).max(150)).max(10).optional().default([]),
  minOrder: z.coerce.number().int().min(1).max(100000),
  stockStatus: z.enum(['available', 'custom_order', 'limited', 'out_of_stock']),
  priceToman: z.coerce.number().min(0).max(10000000000).nullable(),
  pricingMode: z.enum(['fixed', 'inquiry']),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  model3dPreset: z.enum(['memorial', 'conference']),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-zA-Z0-9_-]+$/, 'اسلاگ باید فقط حروف انگلیسی و عدد باشد'),
  parentType: z.enum(['memorial', 'conference']),
  parentId: z.string().trim().max(128).nullable().optional(),
  description: z.string().trim().max(500),
  imageUrl: z.string().trim().max(500),
  displayOrder: z.coerce.number().int().min(0).max(10000),
  isActive: z.boolean(),
});

export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilters,
  includeUnpublished = false
): Product[] {
  const searchNorm = toAsciiDigits((filters.search ?? '').trim().toLowerCase());

  const filtered = products.filter((p) => {
    if (!includeUnpublished && !p.isPublished) return false;
    if (filters.parentType && filters.parentType !== 'all' && p.parentType !== filters.parentType) {
      return false;
    }
    if (filters.categoryId && filters.categoryId !== 'all' && p.categoryId !== filters.categoryId) {
      return false;
    }
    if (filters.featuredOnly && !p.isFeatured) {
      return false;
    }
    if (filters.minPrice != null && (p.priceToman == null || p.priceToman < filters.minPrice)) {
      return false;
    }
    if (filters.maxPrice != null && (p.priceToman == null || p.priceToman > filters.maxPrice)) {
      return false;
    }
    if (searchNorm) {
      const hay = [
        p.name,
        p.sku,
        p.categoryName,
        p.shortDescription,
        ...p.contents,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(searchNorm)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => (a.priceToman ?? Number.MAX_SAFE_INTEGER) - (b.priceToman ?? Number.MAX_SAFE_INTEGER));
      break;
    case 'price_desc':
      sorted.sort((a, b) => (b.priceToman ?? -1) - (a.priceToman ?? -1));
      break;
    case 'min_order_asc':
      sorted.sort((a, b) => a.minOrder - b.minOrder);
      break;
    case 'newest':
      sorted.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
      break;
  }
  return sorted;
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  newInquiriesCount: number;
  activeOrdersCount: number;
  totalOrdersCount: number;
  statusCounts: Record<OrderStatus, number>;
  monthlySeries: { label: string; total: number; completed: number }[];
}

export function computeDashboardStats(
  products: Product[],
  categories: Category[],
  orders: OrderRecord[]
): DashboardStats {
  const statusCounts = ORDER_STATUSES.reduce((acc, s) => {
    acc[s] = 0;
    return acc;
  }, {} as Record<OrderStatus, number>);

  for (const order of orders) {
    if (order.status in statusCounts) {
      statusCounts[order.status] += 1;
    }
  }

  const newInquiriesCount = statusCounts['جدید'];
  const activeOrdersCount =
    statusCounts['در حال بررسی'] +
    statusCounts['پیش‌فاکتور ارسال شده'] +
    statusCounts['تأیید سفارش'] +
    statusCounts['در حال آماده‌سازی'];

  const monthMap = new Map<string, { total: number; completed: number }>();
  for (const order of orders) {
    const monthKey = order.createdAt ? order.createdAt.slice(0, 7) : 'نامشخص';
    const entry = monthMap.get(monthKey) ?? { total: 0, completed: 0 };
    entry.total += 1;
    if (order.status === 'تکمیل شده') entry.completed += 1;
    monthMap.set(monthKey, entry);
  }

  const monthlySeries = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([label, val]) => ({ label, ...val }));

  return {
    totalProducts: products.length,
    totalCategories: categories.length,
    newInquiriesCount,
    activeOrdersCount,
    totalOrdersCount: orders.length,
    statusCounts,
    monthlySeries,
  };
}

function escapeCsvCell(val: string | number | null | undefined): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersCsv(orders: OrderRecord[]): string {
  const headers = [
    'کد پیگیری',
    'نام و نام خانوادگی',
    'شماره تماس',
    'سازمان',
    'نوع پک',
    'تعداد',
    'تاریخ موردنیاز',
    'وضعیت',
    'توضیحات مشتری',
    'یادداشت داخلی',
    'تاریخ ثبت',
  ];
  const rows = orders.map((o) => [
    o.trackingCode,
    o.customerName,
    o.phone,
    o.organization ?? '',
    o.packageType,
    o.quantity,
    o.neededDate,
    o.status,
    o.notes ?? '',
    o.internalNotes ?? '',
    o.createdAt,
  ]);
  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  return '\uFEFF' + lines.join('\r\n');
}
