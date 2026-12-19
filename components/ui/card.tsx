import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverable?: boolean;
}

export const Card = ({ children, className, hoverable = false, ...props }: CardProps) => {
  return (
    <div
      className={twMerge(
        clsx(
          'rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226]',
          hoverable && 'transition hover:border-[#FF5A00]/40 hover:shadow-sm cursor-pointer',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
