import type { Metadata } from 'next';
import { SEED_PRODUCTS } from '@/lib/seed-data';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const matched = SEED_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
  return {
    title: matched ? matched.name : 'جزئیات محصول',
    description:
      matched?.shortDescription ||
      'مشاهده مشخصات فنی، محتویات و ثبت درخواست استعلام قیمت پک تشریفاتی آیین‌مهر.',
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
