import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, UserRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    redirect('/auth/signin?next=%2Fprofile');
  }

  const displayName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Student';

  return (
    <main className="min-h-screen w-full bg-[#F3F7FB] px-4 py-8 text-[#212226] sm:px-7">
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-[#5F6368] transition hover:text-[#212226]">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
        <section className="rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] sm:p-8">
          <div className="flex items-center gap-4 border-b border-[#E8EAED] pb-6">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-brand/40 bg-brand-soft text-xl font-bold text-brand-hover">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <p className="text-xs text-[#5F6368]">Kisa Go account</p>
              <h1 className="mt-1 text-2xl font-bold">{displayName}</h1>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3 text-sm">
            <UserRound className="h-4 w-4 text-brand-hover" />
            <span className="text-[#5F6368]">Email</span>
            <span className="ml-auto text-[#212226]">{user.email || 'Not provided'}</span>
          </div>
        </section>
      </div>
    </main>
  );
}