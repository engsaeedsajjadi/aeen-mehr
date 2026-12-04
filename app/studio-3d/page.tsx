import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import Package3DViewer from '@/components/Package3DViewer';

export const metadata: Metadata = {
  title: 'نمای سه‌بعدی تعاملی پک‌ها',
  description:
    'بررسی سه‌بعدی جعبه‌های هاردباکس ترحیم و همایش آیین‌مهر، انتخاب رنگ بسته‌بندی و مشاهده چیدمان داخلی.',
};

export default function Studio3DPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#EDE9DF]">
      <SiteHeader />
      <main className="flex-1 p-2 sm:p-4">
        <Package3DViewer fullViewport={true} initialPreset="conference" initialFinish="ivory" />
      </main>
    </div>
  );
}
