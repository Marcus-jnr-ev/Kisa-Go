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
          'rounded-2xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-xl shadow-zinc-950/5 backdrop-blur-xl',
          hoverable && 'transition-all duration-200 hover:border-indigo-300/70 hover:bg-white hover:shadow-indigo-950/10 cursor-pointer',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};
