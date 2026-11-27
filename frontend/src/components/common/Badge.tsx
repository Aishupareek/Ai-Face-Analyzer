import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'sage' | 'rose' | 'pink' | 'purple' | 'fuchsia' | 'charcoal' | 'neutral' | 'amber' | 'blue';
  size?: 'sm' | 'md';
  title?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'pink',
  size = 'md',
  title,
  className,
}) => {
  const base = 'inline-flex items-center font-semibold rounded-full transition-colors select-none';

  const sizeStyles = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1',
    md: 'text-xs px-3.5 py-1 gap-1.5',
  };

  const variantStyles = {
    sage: 'bg-[#E4F0DF] text-[#4E7A49] border border-[#C9DCC2]',
    rose: 'bg-rose-50 text-rose-700 border border-rose-200',
    pink: 'bg-[#EDE7FF] text-[#6D5BBA] border border-[#DCD3F8]',
    purple: 'bg-[#EDE7FF] text-[#5B4B9E] border border-[#DCD3F8]',
    fuchsia: 'bg-[#EDE7FF] text-[#7C69C9] border border-[#DCD3F8]',
    charcoal: 'bg-[#2E2A4A] text-white border border-[#2E2A4A]',
    neutral: 'bg-[#F6F3FF] text-[#5A576E] border border-[#F0ECFA]',
    amber: 'bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]',
    blue: 'bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]',
  };

  return (
    <span title={title} className={twMerge(clsx(base, sizeStyles[size], variantStyles[variant], className))}>
      {children}
    </span>
  );
};
