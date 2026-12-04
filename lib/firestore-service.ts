import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  categoryInputSchema,
  generateTrackingCode,
  hashPhoneForTracking,
  normalizePersianPhone,
  orderInputSchema,
  productInputSchema,
} from './domain';
import {
  ASSET_IMAGES,
  SEED_CATEGORIES,
  SEED_GALLERY,
  SEED_PRODUCTS,
  SEED_SITE_CONTENT,
  SEED_TESTIMONIALS,
} from './seed-data';
import {
  Category,
  GalleryItem,
  OrderRecord,
  OrderStatus,
  OrderTrackingRecord,
  Product,
  SiteContentSection,
  Testimonial,
} from './types';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function fetchPublicCategories(): Promise<Category[]> {
  try {
    const q = query(
      collection(db, 'categories'),
      where('isActive', '==', true),
      orderBy('displayOrder', 'asc')
    );
    const snap = await getDocs(q);
    if (snap.empty) return SEED_CATEGORIES;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        slug: data.slug,
        parentType: data.parentType,
        parentId: data.parentId ?? null,
        description: data.description ?? '',
        imageUrl: data.imageUrl || ASSET_IMAGES.memorialCat,
        displayOrder: Number(data.displayOrder ?? 0),
        isActive: Boolean(data.isActive),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (error) {
    console.warn('Fallback to seeded categories:', error);
    return SEED_CATEGORIES;
  }
}

export async function fetchAdminCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('displayOrder', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: data.name,
        slug: data.slug,
        parentType: data.parentType,
        parentId: data.parentId ?? null,
        description: data.description ?? '',
        imageUrl: data.imageUrl || ASSET_IMAGES.memorialCat,
        displayOrder: Number(data.displayOrder ?? 0),
        isActive: Boolean(data.isActive),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchPublicProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), where('isPublished', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return SEED_PRODUCTS;
    return snap.docs.map((d) => mapProductDoc(d.id, d.data()));
  } catch (error) {
    console.warn('Fallback to seeded products:', error);
    return SEED_PRODUCTS;
  }
}

