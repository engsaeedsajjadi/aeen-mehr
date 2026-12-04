'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Database,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderTree,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquareQuote,
  Moon,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useAppContext } from './Providers';
import {
  buildOrdersCsv,
  computeDashboardStats,
  formatFaNumber,
  formatToman,
} from '@/lib/domain';
import {
  deleteCategoryAdmin,
  deleteGalleryItemAdmin,
  deleteProductAdmin,
  deleteTestimonialAdmin,
  fetchAdminCategories,
  fetchAdminGallery,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminTestimonials,
  fetchSiteContent,
  saveCategoryAdmin,
  saveGalleryItemAdmin,
  saveProductAdmin,
  saveSiteContentAdmin,
  saveTestimonialAdmin,
  seedInitialFirestoreDatabase,
  updateOrderAdmin,
} from '@/lib/firestore-service';
import { ASSET_IMAGES, SEED_SITE_CONTENT } from '@/lib/seed-data';
import {
  Category,
  GalleryItem,
  ORDER_STATUSES,
  OrderRecord,
  OrderStatus,
  ParentType,
  PricingMode,
  Product,
  SiteContentSection,
  StockStatus,
  Testimonial,
} from '@/lib/types';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'cms';

const PRESET_IMAGE_OPTIONS = [
  { label: 'تصویر اصلی مجموعه پک‌ها', url: ASSET_IMAGES.hero },
  { label: 'پک ترحیم و یادبود', url: ASSET_IMAGES.memorialCat },
  { label: 'پک یادبود سلطنتی عقیق', url: ASSET_IMAGES.royalKhatm },
  { label: 'پک همایش و سازمانی', url: ASSET_IMAGES.conferenceCat },
  { label: 'پک مدیریتی اجلاس', url: ASSET_IMAGES.summitVip },
  { label: 'گالری رویداد سازمانی', url: ASSET_IMAGES.galleryEvent },
];

const STOCK_LABELS: Record<StockStatus, string> = {
  available: 'موجود و آماده ثبت سفارش',
  custom_order: 'تولید اختصاصی بر اساس سفارش',
  limited: 'موجودی محدود',
  out_of_stock: 'ناموجود موقت',
};

function getStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'جدید':
      return 'bg-[#C6A56B]/20 text-[#8A6D36] dark:text-[#E5C68D] border-[#C6A56B]/40';
    case 'در حال بررسی':
      return 'bg-sky-500/10 text-sky-800 dark:text-sky-300 border-sky-500/30';
    case 'پیش‌فاکتور ارسال شده':
      return 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30';
    case 'تأیید سفارش':
      return 'bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border-indigo-500/30';
    case 'در حال آماده‌سازی':
      return 'bg-purple-500/10 text-purple-800 dark:text-purple-300 border-purple-500/30';
    case 'تکمیل شده':
      return 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30';
    case 'لغو شده':
      return 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border-rose-500/30';
    default:
      return 'bg-[#EAE7E0] text-[#292929] border-[#292929]/15';
  }
}

