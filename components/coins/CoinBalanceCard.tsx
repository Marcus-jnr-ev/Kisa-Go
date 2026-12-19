import Link from 'next/link';
import { Plus, Sparkles } from 'lucide-react';
import { CoinIcon } from '@/components/coins/CoinIcon';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { COIN_PACKAGES } from '@/lib/coins/config';

export function CoinBalanceCard({ balance = 5 }: { balance?: number }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/20">
            <CoinIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#5F6368]">Wallet</p>
            <p className="font-mono tabular-nums text-lg font-black text-[#212226]">{balance} coins</p>
          </div>
        </div>
        <Badge variant="brand" className="hidden sm:inline-flex">
          <Sparkles className="h-3 w-3" /> Free 5
        </Badge>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {COIN_PACKAGES.map((pack) => (
          <div
            key={pack.key}
            className="rounded-xl border border-[#E8EAED] bg-[#F3F7FB] p-2.5 transition hover:border-[#FF5A00]/40 hover:shadow-sm"
          >
            <p className="text-[11px] text-[#5F6368]">{pack.label}</p>
            <p className="mt-1 font-mono tabular-nums text-base font-bold text-[#212226]">{pack.coins} coins</p>
            <p className="font-mono tabular-nums text-[11px] text-brand-hover">₦{pack.priceNaira.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <Link href="/wallet" className="mt-4 block">
        <Button variant="primary" size="sm" className="w-full shadow-brand/25">
          <Plus className="h-4 w-4" /> Buy Coins
        </Button>
      </Link>
    </Card>
  );
}