export async function fetchAdminProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, 'products'));
    if (snap.empty) return [];
    return snap.docs.map((d) => mapProductDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

function mapProductDoc(id: string, data: Record<string, any>): Product {
  return {
    id,
    sku: data.sku ?? '',
    name: data.name ?? '',
    slug: data.slug ?? id,
    categoryId: data.categoryId ?? '',
    categoryName: data.categoryName ?? '',
    parentType: data.parentType === 'conference' ? 'conference' : 'memorial',
    shortDescription: data.shortDescription ?? '',
    fullDescription: data.fullDescription ?? '',
    images: Array.isArray(data.images) && data.images.length ? data.images : [ASSET_IMAGES.hero],
    contents: Array.isArray(data.contents) ? data.contents : [],
    dimensions: data.dimensions ?? '',
    weight: data.weight ?? '',
    packagingMaterial: data.packagingMaterial ?? '',
    customizationOptions: Array.isArray(data.customizationOptions) ? data.customizationOptions : [],
    minOrder: Number(data.minOrder ?? 1),
    stockStatus: data.stockStatus ?? 'available',
    priceToman: data.priceToman ?? null,
    pricingMode: data.pricingMode ?? 'inquiry',
    isFeatured: Boolean(data.isFeatured),
    isPublished: Boolean(data.isPublished),
    model3dPreset: data.model3dPreset === 'conference' ? 'conference' : 'memorial',
    createdAt: tsToIso(data.createdAt),
    updatedAt: tsToIso(data.updatedAt),
  };
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const all = await fetchPublicProducts();
  return all.find((p) => p.slug === slug || p.id === slug) ?? null;
}

export async function fetchPublicGallery(): Promise<GalleryItem[]> {
  try {
    const q = query(
      collection(db, 'gallery'),
      where('isPublished', '==', true),
      orderBy('displayOrder', 'asc')
    );
    const snap = await getDocs(q);
    if (snap.empty) return SEED_GALLERY;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        categoryLabel: data.categoryLabel,
        imageUrl: data.imageUrl,
        clientName: data.clientName ?? '',
        isPublished: Boolean(data.isPublished),
        displayOrder: Number(data.displayOrder ?? 0),
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    console.warn('Fallback to seeded gallery:', error);
    return SEED_GALLERY;
  }
}

export async function fetchAdminGallery(): Promise<GalleryItem[]> {
  try {
    const q = query(collection(db, 'gallery'), orderBy('displayOrder', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: data.title,
        categoryLabel: data.categoryLabel,
        imageUrl: data.imageUrl,
        clientName: data.clientName ?? '',
        isPublished: Boolean(data.isPublished),
        displayOrder: Number(data.displayOrder ?? 0),
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'gallery');
  }
}

export async function fetchPublicTestimonials(): Promise<Testimonial[]> {
  try {
    const q = query(
      collection(db, 'testimonials'),
      where('isPublished', '==', true),
      orderBy('displayOrder', 'asc')
    );
    const snap = await getDocs(q);
    if (snap.empty) return SEED_TESTIMONIALS;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorName: data.authorName,
        role: data.role,
        organization: data.organization,
        quote: data.quote,
        isPublished: Boolean(data.isPublished),
        displayOrder: Number(data.displayOrder ?? 0),
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    console.warn('Fallback to seeded testimonials:', error);
    return SEED_TESTIMONIALS;
  }
}

export async function fetchAdminTestimonials(): Promise<Testimonial[]> {
  try {
    const q = query(collection(db, 'testimonials'), orderBy('displayOrder', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) return [];
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorName: data.authorName,
        role: data.role,
        organization: data.organization,
        quote: data.quote,
        isPublished: Boolean(data.isPublished),
        displayOrder: Number(data.displayOrder ?? 0),
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'testimonials');
  }
}

export async function fetchSiteContent(): Promise<Record<string, SiteContentSection>> {
  try {
    const snap = await getDocs(collection(db, 'site_content'));
    if (snap.empty) return SEED_SITE_CONTENT;
    const merged: Record<string, SiteContentSection> = { ...SEED_SITE_CONTENT };
    for (const d of snap.docs) {
      const data = d.data();
      merged[d.id] = {
        sectionKey: d.id,
        title: data.title ?? merged[d.id]?.title,
        subtitle: data.subtitle ?? merged[d.id]?.subtitle,
        body: data.body ?? merged[d.id]?.body,
        imageUrl: data.imageUrl ?? merged[d.id]?.imageUrl,
        phone: data.phone ?? merged[d.id]?.phone,
        whatsapp: data.whatsapp ?? merged[d.id]?.whatsapp,
        email: data.email ?? merged[d.id]?.email,
        address: data.address ?? merged[d.id]?.address,
        workingHours: data.workingHours ?? merged[d.id]?.workingHours,
        updatedAt: tsToIso(data.updatedAt),
      };
    }
    return merged;
  } catch (error) {
    console.warn('Fallback to seeded site content:', error);
    return SEED_SITE_CONTENT;
  }
}

export async function submitGuestOrder(rawInput: {
  customerName: string;
  phone: string;
  organization?: string;
  packageType: string;
  productId?: string | null;
  productName?: string | null;
  quantity: number | string;
  neededDate: string;
  budgetRange?: string;
  desiredContents?: string;
  finishPreference?: string;
  notes?: string;
}): Promise<{ trackingCode: string; orderId: string }> {
  const parsed = orderInputSchema.parse(rawInput);
  const normalizedPhone = normalizePersianPhone(parsed.phone);
  const trackingCode = generateTrackingCode();
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const phoneHash = await hashPhoneForTracking(trackingCode, normalizedPhone);

  const batch = writeBatch(db);
  const orderRef = doc(db, 'orders', orderId);
  const trackingRef = doc(db, 'order_tracking', trackingCode);

  const orderPayload: Record<string, unknown> = {
    trackingCode,
    customerName: parsed.customerName,
    phone: normalizedPhone,
    packageType: parsed.packageType,
    quantity: parsed.quantity,
    neededDate: parsed.neededDate,
    status: 'جدید',
    internalNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (parsed.organization) orderPayload.organization = parsed.organization;
  if (parsed.productId) orderPayload.productId = parsed.productId;
  if (parsed.productName) orderPayload.productName = parsed.productName;
  if (parsed.budgetRange) orderPayload.budgetRange = parsed.budgetRange;
  if (parsed.desiredContents) orderPayload.desiredContents = parsed.desiredContents;
  if (parsed.finishPreference) orderPayload.finishPreference = parsed.finishPreference;
  if (parsed.notes) orderPayload.notes = parsed.notes;

  batch.set(trackingRef, {
    trackingCode,
    phoneHash,
    packageType: parsed.packageType,
    quantity: parsed.quantity,
    neededDate: parsed.neededDate,
    status: 'جدید',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(orderRef, orderPayload);

  try {
    await batch.commit();
    return { trackingCode, orderId };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function lookupOrderTracking(
  trackingCode: string,
  phone: string
): Promise<OrderTrackingRecord | null> {
  const cleanCode = trackingCode.trim().toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(cleanCode) || cleanCode.length < 6) {
    return null;
  }
  const ref = doc(db, 'order_tracking', cleanCode);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    const computedHash = await hashPhoneForTracking(cleanCode, phone);
    if (data.phoneHash !== computedHash) {
      return null;
    }
    return {
      trackingCode: data.trackingCode,
      phoneHash: data.phoneHash,
      packageType: data.packageType,
      quantity: Number(data.quantity),
      neededDate: data.neededDate,
      status: data.status as OrderStatus,
      createdAt: tsToIso(data.createdAt),
      updatedAt: tsToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `order_tracking/${cleanCode}`);
  }
}

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        trackingCode: data.trackingCode,
        customerName: data.customerName,
        phone: data.phone,
        organization: data.organization ?? '',
        packageType: data.packageType,
        productId: data.productId ?? null,
        productName: data.productName ?? null,
        quantity: Number(data.quantity),
        neededDate: data.neededDate,
        budgetRange: data.budgetRange ?? '',
        desiredContents: data.desiredContents ?? '',
        finishPreference: data.finishPreference ?? '',
        notes: data.notes ?? '',
        status: data.status as OrderStatus,
        internalNotes: data.internalNotes ?? '',
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderAdmin(
  orderId: string,
  trackingCode: string,
  status: OrderStatus,
  internalNotes: string
): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId), {
    status,
    internalNotes: internalNotes.slice(0, 2000),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'order_tracking', trackingCode), {
    status,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function saveProductAdmin(
  productId: string | null,
  rawInput: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const parsed = productInputSchema.parse(rawInput);
  const id = productId || `prod-${Date.now()}`;
  const ref = doc(db, 'products', id);
  const payload: Record<string, unknown> = {
    sku: parsed.sku,
    name: parsed.name,
    slug: parsed.slug,
    categoryId: parsed.categoryId,
    categoryName: parsed.categoryName,
    parentType: parsed.parentType,
    shortDescription: parsed.shortDescription,
    fullDescription: parsed.fullDescription,
    images: parsed.images,
    contents: parsed.contents,
    dimensions: parsed.dimensions,
    minOrder: parsed.minOrder,
    stockStatus: parsed.stockStatus,
    priceToman: parsed.priceToman,
    pricingMode: parsed.pricingMode,
    isFeatured: parsed.isFeatured,
    isPublished: parsed.isPublished,
    model3dPreset: parsed.model3dPreset,
    updatedAt: serverTimestamp(),
  };
  if (parsed.weight) payload.weight = parsed.weight;
  if (parsed.packagingMaterial) payload.packagingMaterial = parsed.packagingMaterial;
  if (parsed.customizationOptions?.length) {
    payload.customizationOptions = parsed.customizationOptions;
  }

  try {
    if (productId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      productId ? OperationType.UPDATE : OperationType.CREATE,
      `products/${id}`
    );
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function saveCategoryAdmin(
  categoryId: string | null,
  rawInput: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const parsed = categoryInputSchema.parse(rawInput);
  const id = categoryId || `cat-${Date.now()}`;
  const ref = doc(db, 'categories', id);
  const payload: Record<string, unknown> = {
    name: parsed.name,
    slug: parsed.slug,
    parentType: parsed.parentType,
    parentId: parsed.parentId ?? null,
    description: parsed.description,
    imageUrl: parsed.imageUrl,
    displayOrder: parsed.displayOrder,
    isActive: parsed.isActive,
    updatedAt: serverTimestamp(),
  };
  try {
    if (categoryId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      categoryId ? OperationType.UPDATE : OperationType.CREATE,
      `categories/${id}`
    );
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function saveGalleryItemAdmin(
  itemId: string | null,
  input: Omit<GalleryItem, 'id' | 'createdAt'>
): Promise<string> {
  const id = itemId || `gal-${Date.now()}`;
  const ref = doc(db, 'gallery', id);
  const payload: Record<string, unknown> = {
    title: input.title.trim().slice(0, 150),
    categoryLabel: input.categoryLabel.trim().slice(0, 80),
    imageUrl: input.imageUrl.trim().slice(0, 500),
    isPublished: Boolean(input.isPublished),
    displayOrder: Number(input.displayOrder),
  };
  if (input.clientName?.trim()) {
    payload.clientName = input.clientName.trim().slice(0, 120);
  }
  try {
    if (itemId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      itemId ? OperationType.UPDATE : OperationType.CREATE,
      `gallery/${id}`
    );
  }
}

export async function deleteGalleryItemAdmin(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${itemId}`);
  }
}

export async function saveTestimonialAdmin(
  itemId: string | null,
  input: Omit<Testimonial, 'id' | 'createdAt'>
): Promise<string> {
  const id = itemId || `test-${Date.now()}`;
  const ref = doc(db, 'testimonials', id);
  const payload = {
    authorName: input.authorName.trim().slice(0, 100),
    role: input.role.trim().slice(0, 100),
    organization: input.organization.trim().slice(0, 120),
    quote: input.quote.trim().slice(0, 800),
    isPublished: Boolean(input.isPublished),
    displayOrder: Number(input.displayOrder),
  };
  try {
    if (itemId) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      itemId ? OperationType.UPDATE : OperationType.CREATE,
      `testimonials/${id}`
    );
  }
}

export async function deleteTestimonialAdmin(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${itemId}`);
  }
}

export async function saveSiteContentAdmin(section: SiteContentSection): Promise<void> {
  const ref = doc(db, 'site_content', section.sectionKey);
  const payload: Record<string, unknown> = {
    sectionKey: section.sectionKey,
    updatedAt: serverTimestamp(),
  };
  if (section.title !== undefined) payload.title = section.title.slice(0, 200);
  if (section.subtitle !== undefined) payload.subtitle = section.subtitle.slice(0, 600);
  if (section.body !== undefined) payload.body = section.body.slice(0, 4000);
  if (section.imageUrl !== undefined) payload.imageUrl = section.imageUrl.slice(0, 500);
  if (section.phone !== undefined) payload.phone = section.phone.slice(0, 40);
  if (section.whatsapp !== undefined) payload.whatsapp = section.whatsapp.slice(0, 40);
  if (section.email !== undefined) payload.email = section.email.slice(0, 120);
  if (section.address !== undefined) payload.address = section.address.slice(0, 400);
  if (section.workingHours !== undefined) payload.workingHours = section.workingHours.slice(0, 150);

  try {
    await setDoc(ref, payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `site_content/${section.sectionKey}`);
  }
}

export async function seedInitialFirestoreDatabase(): Promise<{
  seededCategories: number;
  seededProducts: number;
}> {
  try {
    const existingCats = await getDocs(collection(db, 'categories'));
    const existingProds = await getDocs(collection(db, 'products'));
    const batch = writeBatch(db);
    let seededCategories = 0;
    let seededProducts = 0;

    if (existingCats.empty) {
      for (const cat of SEED_CATEGORIES) {
        batch.set(doc(db, 'categories', cat.id), {
          name: cat.name,
          slug: cat.slug,
          parentType: cat.parentType,
          parentId: null,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          isActive: cat.isActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        seededCategories += 1;
      }
    }

    if (existingProds.empty) {
      for (const p of SEED_PRODUCTS) {
        const payload: Record<string, unknown> = {
          sku: p.sku,
          name: p.name,
          slug: p.slug,
          categoryId: p.categoryId,
          categoryName: p.categoryName,
          parentType: p.parentType,
          shortDescription: p.shortDescription,
          fullDescription: p.fullDescription,
          images: p.images,
          contents: p.contents,
          dimensions: p.dimensions,
          minOrder: p.minOrder,
          stockStatus: p.stockStatus,
          priceToman: p.priceToman,
          pricingMode: p.pricingMode,
          isFeatured: p.isFeatured,
          isPublished: p.isPublished,
          model3dPreset: p.model3dPreset,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (p.weight) payload.weight = p.weight;
        if (p.packagingMaterial) payload.packagingMaterial = p.packagingMaterial;
        if (p.customizationOptions?.length) {
          payload.customizationOptions = p.customizationOptions;
        }
        batch.set(doc(db, 'products', p.id), payload);
        seededProducts += 1;
      }
    }

    const existingGallery = await getDocs(collection(db, 'gallery'));
    if (existingGallery.empty) {
      for (const g of SEED_GALLERY) {
        batch.set(doc(db, 'gallery', g.id), {
          title: g.title,
          categoryLabel: g.categoryLabel,
          imageUrl: g.imageUrl,
          clientName: g.clientName ?? '',
          isPublished: g.isPublished,
          displayOrder: g.displayOrder,
          createdAt: serverTimestamp(),
        });
      }
    }

    const existingTestimonials = await getDocs(collection(db, 'testimonials'));
    if (existingTestimonials.empty) {
      for (const t of SEED_TESTIMONIALS) {
        batch.set(doc(db, 'testimonials', t.id), {
          authorName: t.authorName,
          role: t.role,
          organization: t.organization,
          quote: t.quote,
          isPublished: t.isPublished,
          displayOrder: t.displayOrder,
          createdAt: serverTimestamp(),
        });
      }
    }

    const existingContent = await getDocs(collection(db, 'site_content'));
    if (existingContent.empty) {
      for (const [key, section] of Object.entries(SEED_SITE_CONTENT)) {
        batch.set(doc(db, 'site_content', key), {
          ...section,
          updatedAt: serverTimestamp(),
        });
      }
    }

    if (
      existingCats.empty ||
      existingProds.empty ||
      existingGallery.empty ||
      existingTestimonials.empty ||
      existingContent.empty
    ) {
      await batch.commit();
    }

    return { seededCategories, seededProducts };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed');
  }
}
