import Image from 'next/image';

export function CoinIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <Image
      src="/image_7b3430e.ico"
      alt=""
      aria-hidden="true"
      width={24}
      height={24}
      className={className}
      unoptimized
    />
  );
}
