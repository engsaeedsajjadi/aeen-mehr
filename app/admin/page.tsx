import React from 'react';
import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'پنل مدیریت سازمانی',
  description: 'پیشخوان مدیریت محصولات، دسته‌بندی‌ها، سفارش‌ها و محتوای آیین‌مهر',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
