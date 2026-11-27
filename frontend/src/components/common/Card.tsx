import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'warm' | 'subtle';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  hoverable = false,
  className,
  ...props
}) => {
  const base = 'rounded-[2rem] border transition-all duration-300';

  const variantStyles = {
    default: 'bg-white border-[#F0ECFA] ss-card',
    warm: 'bg-gradient-to-br from-[#F6F3FF] to-[#FAF8FF] border-[#F0ECFA] ss-card',
    subtle: 'bg-white/85 backdrop-blur-md border-[#F0ECFA] shadow-xs',
  };

  const paddingStyles = {
    none: 'p-0',
    sm: 'p-4 sm:p-5',
    md: 'p-6 sm:p-7',
    lg: 'p-8 sm:p-10',
  };

  const hoverStyle = hoverable
    ? 'hover:-translate-y-1 hover:shadow-[0_16px_36px_-12px_rgba(124,100,200,0.28)]'
    : '';

  return (
    <div
      className={twMerge(clsx(base, variantStyles[variant], paddingStyles[padding], hoverStyle, className))}
      {...props}
    >
      {children}
    </div>
  );
};
