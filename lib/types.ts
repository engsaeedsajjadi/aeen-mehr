export type ParentType = 'memorial' | 'conference';

export type StockStatus = 'available' | 'custom_order' | 'limited' | 'out_of_stock';

export type PricingMode = 'fixed' | 'inquiry';

export const ORDER_STATUSES = [
  'جدید',
  'در حال بررسی',
  'پیش‌فاکتور ارسال شده',
  'تأیید سفارش',
  'در حال آماده‌سازی',
  'تکمیل شده',
  'لغو شده',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentType: ParentType;
  parentId?: string | null;
  description: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  parentType: ParentType;
  shortDescription: string;
  fullDescription: string;
  images: string[];
  contents: string[];
  dimensions: string;
  weight?: string;
  packagingMaterial?: string;
  customizationOptions?: string[];
  minOrder: number;
  stockStatus: StockStatus;
  priceToman: number | null;
  pricingMode: PricingMode;
  isFeatured: boolean;
  isPublished: boolean;
  model3dPreset: ParentType;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderRecord {
  id: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  organization?: string;
  packageType: string;
  productId?: string | null;
  productName?: string | null;
  quantity: number;
  neededDate: string;
  budgetRange?: string;
  desiredContents?: string;
  finishPreference?: string;
  notes?: string;
  status: OrderStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderTrackingRecord {
  trackingCode: string;
  phoneHash: string;
  packageType: string;
  quantity: number;
  neededDate: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  categoryLabel: string;
  imageUrl: string;
  clientName?: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string;
}

export interface Testimonial {
  id: string;
  authorName: string;
  role: string;
  organization: string;
  quote: string;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string;
}

export interface SiteContentSection {
  sectionKey: string;
  title?: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  updatedAt?: string;
}

export interface ProductFilters {
  parentType?: 'all' | ParentType;
  categoryId?: string;
  search?: string;
  featuredOnly?: boolean;
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: 'featured' | 'newest' | 'price_asc' | 'price_desc' | 'min_order_asc';
}
