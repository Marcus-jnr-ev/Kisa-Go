import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5F6368]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={twMerge(
            clsx(
              'w-full rounded-xl border border-[#DADCE0] bg-white px-4 py-3 text-sm text-[#212226] placeholder:text-[#5F6368] transition-all duration-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30',
              error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30',
              className
            )
          )}
          {...props}
        />
        {error && <p className="text-xs font-medium text-rose-400">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
