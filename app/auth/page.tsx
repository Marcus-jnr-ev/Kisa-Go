import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function AuthPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.10),transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(56,189,248,0.06),transparent_22%),linear-gradient(180deg,#FFFFFF_0%,#F3F7FB_100%)] p-4 text-[#212226]">
      <div className="w-full max-w-xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <Card className="border-white/10 bg-[linear-gradient(180deg,rgba(9,15,29,0.96),rgba(12,18,31,0.94))] p-6 sm:p-7">
          <div className="mb-6 text-center">
            <Image
              src="/kisa-go-logo-dark.png"
              alt="Kisa Go"
              width={200}
              height={76}
              className="mx-auto mb-4 h-11 w-auto"
            />
            <h1 className="text-3xl font-black tracking-tight text-white">Account access</h1>
            <p className="mt-2 text-sm text-zinc-400">Choose how you want to continue</p>
          </div>

          <div className="space-y-3">
            <Link href="/auth/signin" className="block">
              <Button variant="primary" size="lg" className="w-full gap-2">
                <LogIn className="h-4 w-4" /> Sign in
              </Button>
            </Link>

            <Link href="/auth/signup" className="block">
              <Button variant="secondary" size="lg" className="w-full gap-2">
                <UserPlus className="h-4 w-4" /> Create account
              </Button>
            </Link>

            <Link href="/auth/forgot-password" className="block">
              <Button variant="ghost" size="lg" className="w-full gap-2 text-zinc-200">
                <ShieldCheck className="h-4 w-4" /> Forgot password
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </main>
  );
}