function formatDateFa(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function AdminDashboardClient() {
  const {
    user,
    isAdmin,
    authLoading,
    signInWithGoogle,
    signOutUser,
    theme,
    toggleTheme,
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [siteContent, setSiteContent] = useState<Record<string, SiteContentSection>>(
    SEED_SITE_CONTENT
  );

  // Filters
  const [productSearch, setProductSearch] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState<'all' | ParentType>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');

  // Modals
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [orderDraftStatus, setOrderDraftStatus] = useState<OrderStatus>('جدید');
  const [orderDraftNotes, setOrderDraftNotes] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);

  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [savingGallery, setSavingGallery] = useState(false);

  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'product' | 'category' | 'gallery' | 'testimonial';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [savingCmsKey, setSavingCmsKey] = useState<string | null>(null);

  // Product Form State
  const [pSku, setPSku] = useState('');
  const [pName, setPName] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pCategoryId, setPCategoryId] = useState('');
  const [pShortDesc, setPShortDesc] = useState('');
  const [pFullDesc, setPFullDesc] = useState('');
  const [pImagesText, setPImagesText] = useState<string>(ASSET_IMAGES.royalKhatm);
  const [pContentsText, setPContentsText] = useState('');
  const [pDimensions, setPDimensions] = useState('۳۰ × ۲۲ × ۹ سانتی‌متر');
  const [pWeight, setPWeight] = useState('');
  const [pMaterial, setPMaterial] = useState('');
  const [pCustomOptsText, setPCustomOptsText] = useState('');
  const [pMinOrder, setPMinOrder] = useState('25');
  const [pStockStatus, setPStockStatus] = useState<StockStatus>('available');
  const [pPricingMode, setPPricingMode] = useState<PricingMode>('inquiry');
  const [pPriceToman, setPPriceToman] = useState('');
  const [pModelPreset, setPModelPreset] = useState<ParentType>('memorial');
  const [pIsFeatured, setPIsFeatured] = useState(false);
  const [pIsPublished, setPIsPublished] = useState(true);

  // Category Form State
  const [cName, setCName] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cParentType, setCParentType] = useState<ParentType>('memorial');
  const [cDescription, setCDescription] = useState('');
  const [cImageUrl, setCImageUrl] = useState<string>(ASSET_IMAGES.memorialCat);
  const [cDisplayOrder, setCDisplayOrder] = useState('1');
  const [cIsActive, setCIsActive] = useState(true);

  // Gallery Form State
  const [gTitle, setGTitle] = useState('');
  const [gCategoryLabel, setGCategoryLabel] = useState('پک همایش و سازمانی');
  const [gImageUrl, setGImageUrl] = useState<string>(ASSET_IMAGES.galleryEvent);
  const [gClientName, setGClientName] = useState('');
  const [gDisplayOrder, setGDisplayOrder] = useState('1');
  const [gIsPublished, setGIsPublished] = useState(true);

  // Testimonial Form State
  const [tAuthorName, setTAuthorName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tOrganization, setTOrganization] = useState('');
  const [tQuote, setTQuote] = useState('');
  const [tDisplayOrder, setTDisplayOrder] = useState('1');
  const [tIsPublished, setTIsPublished] = useState(true);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [cats, prods, ords, gal, tests, content] = await Promise.all([
        fetchAdminCategories(),
        fetchAdminProducts(),
        fetchAdminOrders(),
        fetchAdminGallery(),
        fetchAdminTestimonials(),
        fetchSiteContent(),
      ]);
      setCategories(cats);
      setProducts(prods);
      setOrders(ords);
      setGallery(gal);
      setTestimonials(tests);
      setSiteContent(content);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'خطا در دریافت اطلاعات از پایگاه داده.';
      showToast('error', message);
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (!isAdmin) return;
    const timer = window.setTimeout(() => {
      void loadAllAdminData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isAdmin, loadAllAdminData]);

  const handleSignIn = async () => {
    setAuthSubmitting(true);
    setFeedback(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'ورود با حساب گوگل انجام نشد.';
      showToast('error', msg);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const res = await seedInitialFirestoreDatabase();
      await loadAllAdminData();
      showToast(
        'success',
        `پایگاه داده با موفقیت همگام‌سازی شد (${formatFaNumber(res.seededCategories)} دسته‌بندی و ${formatFaNumber(res.seededProducts)} محصول اولیه).`
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'خطا در ثبت داده‌های اولیه.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const stats = useMemo(
    () => computeDashboardStats(products, categories, orders),
    [products, categories, orders]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productTypeFilter !== 'all' && p.parentType !== productTypeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productTypeFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.trackingCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        (o.organization ?? '').toLowerCase().includes(q) ||
        o.packageType.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const handleExportOrdersCsv = () => {
    const csv = buildOrdersCsv(filteredOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `ayinmehr-orders-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('success', 'فایل خروجی اکسل سفارش‌ها آماده و دانلود شد.');
  };

  const openOrderModal = (order: OrderRecord) => {
    setSelectedOrder(order);
    setOrderDraftStatus(order.status);
    setOrderDraftNotes(order.internalNotes ?? '');
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSavingOrder(true);
    try {
      await updateOrderAdmin(
        selectedOrder.id,
        selectedOrder.trackingCode,
        orderDraftStatus,
        orderDraftNotes
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? { ...o, status: orderDraftStatus, internalNotes: orderDraftNotes }
            : o
        )
      );
      setSelectedOrder(null);
      showToast('success', 'وضعیت و یادداشت سفارش با موفقیت به‌روزرسانی شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'به‌روزرسانی سفارش با خطا مواجه شد.'
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // Product CRUD
  const openAddProduct = () => {
    setEditingProduct(null);
    setPSku(`AYN-${Math.floor(100 + Math.random() * 900)}`);
    setPName('');
    setPSlug(`pack-${Date.now().toString().slice(-5)}`);
    setPCategoryId(categories[0]?.id ?? '');
    setPShortDesc('');
    setPFullDesc('');
    setPImagesText(ASSET_IMAGES.royalKhatm);
    setPContentsText('');
    setPDimensions('۳۰ × ۲۲ × ۹ سانتی‌متر');
    setPWeight('۱٬۰۰۰ گرم');
    setPMaterial('هاردباکس مقوای سخت با روکش کتان');
    setPCustomOptsText('چاپ طلاکوب لوگو یا نام مراسم\nکارت پیام اختصاصی');
    setPMinOrder('25');
    setPStockStatus('available');
    setPPricingMode('inquiry');
    setPPriceToman('');
    setPModelPreset(categories[0]?.parentType ?? 'memorial');
    setPIsFeatured(false);
    setPIsPublished(true);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setPSku(product.sku);
    setPName(product.name);
    setPSlug(product.slug);
    setPCategoryId(product.categoryId);
    setPShortDesc(product.shortDescription);
    setPFullDesc(product.fullDescription);
    setPImagesText(product.images.join('\n'));
    setPContentsText(product.contents.join('\n'));
    setPDimensions(product.dimensions);
    setPWeight(product.weight ?? '');
    setPMaterial(product.packagingMaterial ?? '');
    setPCustomOptsText((product.customizationOptions ?? []).join('\n'));
    setPMinOrder(String(product.minOrder));
    setPStockStatus(product.stockStatus);
    setPPricingMode(product.pricingMode);
    setPPriceToman(product.priceToman != null ? String(product.priceToman) : '');
    setPModelPreset(product.model3dPreset);
    setPIsFeatured(product.isFeatured);
    setPIsPublished(product.isPublished);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCat = categories.find((c) => c.id === pCategoryId);
    if (!matchedCat) {
      showToast('error', 'لطفاً ابتدا دسته‌بندی محصول را انتخاب کنید.');
      return;
    }
    setSavingProduct(true);
    try {
      const images = pImagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const contents = pContentsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const customizationOptions = pCustomOptsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const parsedPrice =
        pPricingMode === 'fixed' && pPriceToman.trim() !== ''
          ? Number(pPriceToman)
          : pPriceToman.trim() !== ''
          ? Number(pPriceToman)
          : null;

      await saveProductAdmin(editingProduct?.id ?? null, {
        sku: pSku.trim(),
        name: pName.trim(),
        slug: pSlug.trim(),
        categoryId: matchedCat.id,
        categoryName: matchedCat.name,
        parentType: matchedCat.parentType,
        shortDescription: pShortDesc.trim(),
        fullDescription: pFullDesc.trim(),
        images: images.length ? images : [ASSET_IMAGES.royalKhatm],
        contents,
        dimensions: pDimensions.trim(),
        weight: pWeight.trim(),
        packagingMaterial: pMaterial.trim(),
        customizationOptions,
        minOrder: Number(pMinOrder) || 1,
        stockStatus: pStockStatus,
        priceToman: Number.isFinite(parsedPrice) ? parsedPrice : null,
        pricingMode: pPricingMode,
        isFeatured: pIsFeatured,
        isPublished: pIsPublished,
        model3dPreset: pModelPreset,
      });
      setProductModalOpen(false);
      await loadAllAdminData();
      showToast('success', 'اطلاعات محصول با موفقیت ذخیره شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'ذخیره محصول با خطا مواجه شد. ورودی‌ها را بررسی کنید.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleQuickToggleProduct = async (
    product: Product,
    field: 'isFeatured' | 'isPublished'
  ) => {
    try {
      await saveProductAdmin(product.id, {
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        categoryId: product.categoryId,
        categoryName: product.categoryName,
        parentType: product.parentType,
        shortDescription: product.shortDescription,
        fullDescription: product.fullDescription,
        images: product.images,
        contents: product.contents,
        dimensions: product.dimensions,
        weight: product.weight ?? '',
        packagingMaterial: product.packagingMaterial ?? '',
        customizationOptions: product.customizationOptions ?? [],
        minOrder: product.minOrder,
        stockStatus: product.stockStatus,
        priceToman: product.priceToman,
        pricingMode: product.pricingMode,
        isFeatured: field === 'isFeatured' ? !product.isFeatured : product.isFeatured,
        isPublished: field === 'isPublished' ? !product.isPublished : product.isPublished,
        model3dPreset: product.model3dPreset,
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [field]: !p[field] } : p))
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'تغییر وضعیت محصول انجام نشد.'
      );
    }
  };

  // Category CRUD
  const openAddCategory = () => {
    setEditingCategory(null);
    setCName('');
    setCSlug(`cat-${Date.now().toString().slice(-5)}`);
    setCParentType('memorial');
    setCDescription('');
    setCImageUrl(ASSET_IMAGES.memorialCat);
    setCDisplayOrder(String(categories.length + 1));
    setCIsActive(true);
    setCategoryModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCName(cat.name);
    setCSlug(cat.slug);
    setCParentType(cat.parentType);
    setCDescription(cat.description);
    setCImageUrl(cat.imageUrl);
    setCDisplayOrder(String(cat.displayOrder));
    setCIsActive(cat.isActive);
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCategory(true);
    try {
      await saveCategoryAdmin(editingCategory?.id ?? null, {
        name: cName.trim(),
        slug: cSlug.trim(),
        parentType: cParentType,
        parentId: null,
        description: cDescription.trim(),
        imageUrl: cImageUrl.trim() || ASSET_IMAGES.memorialCat,
        displayOrder: Number(cDisplayOrder) || 0,
        isActive: cIsActive,
      });
      setCategoryModalOpen(false);
      await loadAllAdminData();
      showToast('success', 'دسته‌بندی با موفقیت ذخیره شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'ذخیره دسته‌بندی انجام نشد.'
      );
    } finally {
      setSavingCategory(false);
    }
  };

  // Gallery CRUD
  const openAddGallery = () => {
    setEditingGallery(null);
    setGTitle('');
    setGCategoryLabel('پک همایش و سازمانی');
    setGImageUrl(ASSET_IMAGES.galleryEvent);
    setGClientName('');
    setGDisplayOrder(String(gallery.length + 1));
    setGIsPublished(true);
    setGalleryModalOpen(true);
  };

  const openEditGallery = (item: GalleryItem) => {
    setEditingGallery(item);
    setGTitle(item.title);
    setGCategoryLabel(item.categoryLabel);
    setGImageUrl(item.imageUrl);
    setGClientName(item.clientName ?? '');
    setGDisplayOrder(String(item.displayOrder));
    setGIsPublished(item.isPublished);
    setGalleryModalOpen(true);
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGallery(true);
    try {
      await saveGalleryItemAdmin(editingGallery?.id ?? null, {
        title: gTitle.trim(),
        categoryLabel: gCategoryLabel.trim(),
        imageUrl: gImageUrl.trim() || ASSET_IMAGES.galleryEvent,
        clientName: gClientName.trim(),
        displayOrder: Number(gDisplayOrder) || 0,
        isPublished: gIsPublished,
      });
      setGalleryModalOpen(false);
      await loadAllAdminData();
      showToast('success', 'آیتم گالری با موفقیت ذخیره شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'ذخیره آیتم گالری با خطا مواجه شد.'
      );
    } finally {
      setSavingGallery(false);
    }
  };

  // Testimonial CRUD
  const openAddTestimonial = () => {
    setEditingTestimonial(null);
    setTAuthorName('');
    setTRole('');
    setTOrganization('');
    setTQuote('');
    setTDisplayOrder(String(testimonials.length + 1));
    setTIsPublished(true);
    setTestimonialModalOpen(true);
  };

  const openEditTestimonial = (item: Testimonial) => {
    setEditingTestimonial(item);
    setTAuthorName(item.authorName);
    setTRole(item.role);
    setTOrganization(item.organization);
    setTQuote(item.quote);
    setTDisplayOrder(String(item.displayOrder));
    setTIsPublished(item.isPublished);
    setTestimonialModalOpen(true);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTestimonial(true);
    try {
      await saveTestimonialAdmin(editingTestimonial?.id ?? null, {
        authorName: tAuthorName.trim(),
        role: tRole.trim(),
        organization: tOrganization.trim(),
        quote: tQuote.trim(),
        displayOrder: Number(tDisplayOrder) || 0,
        isPublished: tIsPublished,
      });
      setTestimonialModalOpen(false);
      await loadAllAdminData();
      showToast('success', 'نظر مشتری با موفقیت ذخیره شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'ذخیره نظر مشتری انجام نشد.'
      );
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      if (confirmDelete.kind === 'product') {
        await deleteProductAdmin(confirmDelete.id);
      } else if (confirmDelete.kind === 'category') {
        await deleteCategoryAdmin(confirmDelete.id);
      } else if (confirmDelete.kind === 'gallery') {
        await deleteGalleryItemAdmin(confirmDelete.id);
      } else if (confirmDelete.kind === 'testimonial') {
        await deleteTestimonialAdmin(confirmDelete.id);
      }
      setConfirmDelete(null);
      await loadAllAdminData();
      showToast('success', 'مورد انتخاب‌شده با موفقیت حذف شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'حذف با خطا مواجه شد.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveCmsSection = async (sectionKey: string) => {
    const sec = siteContent[sectionKey];
    if (!sec) return;
    setSavingCmsKey(sectionKey);
    try {
      await saveSiteContentAdmin(sec);
      showToast('success', 'بخش محتوای سایت با موفقیت به‌روزرسانی شد.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'ذخیره محتوای سایت انجام نشد.'
      );
    } finally {
      setSavingCmsKey(null);
    }
  };

  const updateSiteField = (
    sectionKey: string,
    field: keyof SiteContentSection,
    value: string
  ) => {
    setSiteContent((prev) => ({
      ...prev,
      [sectionKey]: {
        ...(prev[sectionKey] ?? { sectionKey }),
        sectionKey,
        [field]: value,
      },
    }));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] dark:bg-[#161513] flex items-center justify-center p-6">
        <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] px-8 py-10 text-center shadow-sm">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#C6A56B] border-t-transparent" />
          <p className="text-sm font-medium text-[#292929] dark:text-[#F3EFE6]">
            در حال بررسی نشست امنیتی پنل مدیریت...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] dark:bg-[#161513] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              className="text-xl font-bold text-[#292929] dark:text-[#F3EFE6]"
            >
              آیین‌مهر
            </Link>
            <span className="text-xs font-medium text-[#C6A56B]">
              پنل مدیریت سازمانی
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#292929] dark:text-[#F3EFE6] mb-3">
            ورود به پیشخوان مدیریت
          </h1>
          <p className="text-sm leading-relaxed text-[#292929]/70 dark:text-[#F3EFE6]/70 mb-6">
            برای مدیریت محصولات، دسته‌بندی‌ها، سفارش‌های مشتریان و محتوای وب‌سایت، با حساب مدیر مجاز گوگل وارد شوید.
          </p>

          {feedback && (
            <div
              className={`mb-5 rounded-xl border p-3.5 text-xs ${
                feedback.type === 'error'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={authSubmitting}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-3.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19] transition-colors hover:bg-[#3a3a3a] dark:hover:bg-[#d4b475] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {authSubmitting ? 'در حال اتصال به گوگل...' : 'ورود با حساب گوگل'}
          </button>

          <div className="mt-6 border-t border-[#292929]/10 dark:border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#292929]/70 dark:text-[#F3EFE6]/70 hover:text-[#C6A56B]"
            >
              بازگشت به صفحه اصلی وب‌سایت
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] dark:bg-[#161513] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/20 bg-white dark:bg-[#201E1B] p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#292929] dark:text-[#F3EFE6] mb-2">
            عدم دسترسی به پنل مدیریت
          </h1>
          <p className="text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70 mb-2">
            حساب فعلی شما مجوز مدیریت وب‌سایت آیین‌مهر را ندارد.
          </p>
          <p className="mb-6 font-mono text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60" dir="ltr">
            {user.email}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={signOutUser}
              className="flex-1 rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2.5 text-sm font-medium text-[#292929] dark:text-[#F3EFE6] hover:bg-[#EAE7E0] dark:hover:bg-white/5"
            >
              خروج از حساب
            </button>
            <Link
              href="/"
              className="flex-1 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
            >
              بازگشت به سایت
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const maxMonthlyTotal = Math.max(
    1,
    ...stats.monthlySeries.map((m) => m.total)
  );

  return (
    <div className="min-h-screen bg-[#F8F6F1] dark:bg-[#161513] text-[#292929] dark:text-[#F3EFE6]">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#292929]/10 dark:border-white/10 bg-[#F8F6F1]/95 dark:bg-[#161513]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-lg font-bold text-[#292929] dark:text-[#F3EFE6] whitespace-nowrap"
            >
              آیین‌مهر
            </Link>
            <span className="hidden sm:inline-block text-xs font-medium text-[#C6A56B]">
              پیشخوان مدیریت سازمانی
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className="hidden md:inline-block font-mono text-xs text-[#292929]/65 dark:text-[#F3EFE6]/65"
              dir="ltr"
            >
              {user.email}
            </span>
            <button
              type="button"
              onClick={loadAllAdminData}
              disabled={loadingData}
              aria-label="به‌روزرسانی داده‌ها"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#292929]/15 dark:border-white/15 px-3 text-xs font-medium hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">به‌روزرسانی</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تغییر تم روشن و تیره"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#292929]/15 dark:border-white/15 hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg border border-[#292929]/15 dark:border-white/15 px-3 text-xs font-medium hover:bg-[#EAE7E0] dark:hover:bg-[#201E1B]"
            >
              نمایش سایت
            </Link>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-3 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="بستن اعلان"
              className="p-1 opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Seed Banner if Firestore empty */}
        {!loadingData && (categories.length === 0 || products.length === 0) && (
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#C6A56B]/40 bg-[#C6A56B]/10 p-5">
            <div>
              <h2 className="text-base font-bold text-[#292929] dark:text-[#F3EFE6]">
                پایگاه داده ابری هنوز داده‌های اولیه ندارد
              </h2>
              <p className="mt-1 text-xs text-[#292929]/75 dark:text-[#F3EFE6]/75">
                با یک کلیک می‌توانید ۱۳ دسته‌بندی ترحیم و همایش، ۸ محصول ممتاز، گالری نمونه کارها و نظرات مشتریان را در Firestore بارگذاری کنید.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19] disabled:opacity-60"
            >
              <Database className="h-4 w-4" />
              {seeding ? 'در حال بارگذاری...' : 'بارگذاری داده‌های اولیه کاتالوگ'}
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-[#292929]/10 dark:border-white/10 pb-3">
          {(
            [
              { id: 'overview', label: 'داشبورد', icon: LayoutDashboard },
              {
                id: 'products',
                label: `محصولات (${formatFaNumber(products.length)})`,
                icon: Package,
              },
              {
                id: 'categories',
                label: `دسته‌بندی‌ها (${formatFaNumber(categories.length)})`,
                icon: FolderTree,
              },
              {
                id: 'orders',
                label: `سفارش‌ها و استعلام (${formatFaNumber(orders.length)})`,
                icon: ClipboardList,
              },
              { id: 'cms', label: 'محتوای سایت و گالری', icon: FileText },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#292929] dark:bg-[#C6A56B] text-[#F8F6F1] dark:text-[#1E1C19]'
                    : 'bg-white dark:bg-[#201E1B] border border-[#292929]/10 dark:border-white/10 text-[#292929]/80 dark:text-[#F3EFE6]/80 hover:border-[#C6A56B]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
                <p className="text-xs font-medium text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  تعداد کل محصولات
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-[#292929] dark:text-[#F3EFE6]">
                  {formatFaNumber(stats.totalProducts)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
                <p className="text-xs font-medium text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  تعداد دسته‌بندی‌ها
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-[#292929] dark:text-[#F3EFE6]">
                  {formatFaNumber(stats.totalCategories)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#C6A56B]/30 bg-white dark:bg-[#201E1B] p-6">
                <p className="text-xs font-medium text-[#C6A56B]">
                  استعلام‌ها و سفارش‌های جدید
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-[#C6A56B]">
                  {formatFaNumber(stats.newInquiriesCount)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
                <p className="text-xs font-medium text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  سفارش‌های در حال انجام
                </p>
                <p className="mt-2 text-3xl font-bold tabular-nums text-[#292929] dark:text-[#F3EFE6]">
                  {formatFaNumber(stats.activeOrdersCount)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Monthly Chart */}
              <div className="lg:col-span-7 rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold">روند ماهانه سفارش‌ها و استعلام‌ها</h2>
                    <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                      مقایسه کل درخواست‌های ثبت‌شده و سفارش‌های تکمیل‌شده
                    </p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-[#C6A56B]" />
                </div>

                {stats.monthlySeries.length === 0 ? (
                  <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#292929]/15 dark:border-white/15 text-sm text-[#292929]/60 dark:text-[#F3EFE6]/60">
                    هنوز سفارشی برای نمایش نمودار ثبت نشده است.
                  </div>
                ) : (
                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox="0 0 560 220"
                      className="h-52 w-full min-w-[380px]"
                      role="img"
                      aria-label="نمودار ماهانه سفارش‌ها"
                    >
                      {stats.monthlySeries.map((item, idx) => {
                        const slotW = 520 / stats.monthlySeries.length;
                        const xBase = 24 + idx * slotW + slotW * 0.2;
                        const barW = Math.min(28, slotW * 0.25);
                        const totalH = (item.total / maxMonthlyTotal) * 140;
                        const completedH = (item.completed / maxMonthlyTotal) * 140;
                        return (
                          <g key={item.label}>
                            <rect
                              x={xBase}
                              y={170 - totalH}
                              width={barW}
                              height={Math.max(4, totalH)}
                              rx={4}
                              fill="#C6A56B"
                            />
                            <rect
                              x={xBase + barW + 6}
                              y={170 - completedH}
                              width={barW}
                              height={Math.max(4, completedH)}
                              rx={4}
                              fill="#292929"
                            />
                            <text
                              x={xBase + barW}
                              y={196}
                              textAnchor="middle"
                              fontSize="11"
                              fill="currentColor"
                              opacity="0.7"
                            >
                              {item.label}
                            </text>
                            <text
                              x={xBase + barW / 2}
                              y={162 - totalH}
                              textAnchor="middle"
                              fontSize="11"
                              fill="currentColor"
                            >
                              {formatFaNumber(item.total)}
                            </text>
                          </g>
                        );
                      })}
                      <line
                        x1="16"
                        y1="170"
                        x2="544"
                        y2="170"
                        stroke="currentColor"
                        strokeOpacity="0.15"
                      />
                    </svg>
                    <div className="mt-2 flex items-center gap-6 text-xs text-[#292929]/70 dark:text-[#F3EFE6]/70">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#C6A56B]" />
                        کل ثبت‌شده
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#292929] dark:bg-[#F3EFE6]/70" />
                        تکمیل‌شده
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Status Breakdown */}
              <div className="lg:col-span-5 rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
                <h2 className="mb-4 text-base font-bold">تفکیک وضعیت سفارش‌ها</h2>
                <div className="space-y-3">
                  {ORDER_STATUSES.map((status) => {
                    const count = stats.statusCounts[status] ?? 0;
                    const pct =
                      stats.totalOrdersCount > 0
                        ? Math.round((count / stats.totalOrdersCount) * 100)
                        : 0;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium">{status}</span>
                          <span className="tabular-nums text-[#292929]/70 dark:text-[#F3EFE6]/70">
                            {formatFaNumber(count)} ({formatFaNumber(pct)}٪)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE7E0] dark:bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#C6A56B]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Latest Orders Preview */}
            <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-bold">آخرین درخواست‌های ثبت‌شده</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#C6A56B] hover:underline"
                >
                  مشاهده همه سفارش‌ها
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  تاکنون سفارشی ثبت نشده است.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead>
                      <tr className="border-b border-[#292929]/10 dark:border-white/10 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                        <th className="py-3 pl-4 font-medium">کد پیگیری</th>
                        <th className="py-3 pl-4 font-medium">مشتری / سازمان</th>
                        <th className="py-3 pl-4 font-medium">نوع پک</th>
                        <th className="py-3 pl-4 font-medium">تعداد</th>
                        <th className="py-3 pl-4 font-medium">وضعیت</th>
                        <th className="py-3 font-medium">عملیات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292929]/5 dark:divide-white/5">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id}>
                          <td className="py-3 pl-4 font-mono text-xs" dir="ltr">
                            {order.trackingCode}
                          </td>
                          <td className="py-3 pl-4">
                            <div className="font-medium">{order.customerName}</div>
                            {order.organization && (
                              <div className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                                {order.organization}
                              </div>
                            )}
                          </td>
                          <td className="py-3 pl-4 text-xs">{order.packageType}</td>
                          <td className="py-3 pl-4 tabular-nums">
                            {formatFaNumber(order.quantity)}
                          </td>
                          <td className="py-3 pl-4">
                            <span
                              className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClasses(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() => openOrderModal(order)}
                              className="text-xs font-semibold text-[#C6A56B] hover:underline"
                            >
                              بررسی و تغییر وضعیت
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#292929]/45 dark:text-[#F3EFE6]/45" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="جستجوی نام، کد یا دسته‌بندی..."
                    className="w-64 rounded-xl border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#201E1B] py-2 pr-9 pl-3 text-sm outline-none focus:border-[#C6A56B]"
                  />
                </div>
                <select
                  value={productTypeFilter}
                  onChange={(e) =>
                    setProductTypeFilter(e.target.value as 'all' | ParentType)
                  }
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#201E1B] px-3 py-2 text-sm outline-none focus:border-[#C6A56B]"
                >
                  <option value="all">همه دسته‌های اصلی</option>
                  <option value="memorial">پک‌های ترحیم و یادبود</option>
                  <option value="conference">پک‌های همایش و سازمانی</option>
                </select>
              </div>

              <button
                type="button"
                onClick={openAddProduct}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
              >
                <Plus className="h-4 w-4" />
                افزودن محصول جدید
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="border-b border-[#292929]/10 dark:border-white/10 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                    <th className="p-4 font-medium">محصول</th>
                    <th className="p-4 font-medium">شناسه (SKU)</th>
                    <th className="p-4 font-medium">دسته‌بندی</th>
                    <th className="p-4 font-medium">قیمت / حداقل تیراژ</th>
                    <th className="p-4 font-medium">وضعیت نمایش</th>
                    <th className="p-4 font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292929]/5 dark:divide-white/5">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="p-8 text-center text-sm text-[#292929]/60 dark:text-[#F3EFE6]/60"
                      >
                        محصولی با این مشخصات یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#292929]/10">
                              <Image
                                src={product.images[0] || ASSET_IMAGES.royalKhatm}
                                alt={product.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <div className="font-semibold">{product.name}</div>
                              <div className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                                {product.parentType === 'memorial'
                                  ? 'ترحیم و یادبود'
                                  : 'همایش و سازمانی'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono text-xs" dir="ltr">
                          {product.sku}
                        </td>
                        <td className="p-4 text-xs">{product.categoryName}</td>
                        <td className="p-4 text-xs">
                          <div className="font-semibold tabular-nums">
                            {product.pricingMode === 'fixed'
                              ? formatToman(product.priceToman)
                              : 'استعلام قیمت'}
                          </div>
                          <div className="text-[#292929]/60 dark:text-[#F3EFE6]/60 tabular-nums">
                            حداقل {formatFaNumber(product.minOrder)} عدد
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickToggleProduct(product, 'isPublished')
                              }
                              className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                                product.isPublished
                                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : 'border-[#292929]/15 bg-[#EAE7E0] text-[#292929]/70 dark:bg-white/5 dark:text-[#F3EFE6]/60'
                              }`}
                            >
                              {product.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickToggleProduct(product, 'isFeatured')
                              }
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                                product.isFeatured
                                  ? 'border-[#C6A56B]/50 bg-[#C6A56B]/15 text-[#8A6D36] dark:text-[#E5C68D]'
                                  : 'border-[#292929]/15 text-[#292929]/60 dark:border-white/15 dark:text-[#F3EFE6]/60'
                              }`}
                            >
                              <Star className="h-3 w-3" />
                              {product.isFeatured ? 'منتخب' : 'عادی'}
                            </button>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/products/${product.slug}`}
                              target="_blank"
                              aria-label="مشاهده در سایت"
                              className="rounded-lg border border-[#292929]/15 dark:border-white/15 p-2 hover:bg-[#EAE7E0] dark:hover:bg-white/5"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditProduct(product)}
                              aria-label="ویرایش محصول"
                              className="rounded-lg border border-[#292929]/15 dark:border-white/15 p-2 hover:bg-[#EAE7E0] dark:hover:bg-white/5"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  kind: 'product',
                                  id: product.id,
                                  label: product.name,
                                })
                              }
                              aria-label="حذف محصول"
                              className="rounded-lg border border-rose-500/20 p-2 text-rose-600 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#292929]/70 dark:text-[#F3EFE6]/70">
                ساختار و ترتیب نمایش دسته‌بندی‌های پک ترحیم و همایش از این بخش مدیریت می‌شود.
              </p>
              <button
                type="button"
                onClick={openAddCategory}
                className="inline-flex items-center gap-2 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
              >
                <Plus className="h-4 w-4" />
                افزودن دسته‌بندی
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="border-b border-[#292929]/10 dark:border-white/10 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                    <th className="p-4 font-medium">ترتیب</th>
                    <th className="p-4 font-medium">نام دسته‌بندی</th>
                    <th className="p-4 font-medium">نامک (Slug)</th>
                    <th className="p-4 font-medium">گروه اصلی</th>
                    <th className="p-4 font-medium">وضعیت</th>
                    <th className="p-4 font-medium">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292929]/5 dark:divide-white/5">
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="p-4 tabular-nums font-semibold">
                        {formatFaNumber(cat.displayOrder)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#292929]/10">
                            <Image
                              src={cat.imageUrl || ASSET_IMAGES.memorialCat}
                              alt={cat.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div>
                            <div className="font-semibold">{cat.name}</div>
                            <div className="max-w-xs truncate text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                              {cat.description}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs" dir="ltr">
                        {cat.slug}
                      </td>
                      <td className="p-4 text-xs">
                        {cat.parentType === 'memorial'
                          ? 'پک‌های ترحیم و یادبود'
                          : 'پک‌های همایش و سازمانی'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-medium ${
                            cat.isActive
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-[#292929]/15 bg-[#EAE7E0] text-[#292929]/60'
                          }`}
                        >
                          {cat.isActive ? 'فعال' : 'غیرفعال'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditCategory(cat)}
                            aria-label="ویرایش دسته‌بندی"
                            className="rounded-lg border border-[#292929]/15 dark:border-white/15 p-2 hover:bg-[#EAE7E0] dark:hover:bg-white/5"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                kind: 'category',
                                id: cat.id,
                                label: cat.name,
                              })
                            }
                            aria-label="حذف دسته‌بندی"
                            className="rounded-lg border border-rose-500/20 p-2 text-rose-600 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#292929]/45 dark:text-[#F3EFE6]/45" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="جستجوی کد پیگیری، نام، موبایل..."
                    className="w-64 rounded-xl border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#201E1B] py-2 pr-9 pl-3 text-sm outline-none focus:border-[#C6A56B]"
                  />
                </div>
                <select
                  value={orderStatusFilter}
                  onChange={(e) =>
                    setOrderStatusFilter(e.target.value as 'all' | OrderStatus)
                  }
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#201E1B] px-3 py-2 text-sm outline-none focus:border-[#C6A56B]"
                >
                  <option value="all">همه وضعیت‌ها</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleExportOrdersCsv}
                disabled={filteredOrders.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#292929]/15 dark:border-white/15 bg-white dark:bg-[#201E1B] px-4 py-2.5 text-sm font-semibold hover:border-[#C6A56B] disabled:opacity-50"
              >
                <Download className="h-4 w-4 text-[#C6A56B]" />
                خروجی اکسل (CSV)
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="border-b border-[#292929]/10 dark:border-white/10 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                    <th className="p-4 font-medium">کد پیگیری</th>
                    <th className="p-4 font-medium">نام و سازمان</th>
                    <th className="p-4 font-medium">تماس</th>
                    <th className="p-4 font-medium">پک درخواستی</th>
                    <th className="p-4 font-medium">تعداد / تاریخ نیاز</th>
                    <th className="p-4 font-medium">وضعیت</th>
                    <th className="p-4 font-medium">مدیریت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292929]/5 dark:divide-white/5">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-sm text-[#292929]/60 dark:text-[#F3EFE6]/60"
                      >
                        سفارشی برای نمایش وجود ندارد.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="p-4">
                          <div className="font-mono text-xs font-semibold" dir="ltr">
                            {order.trackingCode}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#292929]/55 dark:text-[#F3EFE6]/55">
                            {formatDateFa(order.createdAt)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold">{order.customerName}</div>
                          {order.organization && (
                            <div className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                              {order.organization}
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-mono text-xs" dir="ltr">
                          {order.phone}
                        </td>
                        <td className="p-4 text-xs">
                          <div className="font-medium">{order.packageType}</div>
                          {order.budgetRange && (
                            <div className="text-[#292929]/60 dark:text-[#F3EFE6]/60">
                              بودجه: {order.budgetRange}
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-xs">
                          <div className="font-semibold tabular-nums">
                            {formatFaNumber(order.quantity)} عدد
                          </div>
                          <div className="text-[#292929]/60 dark:text-[#F3EFE6]/60">
                            {order.neededDate}
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-medium ${getStatusBadgeClasses(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <button
                            type="button"
                            onClick={() => openOrderModal(order)}
                            className="rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-3 py-1.5 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                          >
                            جزئیات و تغییر وضعیت
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CMS */}
        {activeTab === 'cms' && (
          <div className="space-y-10">
            {/* Site Text Sections */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold">مدیریت محتوای متنی و اطلاعات تماس</h2>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Hero */}
                <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 space-y-4">
                  <h3 className="font-bold">بخش معرفی اصلی (Hero)</h3>
                  <div>
                    <label className="mb-1 block text-xs font-medium">تیتر اصلی</label>
                    <input
                      type="text"
                      value={siteContent.hero?.title ?? ''}
                      onChange={(e) => updateSiteField('hero', 'title', e.target.value)}
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">زیرعنوان</label>
                    <textarea
                      rows={3}
                      value={siteContent.hero?.subtitle ?? ''}
                      onChange={(e) =>
                        updateSiteField('hero', 'subtitle', e.target.value)
                      }
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveCmsSection('hero')}
                    disabled={savingCmsKey === 'hero'}
                    className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                  >
                    {savingCmsKey === 'hero' ? 'در حال ذخیره...' : 'ذخیره بخش Hero'}
                  </button>
                </div>

                {/* About */}
                <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 space-y-4">
                  <h3 className="font-bold">درباره مجموعه</h3>
                  <div>
                    <label className="mb-1 block text-xs font-medium">عنوان</label>
                    <input
                      type="text"
                      value={siteContent.about?.title ?? ''}
                      onChange={(e) => updateSiteField('about', 'title', e.target.value)}
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">متن معرفی</label>
                    <textarea
                      rows={3}
                      value={siteContent.about?.body ?? ''}
                      onChange={(e) => updateSiteField('about', 'body', e.target.value)}
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveCmsSection('about')}
                    disabled={savingCmsKey === 'about'}
                    className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                  >
                    {savingCmsKey === 'about' ? 'در حال ذخیره...' : 'ذخیره درباره ما'}
                  </button>
                </div>

                {/* Contact */}
                <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 space-y-4">
                  <h3 className="font-bold">اطلاعات تماس و نشانی</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium">تلفن</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={siteContent.contact?.phone ?? ''}
                        onChange={(e) =>
                          updateSiteField('contact', 'phone', e.target.value)
                        }
                        className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">واتساپ (با ۹۸)</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={siteContent.contact?.whatsapp ?? ''}
                        onChange={(e) =>
                          updateSiteField('contact', 'whatsapp', e.target.value)
                        }
                        className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">ایمیل</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={siteContent.contact?.email ?? ''}
                      onChange={(e) =>
                        updateSiteField('contact', 'email', e.target.value)
                      }
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">آدرس مجموعه</label>
                    <input
                      type="text"
                      value={siteContent.contact?.address ?? ''}
                      onChange={(e) =>
                        updateSiteField('contact', 'address', e.target.value)
                      }
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveCmsSection('contact')}
                    disabled={savingCmsKey === 'contact'}
                    className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                  >
                    {savingCmsKey === 'contact' ? 'در حال ذخیره...' : 'ذخیره اطلاعات تماس'}
                  </button>
                </div>

                {/* Terms */}
                <div className="rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-6 space-y-4">
                  <h3 className="font-bold">شرایط همکاری و تعهد زمان تحویل</h3>
                  <div>
                    <label className="mb-1 block text-xs font-medium">عنوان تعهدات</label>
                    <input
                      type="text"
                      value={siteContent.terms?.title ?? ''}
                      onChange={(e) => updateSiteField('terms', 'title', e.target.value)}
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">توضیحات</label>
                    <textarea
                      rows={4}
                      value={siteContent.terms?.body ?? ''}
                      onChange={(e) => updateSiteField('terms', 'body', e.target.value)}
                      className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveCmsSection('terms')}
                    disabled={savingCmsKey === 'terms'}
                    className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                  >
                    {savingCmsKey === 'terms' ? 'در حال ذخیره...' : 'ذخیره شرایط سفارش'}
                  </button>
                </div>
              </div>
            </section>

            {/* Gallery Management */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">مدیریت گالری نمونه کارها</h2>
                <button
                  type="button"
                  onClick={openAddGallery}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                >
                  <Plus className="h-4 w-4" />
                  افزودن تصویر گالری
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B]"
                  >
                    <div className="relative h-44 w-full">
                      <Image
                        src={item.imageUrl || ASSET_IMAGES.galleryEvent}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-xs text-[#C6A56B]">{item.categoryLabel}</p>
                      <h3 className="mt-1 font-semibold text-sm">{item.title}</h3>
                      {item.clientName && (
                        <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                          {item.clientName}
                        </p>
                      )}
                      <div className="mt-4 flex items-center justify-between border-t border-[#292929]/10 dark:border-white/10 pt-3">
                        <span className="text-xs">
                          {item.isPublished ? 'منتشر شده' : 'مخفی'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditGallery(item)}
                            className="rounded-lg border border-[#292929]/15 dark:border-white/15 p-1.5"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({
                                kind: 'gallery',
                                id: item.id,
                                label: item.title,
                              })
                            }
                            className="rounded-lg border border-rose-500/20 p-1.5 text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Testimonials Management */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">مدیریت نظرات مشتریان</h2>
                <button
                  type="button"
                  onClick={openAddTestimonial}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-4 py-2 text-xs font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                >
                  <Plus className="h-4 w-4" />
                  افزودن نظر مشتری
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {testimonials.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#292929]/10 dark:border-white/10 bg-white dark:bg-[#201E1B] p-5"
                  >
                    <div>
                      <MessageSquareQuote className="mb-3 h-5 w-5 text-[#C6A56B]" />
                      <p className="text-sm leading-relaxed text-[#292929]/85 dark:text-[#F3EFE6]/85">
                        «{item.quote}»
                      </p>
                    </div>
                    <div className="mt-4 border-t border-[#292929]/10 dark:border-white/10 pt-3 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold">{item.authorName}</p>
                        <p className="text-[11px] text-[#292929]/60 dark:text-[#F3EFE6]/60">
                          {item.role} — {item.organization}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditTestimonial(item)}
                          className="rounded-lg border border-[#292929]/15 dark:border-white/15 p-1.5"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'testimonial',
                              id: item.id,
                              label: item.authorName,
                            })
                          }
                          className="rounded-lg border border-rose-500/20 p-1.5 text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#201E1B] p-6 shadow-xl my-8">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <div>
                <h2 className="text-lg font-bold">پرونده سفارش و استعلام</h2>
                <p className="font-mono text-xs text-[#C6A56B]" dir="ltr">
                  {selectedOrder.trackingCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="بستن"
                className="rounded-lg p-1.5 hover:bg-[#EAE7E0] dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-3.5">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  نام متقاضی
                </p>
                <p className="mt-1 font-semibold">{selectedOrder.customerName}</p>
              </div>
              <div className="rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-3.5">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  شماره تماس
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono font-semibold" dir="ltr">
                    {selectedOrder.phone}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${selectedOrder.phone}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#292929] dark:bg-[#C6A56B] px-2.5 py-1 text-xs font-medium text-[#F8F6F1] dark:text-[#1E1C19]"
                    >
                      <Phone className="h-3 w-3" />
                      تماس
                    </a>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-3.5">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  سازمان / مجموعه
                </p>
                <p className="mt-1 font-medium">
                  {selectedOrder.organization || 'شخصی / خانواده'}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-3.5">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  نوع پک و تیراژ
                </p>
                <p className="mt-1 font-semibold">
                  {selectedOrder.packageType} —{' '}
                  <span className="tabular-nums">
                    {formatFaNumber(selectedOrder.quantity)} عدد
                  </span>
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-3.5">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  تاریخ موردنیاز
                </p>
                <p className="mt-1 font-medium">{selectedOrder.neededDate}</p>
              </div>
              <div className="rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-3.5">
                <p className="text-xs text-[#292929]/60 dark:text-[#F3EFE6]/60">
                  بودجه / سبک بسته‌بندی
                </p>
                <p className="mt-1 font-medium">
                  {selectedOrder.budgetRange || 'مشخص نشده'}{' '}
                  {selectedOrder.finishPreference
                    ? `(${selectedOrder.finishPreference})`
                    : ''}
                </p>
              </div>
            </div>

            {(selectedOrder.desiredContents || selectedOrder.notes) && (
              <div className="mt-4 space-y-2 rounded-xl bg-[#F8F6F1] dark:bg-[#161513] p-4 text-xs leading-relaxed">
                {selectedOrder.desiredContents && (
                  <p>
                    <strong className="ml-1">اقلام موردنظر:</strong>
                    {selectedOrder.desiredContents}
                  </p>
                )}
                {selectedOrder.notes && (
                  <p>
                    <strong className="ml-1">توضیحات مشتری:</strong>
                    {selectedOrder.notes}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleSaveOrder} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  تغییر وضعیت سفارش
                </label>
                <select
                  value={orderDraftStatus}
                  onChange={(e) => setOrderDraftStatus(e.target.value as OrderStatus)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2.5 text-sm outline-none focus:border-[#C6A56B]"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  یادداشت داخلی کارشناس فروش
                </label>
                <textarea
                  rows={3}
                  value={orderDraftNotes}
                  onChange={(e) => setOrderDraftNotes(e.target.value)}
                  placeholder="جزئیات پیش‌فاکتور، هماهنگی چاپ لوگو یا زمان ارسال..."
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2.5 text-sm outline-none focus:border-[#C6A56B]"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2.5 text-sm font-medium"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingOrder}
                  className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19] disabled:opacity-60"
                >
                  {savingOrder ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#201E1B] p-6 shadow-xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <h2 className="text-lg font-bold">
                {editingProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg p-1.5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">نام محصول *</label>
                  <input
                    required
                    type="text"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    شناسه (SKU لاتین) *
                  </label>
                  <input
                    required
                    type="text"
                    dir="ltr"
                    value={pSku}
                    onChange={(e) => setPSku(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    نامک URL (Slug لاتین) *
                  </label>
                  <input
                    required
                    type="text"
                    dir="ltr"
                    value={pSlug}
                    onChange={(e) => setPSlug(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">دسته‌بندی *</label>
                  <select
                    required
                    value={pCategoryId}
                    onChange={(e) => {
                      setPCategoryId(e.target.value);
                      const found = categories.find((c) => c.id === e.target.value);
                      if (found) setPModelPreset(found.parentType);
                    }}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.parentType === 'memorial' ? 'ترحیم' : 'همایش'})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">نوع نمایش قیمت</label>
                  <select
                    value={pPricingMode}
                    onChange={(e) => setPPricingMode(e.target.value as PricingMode)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    <option value="fixed">قیمت مشخص (تومان)</option>
                    <option value="inquiry">استعلام قیمت</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    قیمت پایه (تومان)
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    value={pPriceToman}
                    onChange={(e) => setPPriceToman(e.target.value)}
                    placeholder="مثال: 890000"
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">حداقل تیراژ سفارش</label>
                  <input
                    required
                    type="number"
                    min={1}
                    dir="ltr"
                    value={pMinOrder}
                    onChange={(e) => setPMinOrder(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">وضعیت موجودی</label>
                  <select
                    value={pStockStatus}
                    onChange={(e) => setPStockStatus(e.target.value as StockStatus)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    {Object.entries(STOCK_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">مدل سه‌بعدی</label>
                  <select
                    value={pModelPreset}
                    onChange={(e) => setPModelPreset(e.target.value as ParentType)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    <option value="memorial">پک ترحیم و یادبود</option>
                    <option value="conference">پک همایش و سازمانی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">توضیح کوتاه *</label>
                <input
                  required
                  type="text"
                  value={pShortDesc}
                  onChange={(e) => setPShortDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">توضیحات کامل *</label>
                <textarea
                  required
                  rows={3}
                  value={pFullDesc}
                  onChange={(e) => setPFullDesc(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">ابعاد بسته‌بندی *</label>
                  <input
                    required
                    type="text"
                    value={pDimensions}
                    onChange={(e) => setPDimensions(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">وزن تقریبی</label>
                  <input
                    type="text"
                    value={pWeight}
                    onChange={(e) => setPWeight(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">جنس بسته‌بندی</label>
                  <input
                    type="text"
                    value={pMaterial}
                    onChange={(e) => setPMaterial(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    محتویات پک (هر مورد در یک خط)
                  </label>
                  <textarea
                    rows={3}
                    value={pContentsText}
                    onChange={(e) => setPContentsText(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    آدرس تصاویر (هر آدرس در یک خط)
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={pImagesText}
                    onChange={(e) => setPImagesText(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-xs font-mono"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {PRESET_IMAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.url}
                        type="button"
                        onClick={() =>
                          setPImagesText((prev) =>
                            prev ? `${prev}\n${opt.url}` : opt.url
                          )
                        }
                        className="rounded-md border border-[#292929]/15 dark:border-white/15 px-2 py-0.5 text-[11px] hover:border-[#C6A56B]"
                      >
                        + {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  گزینه‌های سفارشی‌سازی (هر مورد در یک خط)
                </label>
                <textarea
                  rows={2}
                  value={pCustomOptsText}
                  onChange={(e) => setPCustomOptsText(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={pIsPublished}
                    onChange={(e) => setPIsPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#C6A56B]"
                  />
                  انتشار در کاتالوگ عمومی
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={pIsFeatured}
                    onChange={(e) => setPIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#C6A56B]"
                  />
                  نمایش در بخش محصولات منتخب
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#292929]/10 dark:border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2.5 text-sm font-medium"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-2.5 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                >
                  {savingProduct ? 'در حال ذخیره...' : 'ذخیره محصول'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#201E1B] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <h2 className="text-lg font-bold">
                {editingCategory ? 'ویرایش دسته‌بندی' : 'افزودن دسته‌بندی'}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="rounded-lg p-1.5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium">نام دسته‌بندی *</label>
                <input
                  required
                  type="text"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">نامک لاتین *</label>
                  <input
                    required
                    type="text"
                    dir="ltr"
                    value={cSlug}
                    onChange={(e) => setCSlug(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">گروه اصلی</label>
                  <select
                    value={cParentType}
                    onChange={(e) => setCParentType(e.target.value as ParentType)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    <option value="memorial">پک‌های ترحیم و یادبود</option>
                    <option value="conference">پک‌های همایش و سازمانی</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">توضیح کوتاه</label>
                <textarea
                  rows={2}
                  value={cDescription}
                  onChange={(e) => setCDescription(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">تصویر شاخص</label>
                  <select
                    value={cImageUrl}
                    onChange={(e) => setCImageUrl(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    {PRESET_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.url} value={opt.url}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">ترتیب نمایش</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={cDisplayOrder}
                    onChange={(e) => setCDisplayOrder(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={cIsActive}
                  onChange={(e) => setCIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#C6A56B]"
                />
                نمایش در سایت (فعال)
              </label>
              <div className="flex justify-end gap-3 border-t border-[#292929]/10 dark:border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2 text-sm"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingCategory}
                  className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-2 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                >
                  {savingCategory ? 'در حال ذخیره...' : 'ذخیره دسته‌بندی'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GALLERY MODAL */}
      {galleryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#201E1B] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <h2 className="text-lg font-bold">
                {editingGallery ? 'ویرایش تصویر گالری' : 'افزودن تصویر به گالری'}
              </h2>
              <button
                type="button"
                onClick={() => setGalleryModalOpen(false)}
                className="rounded-lg p-1.5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGallery} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium">عنوان پروژه *</label>
                <input
                  required
                  type="text"
                  value={gTitle}
                  onChange={(e) => setGTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">برچسب دسته</label>
                  <input
                    required
                    type="text"
                    value={gCategoryLabel}
                    onChange={(e) => setGCategoryLabel(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">نام کارفرما</label>
                  <input
                    type="text"
                    value={gClientName}
                    onChange={(e) => setGClientName(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">انتخاب تصویر</label>
                  <select
                    value={gImageUrl}
                    onChange={(e) => setGImageUrl(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  >
                    {PRESET_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.url} value={opt.url}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">ترتیب نمایش</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={gDisplayOrder}
                    onChange={(e) => setGDisplayOrder(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={gIsPublished}
                  onChange={(e) => setGIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#C6A56B]"
                />
                انتشار در گالری صفحه اصلی
              </label>
              <div className="flex justify-end gap-3 border-t border-[#292929]/10 dark:border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setGalleryModalOpen(false)}
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2 text-sm"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingGallery}
                  className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-2 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                >
                  {savingGallery ? 'در حال ذخیره...' : 'ذخیره گالری'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TESTIMONIAL MODAL */}
      {testimonialModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#201E1B] p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#292929]/10 dark:border-white/10 pb-4">
              <h2 className="text-lg font-bold">
                {editingTestimonial ? 'ویرایش نظر مشتری' : 'افزودن نظر مشتری'}
              </h2>
              <button
                type="button"
                onClick={() => setTestimonialModalOpen(false)}
                className="rounded-lg p-1.5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTestimonial} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">نام مشتری *</label>
                  <input
                    required
                    type="text"
                    value={tAuthorName}
                    onChange={(e) => setTAuthorName(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">سمت *</label>
                  <input
                    required
                    type="text"
                    value={tRole}
                    onChange={(e) => setTRole(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">سازمان *</label>
                  <input
                    required
                    type="text"
                    value={tOrganization}
                    onChange={(e) => setTOrganization(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">ترتیب نمایش</label>
                  <input
                    type="number"
                    dir="ltr"
                    value={tDisplayOrder}
                    onChange={(e) => setTDisplayOrder(e.target.value)}
                    className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">متن نظر *</label>
                <textarea
                  required
                  rows={3}
                  value={tQuote}
                  onChange={(e) => setTQuote(e.target.value)}
                  className="w-full rounded-xl border border-[#292929]/15 dark:border-white/15 bg-[#F8F6F1] dark:bg-[#161513] px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={tIsPublished}
                  onChange={(e) => setTIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#C6A56B]"
                />
                انتشار در صفحه اصلی
              </label>
              <div className="flex justify-end gap-3 border-t border-[#292929]/10 dark:border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setTestimonialModalOpen(false)}
                  className="rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2 text-sm"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  disabled={savingTestimonial}
                  className="rounded-xl bg-[#292929] dark:bg-[#C6A56B] px-5 py-2 text-sm font-semibold text-[#F8F6F1] dark:text-[#1E1C19]"
                >
                  {savingTestimonial ? 'در حال ذخیره...' : 'ذخیره نظر'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#201E1B] p-6 shadow-xl">
            <h3 className="text-base font-bold">تأیید حذف</h3>
            <p className="mt-2 text-sm text-[#292929]/75 dark:text-[#F3EFE6]/75">
              آیا از حذف «{confirmDelete.label}» اطمینان دارید؟ این عملیات قابل بازگشت نیست.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-xl border border-[#292929]/15 dark:border-white/15 px-4 py-2 text-sm"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white"
              >
                {deleting ? 'در حال حذف...' : 'تأیید و حذف'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
