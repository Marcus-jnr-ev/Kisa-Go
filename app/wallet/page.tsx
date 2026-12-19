'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CoinIcon } from '@/components/coins/CoinIcon';
import { COIN_PACKAGES } from '@/lib/coins/config';

export default function WalletPage() {
  const router = useRouter();
  const [balance, setBalance] = useState<number>(0);
  const [processing, setProcessing] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const loadBalance = useCallback(async () => {
    const res = await fetch('/api/coins/balance');
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Unable to load wallet');
    setBalance(Number(payload.balance ?? 0));
  }, []);

  const verifyPurchase = useCallback(async (reference: string) => {
    setProcessing('verification');
    setStatus('Verifying your Paystack payment…');

    try {
      const verifyRes = await fetch('/api/coins/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        throw new Error(verifyData.error || 'Unable to verify payment.');
      }

      await loadBalance();
      setStatus(`Payment confirmed. ${verifyData.balance} coins available.`);
      router.replace('/wallet');
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : 'Payment verification failed.');
    } finally {
      setProcessing(null);
    }
  }, [loadBalance, router]);

  useEffect(() => {
    let active = true;
    fetch('/api/coins/balance')
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || 'Unable to load wallet');
        if (active) setBalance(Number(payload.balance ?? 0));
      })
      .catch((error: unknown) => {
        if (active) {
          setStatus(error instanceof Error ? error.message : 'Unable to load wallet.');
        }
      });

    const reference = new URLSearchParams(window.location.search).get('reference');
    if (reference) {
      void Promise.resolve().then(() => verifyPurchase(reference));
    }

    return () => {
      active = false;
    };
  }, [verifyPurchase]);

  const handlePurchase = async (packKey: string) => {
    setProcessing(packKey);
    setStatus(null);

    try {
      const checkoutRes = await fetch('/api/coins/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packKey }),
      });

      const checkoutData = await checkoutRes.json();
      if (!checkoutRes.ok) {
        throw new Error(checkoutData.error || 'Unable to start checkout.');
      }

      if (typeof checkoutData.authorizationUrl !== 'string') {
        throw new Error('Paystack did not return a checkout link.');
      }

      window.location.assign(checkoutData.authorizationUrl);
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : 'Purchase failed.');
    } finally {
      setProcessing(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F3F7FB] text-[#212226] p-4 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-[#5F6368] hover:text-[#212226] transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <Badge variant="brand" className="shadow-lg shadow-brand/10">
            <Sparkles className="h-3.5 w-3.5" /> Kisa Go Credits
          </Badge>
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/20">
                <CoinIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#5F6368]">Wallet</p>
                <p className="font-mono tabular-nums text-3xl font-black text-[#212226]">{balance} coins</p>
              </div>
            </div>
            <div className="text-right text-sm text-[#5F6368]">
              <p>Free starter bonus</p>
              <p className="font-semibold text-brand-hover">5 coins</p>
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          {COIN_PACKAGES.map((pack) => (
            <Card
              key={pack.key}
              hoverable
              className="p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#212226]">{pack.label}</p>
                <Badge variant="amber" className="font-mono tabular-nums">{pack.coins} coins</Badge>
              </div>

              <div className="mt-4 space-y-2">
                <p className="font-mono tabular-nums text-2xl font-black text-[#212226]">₦{pack.priceNaira.toLocaleString()}</p>
                <p className="text-xs text-[#5F6368]">Effective rate: ₦{pack.effectiveRate}/coin</p>
              </div>

              <Button
                variant="primary"
                size="md"
                className="mt-5 w-full shadow-brand/25"
                onClick={() => handlePurchase(pack.key)}
                disabled={processing === pack.key}
              >
                {processing === pack.key ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
                ) : (
                  <><CoinIcon className="h-4 w-4" /> <span className="font-mono tabular-nums">Buy {pack.coins} Coins</span></>
                )}
              </Button>
            </Card>
          ))}
        </div>

        {status && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {status}
          </div>
        )}
      </div>
    </main>
  );
}
