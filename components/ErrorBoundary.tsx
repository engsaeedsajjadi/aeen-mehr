'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'خطایی در بارگذاری اطلاعات رخ داده است.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl rounded-xl border border-red-300 bg-white dark:bg-[#201E1B] dark:border-red-900/50 p-8 text-center">
          <h2 className="text-lg font-bold text-[#292929] dark:text-[#F3EFE6]">
            خطا در ارتباط با سامانه
          </h2>
          <p className="mt-2 text-sm text-[#292929]/75 dark:text-[#F3EFE6]/75">
            لطفاً صفحه را مجدداً بارگذاری کنید یا با پشتیبانی تماس بگیرید.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-[#292929] px-5 py-2.5 text-sm font-medium text-[#F8F6F1] hover:bg-[#1a1a1a]"
          >
            بارگذاری مجدد
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
