'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Lock,
  Menu,
  Quote,
  Shield,
  Smartphone,
  Sparkles,
  Star,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 text-zinc-800 sm:px-6 sm:py-6 lg:px-8 space-y-16 pb-12">
      {/* ─────────────────────────────────────────────────────────────
          SECTION 1: HERO SECTION
          - Transports the Navbar from section 2 into the top of Hero
          - Mobile hamburger menu icon with Home, Features, Testimonials in dropdown
          - Removed Quizzes, Tournaments, Leaderboards, and Real Progress pills as requested
          - Background details: gamer/student with headphones, glowing monitor & neon code,
            tagline, "Turn your knowledge into victories", buttons & metrics
         ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[32px] border border-[#E8EAED] bg-white shadow-[0_25px_80px_rgba(255,90,0,0.10)]">
        {/* Ambient background glows & abstract energy ribbons */}
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#38BDF8]/15 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 top-1/4 h-[500px] w-[500px] rounded-full bg-[#3b82f6]/15 blur-[140px]" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-[#38BDF8]/10 blur-[120px]" />

        {/* Ambient SVG Ribbon curves in background */}
        <div className="pointer-events-none absolute inset-0 opacity-30 mix-blend-screen">
          <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 1000 600" fill="none">
            <path
              d="M-50,300 C200,100 450,450 700,200 C850,50 950,250 1050,150"
              stroke="url(#heroRibbon1)"
              strokeWidth="4"
              strokeDasharray="8 8"
            />
            <path
              d="M-100,450 C250,250 500,550 800,250 C950,100 1050,350 1100,200"
              stroke="url(#heroRibbon2)"
              strokeWidth="80"
              strokeOpacity="0.25"
              filter="blur(30px)"
            />
            <defs>
              <linearGradient id="heroRibbon1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF5A00" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#FF5A00" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="heroRibbon2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF5A00" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#E04F00" stopOpacity="0.2" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* ─── Hero Section Navbar (Transported from Section 2) ─── */}
        <div className="relative z-20 bg-white/90 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center transition-opacity hover:opacity-90" aria-label="Kisa Go home">
              <Image
                src="/kisa-go-logo.png"
                alt="Kisa Gō — Study together. Think fast. Win."
                width={200}
                height={76}
                className="h-14 w-auto"
                priority
              />
            </Link>

            {/* Desktop Navigation Links: Home, Features, Testimonials */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5F6368]">
              <Link
                href="#"
                className="rounded-lg px-3 py-1.5 transition-colors hover:bg-sky-500/10 hover:text-sky-700"
              >
                Home
              </Link>
              <Link
                href="#features"
                className="rounded-lg px-3 py-1.5 transition-colors hover:bg-sky-500/10 hover:text-sky-700"
              >
                Features
              </Link>
              <Link
                href="#section-2"
                className="rounded-lg px-3 py-1.5 transition-colors hover:bg-sky-500/10 hover:text-sky-700"
              >
                Testimonials
              </Link>
            </nav>

            {/* Desktop Action Buttons: Login & Sign Up */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/auth/signin"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#5F6368] transition-colors hover:bg-[#F3F7FB] hover:text-[#212226]"
              >
                Login
              </Link>
              <Link
                href="/auth/signup"
                className="rounded-xl bg-[#FF5A00] px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-[#FF5A00]/30 transition-all hover:bg-[#E04F00] hover:shadow-[#FF5A00]/50"
              >
                Sign Up
              </Link>
            </div>

            {/* Mobile Controls: Quick Sign Up + Hamburger Menu Toggle */}
            <div className="flex md:hidden items-center gap-2">
              <Link
                href="/auth/signup"
                className="rounded-xl bg-[#FF5A00] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-[#FF5A00]/30"
              >
                Sign Up
              </Link>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DADCE0] bg-white text-[#5F6368] transition-colors hover:border-sky-400/40 hover:bg-sky-50 hover:text-sky-700"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown: Home, Features, Testimonials, Login */}
          {mobileMenuOpen && (
            <div className="mt-4 border-t border-[#E8EAED] pt-4 md:hidden animate-fade-in space-y-2">
              <nav className="flex flex-col space-y-1 text-sm font-semibold text-[#212226]">
                <Link
                  href="#"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  Home
                </Link>
                <Link
                  href="#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  Features
                </Link>
                <Link
                  href="#section-2"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 transition-colors hover:bg-sky-50 hover:text-sky-700"
                >
                  Testimonials
                </Link>
              </nav>

              <div className="flex items-center gap-2 pt-3 border-t border-[#E8EAED]">
                <Link
                  href="/auth/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl border border-[#DADCE0] bg-white px-3.5 py-2 text-center text-xs font-semibold text-[#212226]"
                >
                  Login
                </Link>
                <Link
                  href="/auth/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center rounded-xl bg-[#FF5A00] px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-[#FF5A00]/30"
                >
                  Create Account
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ─── Hero Main Content ─── */}
        <div className="relative z-10 p-6 sm:p-10 lg:p-12">
          <div className="mx-auto max-w-4xl text-center">
            {/* Left Side: Gamer/Student Visual */}
            <div className="hidden">
              {/* Brand Header */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF5A00] shadow-lg shadow-[#FF5A00]/40">
                    <Zap className="h-6 w-6 text-white" fill="white" />
                  </div>
                  <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Kisa Go</h2>
                </div>
                <p className="text-xl font-bold tracking-tight text-[#FF5A00] sm:text-2xl">
                  Study together. Think fast. Win.
                </p>
              </div>

              {/* Detailed Gamer/Student Illustration with Glowing Headphones & Code Screen */}
              <div className="relative overflow-hidden rounded-2xl border border-[#FF5A00]/25 bg-[#141B2D]/70 p-4 shadow-[0_15px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
                <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-2.5 py-1 text-[11px] font-semibold text-[#34D399]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#34D399]" />
                  Live Matchmaking
                </div>

                {/* SVG Visual: Student with gaming headphones facing glowing neon code & quiz monitor */}
                <div className="relative h-64 w-full overflow-hidden rounded-xl bg-gradient-to-b from-[#0B1020] to-[#141B2D]">
                  <svg className="h-full w-full" viewBox="0 0 540 280" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <radialGradient id="screenGlow" cx="40%" cy="40%" r="50%">
                        <stop offset="0%" stopColor="#FF5A00" stopOpacity="0.45" />
                        <stop offset="70%" stopColor="#38bdf8" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="headphoneNeon" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FF5A00" />
                        <stop offset="100%" stopColor="#FF5A00" />
                      </linearGradient>
                      <linearGradient id="codeLineGlow" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#FF5A00" stopOpacity="0.9" />
                        <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#34D399" stopOpacity="0.8" />
                      </linearGradient>
                    </defs>

                    {/* Background Desk & Room Ambiance */}
                    <rect width="540" height="280" fill="#0B1020" />
                    <circle cx="210" cy="140" r="160" fill="url(#screenGlow)" />

                    {/* Desk Horizon line */}
                    <path d="M0 240 L540 240 L540 280 L0 280 Z" fill="#080C17" />
                    <line x1="0" y1="240" x2="540" y2="240" stroke="#FF5A00" strokeOpacity="0.3" strokeWidth="1.5" />

                    {/* Angled Glowing Quiz / Code Monitor */}
                    <g transform="translate(190, 45) skewY(-3)">
                      <rect x="0" y="0" width="220" height="155" rx="10" fill="#0E1628" stroke="#FF5A00" strokeWidth="2" />
                      <rect x="6" y="6" width="208" height="143" rx="6" fill="#090E1C" />
                      
                      <rect x="14" y="16" width="70" height="8" rx="3" fill="#FF5A00" fillOpacity="0.8" />
                      <rect x="90" y="16" width="30" height="8" rx="3" fill="#38bdf8" fillOpacity="0.8" />
                      <rect x="180" y="14" width="26" height="12" rx="4" fill="#34D399" fillOpacity="0.25" />
                      
                      <line x1="14" y1="38" x2="195" y2="38" stroke="#1E293B" strokeWidth="1" />
                      <rect x="14" y="48" width="130" height="5" rx="2" fill="url(#codeLineGlow)" />
                      <rect x="14" y="60" width="170" height="5" rx="2" fill="#FF5A00" fillOpacity="0.5" />
                      <rect x="25" y="72" width="110" height="5" rx="2" fill="#38bdf8" fillOpacity="0.6" />
                      <rect x="25" y="84" width="90" height="5" rx="2" fill="#FF5A00" fillOpacity="0.5" />
                      
                      <rect x="14" y="100" width="192" height="40" rx="6" fill="#141B2D" stroke="#FF5A00" strokeOpacity="0.4" />
                      <rect x="22" y="108" width="110" height="6" rx="2" fill="#FFFFFF" fillOpacity="0.9" />
                      <rect x="22" y="120" width="70" height="12" rx="3" fill="#FF5A00" />
                      <rect x="100" y="120" width="70" height="12" rx="3" fill="#1A243D" />

                      <path d="M100 155 L120 155 L125 195 L95 195 Z" fill="#080C17" stroke="#FF5A00" strokeOpacity="0.3" />
                      <rect x="80" y="195" width="60" height="5" rx="2" fill="#141B2D" />
                    </g>

                    {/* Keyboard with neon orange backlighting */}
                    <g transform="translate(195, 225) skewX(-15)">
                      <rect x="0" y="0" width="160" height="25" rx="4" fill="#141B2D" stroke="#FF5A00" strokeOpacity="0.4" />
                      <circle cx="18" cy="12" r="3" fill="#FF5A00" />
                      <circle cx="32" cy="12" r="3" fill="#FF5A00" />
                      <circle cx="46" cy="12" r="3" fill="#38bdf8" />
                      <rect x="62" y="9" width="45" height="6" rx="2" fill="#FF5A00" fillOpacity="0.7" />
                    </g>

                    {/* Student / Gamer Silhouette with Glowing Neon Headphones */}
                    <g transform="translate(60, 50)">
                      <circle cx="55" cy="85" r="50" fill="#FF5A00" fillOpacity="0.3" filter="blur(15px)" />
                      
                      <path
                        d="M20 110 C15 70, 35 40, 60 40 C85 40, 105 70, 100 110 C98 120, 95 135, 90 145 C80 150, 40 150, 30 145 Z"
                        fill="#0A0E1A"
                      />
                      <path
                        d="M50 70 C50 60, 75 60, 85 75 C92 88, 88 115, 75 125 C65 130, 55 125, 50 120 Z"
                        fill="#0F1626"
                      />

                      <path
                        d="M32 75 C32 42, 85 42, 85 75"
                        stroke="url(#headphoneNeon)"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <ellipse cx="38" cy="88" rx="14" ry="18" fill="#141B2D" stroke="#FF5A00" strokeWidth="2.5" />
                      <ellipse cx="38" cy="88" rx="8" ry="11" fill="#FF5A00" fillOpacity="0.8" />
                      <ellipse cx="38" cy="88" rx="4" ry="6" fill="#FFFFFF" fillOpacity="0.9" />

                      <path
                        d="M5 145 C5 130, 35 125, 55 128 C75 125, 105 130, 115 145 L135 230 L-15 230 Z"
                        fill="#0D1322"
                      />
                      <path
                        d="M10 148 C15 135, 35 128, 55 130"
                        stroke="#FF5A00"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeOpacity="0.8"
                      />
                      <path
                        d="M-5 210 C10 170, 15 155, 18 145"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeOpacity="0.6"
                      />
                    </g>
                  </svg>
                </div>
              </div>
            </div>

            {/* Right Side: Headline, CTA Buttons & Metrics */}
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Live Multiplayer Learning
                </div>

                <h1 className="text-4xl font-black leading-[1.1] tracking-tight text-[#212226] sm:text-5xl xl:text-6xl">
                  Turn your{' '}
                  <span className="bg-gradient-to-r from-[#FF5A00] via-[#FF5A00] to-[#38bdf8] bg-clip-text text-transparent">
                    knowledge
                  </span>{' '}
                  into victories.
                </h1>

                <p className="mx-auto max-w-lg text-base leading-relaxed text-[#5F6368] sm:text-lg">
                  Join live tournaments, compete with other students, and climb the leaderboard with rapid-fire, high-yield study challenges.
                </p>
              </div>

              {/* Action Buttons: Get Started Free & Explore app */}
              <div className="flex flex-col justify-center gap-4 sm:flex-row sm:items-center">
                <Link href="/auth/signup" className="flex-1 sm:flex-initial">
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A00] px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-[#FF5A00]/35 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E04F00] hover:shadow-[#FF5A00]/60">
                    Get Started Free
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>

                <Link href="/auth/signup" className="flex-1 sm:flex-initial">
                  <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DADCE0] bg-white px-7 py-3.5 text-base font-semibold text-[#212226] transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/40 hover:bg-sky-50">
                    <Sparkles className="h-4 w-4 text-sky-700" />
                    Explore app
                  </button>
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 3: FEATURES (PLACED BEFORE SECTION 2 PER USER REQUEST)
          4 enlarged placeholder cards
         ───────────────────────────────────────────────────────────── */}
      <section id="features" className="scroll-mt-20 space-y-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
              Built for Champions
            </div>
            <h2 className="text-3xl font-black tracking-tight text-[#212226] sm:text-4xl">
              Engineered to make studying addictive
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#5F6368]">
            Four powerful pillars designed to help you master syllabus concepts faster through high-stakes competition.
          </p>
        </div>

        {/* 4 Enlarged Placeholder Feature Cards in 2x2 Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Card 1: Competitive */}
          <div className="group relative min-w-0 overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm transition hover:-translate-y-0.5 hover:border-[#FF5A00]/40 hover:shadow-sm sm:p-8">
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-sky-400/10 blur-3xl transition-opacity group-hover:bg-sky-400/20" />

            <div className="relative space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/20">
                  <Zap className="h-7 w-7" fill="white" />
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-1 text-xs font-semibold text-[#34D399]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#34D399]" />
                  Live Matchmaking
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-[#212226]">Competitive</h3>
                <p className="mt-1 text-base font-medium text-[#5F6368]">
                  Real-time tournaments and live leaderboards
                </p>
              </div>

              {/* Enlarged Placeholder UI Preview */}
              <div className="rounded-2xl border border-[#FF5A00]/20 bg-[#0B1020]/90 p-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">JAMB Biology Speed Run</span>
                  <span className="flex items-center gap-1 font-mono tabular-nums text-[#FF5A00]">
                    <Timer className="h-3.5 w-3.5" /> 00:02:14
                  </span>
                </div>

                <div className="space-y-2">
                  {[
                    { rank: '1st', name: 'Samuel', score: '940 pts', color: 'from-amber-400 to-orange-500' },
                    { rank: '2nd', name: 'David', score: '890 pts', color: 'from-[#FF5A00] to-brand' },
                    { rank: '3rd', name: 'Precious', score: '860 pts', color: 'from-sky-400 to-blue-500' },
                  ].map((player) => (
                    <div
                      key={player.name}
                      className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-[#141B2D]/80 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono tabular-nums font-bold text-zinc-400">{player.rank}</span>
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${player.color} text-[10px] font-bold text-white`}
                        >
                          {player.name[0]}
                        </div>
                        <span className="font-medium text-white">{player.name}</span>
                      </div>
                      <span className="font-mono tabular-nums font-bold text-[#FF5A00]">{player.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: AI Powered */}
          <div className="group relative min-w-0 overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm transition hover:-translate-y-0.5 hover:border-[#FF5A00]/40 hover:shadow-sm sm:p-8">
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#38bdf8]/15 blur-3xl transition-opacity group-hover:bg-[#38bdf8]/30" />

            <div className="relative space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5A00] via-[#FF5A00] to-[#38bdf8] text-white shadow-lg shadow-[#FF5A00]/30">
                  <Cpu className="h-7 w-7" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-black text-[#212226]">AI Powered</h3>
                <p className="mt-1 text-base font-medium text-[#5F6368]">
                  Smart question generation from your study materials
                </p>
              </div>

              {/* Enlarged Placeholder UI Preview */}
              <div className="rounded-2xl border border-[#FF5A00]/20 bg-[#0B1020]/90 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="truncate">Source: Cell_Biology_Notes.pdf</span>
                  <span className="rounded bg-[#FF5A00]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#FF5A00]">
                    15 MCQs Ready
                  </span>
                </div>

                <div className="rounded-xl border border-[#FF5A00]/30 bg-[#141B2D] p-3 text-xs text-white">
                  <p className="font-medium">What is the primary function of mitochondria in a cell?</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex min-w-0 items-center gap-2 rounded-lg border border-zinc-800 bg-[#141B2D]/60 px-2.5 py-1.5 text-zinc-400">
                    <span>A</span> Protein synthesis
                  </div>
                  <div className="flex min-w-0 items-center gap-2 rounded-lg border border-[#34D399]/40 bg-[#34D399]/10 px-2.5 py-1.5 font-bold text-[#34D399]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> B Cellular respiration
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Secure */}
          <div className="group relative min-w-0 overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm transition hover:-translate-y-0.5 hover:border-[#FF5A00]/40 hover:shadow-sm sm:p-8">
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#34D399]/15 blur-3xl transition-opacity group-hover:bg-[#34D399]/30" />

            <div className="relative space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#34D399] to-[#059669] text-white shadow-lg shadow-[#34D399]/30">
                  <Shield className="h-7 w-7" />
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-3 py-1 text-xs font-semibold text-[#34D399]">
                  <Lock className="h-3 w-3" />
                  Anti-Cheat Active
                </span>
              </div>

              <div className="min-w-0">
                <h3 className="text-2xl font-black text-[#212226]">Secure</h3>
                <p className="mt-1 text-base font-medium text-[#5F6368]">
                  Your data and answers are always protected
                </p>
              </div>

              {/* Enlarged Placeholder UI Preview */}
              <div className="rounded-2xl border border-[#FF5A00]/20 bg-[#0B1020]/90 p-4 space-y-2.5">
                {[
                  { title: 'Anti-Tab Switch Proctoring', status: 'Enforced', desc: 'Auto-flags out-of-focus attempts' },
                  { title: 'End-to-End Score Signatures', status: 'Verified', desc: 'Tamper-proof Supabase cryptographic hashing' },
                  { title: 'Student Privacy Shield', status: 'Protected', desc: 'No personal data sold or shared' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-[#141B2D]/70 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{item.title}</div>
                      <div className="text-[10px] text-zinc-400">{item.desc}</div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#34D399]/15 px-2 py-0.5 text-[10px] font-bold text-[#34D399]">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 4: Mobile First */}
          <div className="group relative min-w-0 overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm transition hover:-translate-y-0.5 hover:border-[#FF5A00]/40 hover:shadow-sm sm:p-8">
            <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-sky-400/10 blur-3xl transition-opacity group-hover:bg-sky-400/20" />

            <div className="relative space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5A00] to-[#FF5A00] text-white shadow-lg shadow-[#FF5A00]/30">
                  <Smartphone className="h-7 w-7" />
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
                  Installable PWA
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-black text-[#212226]">Mobile First</h3>
                <p className="mt-1 text-base font-medium text-[#5F6368]">
                  Works perfectly on all devices
                </p>
              </div>

              {/* Enlarged Placeholder UI Preview */}
              <div className="rounded-2xl border border-[#FF5A00]/20 bg-[#0B1020]/90 p-4">
                <div className="grid grid-cols-1 gap-2 text-center min-[400px]:grid-cols-3">
                  <div className="rounded-xl border border-zinc-800 bg-[#141B2D]/80 p-2.5">
                    <div className="text-base font-bold text-white">60 FPS</div>
                    <div className="text-[10px] text-zinc-400">Zero Lag</div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#141B2D]/80 p-2.5">
                    <div className="text-base font-bold text-white">Offline</div>
                    <div className="text-[10px] text-zinc-400">Sync Ready</div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#141B2D]/80 p-2.5">
                    <div className="text-base font-bold text-white">&lt; 100ms</div>
                    <div className="text-[10px] text-zinc-400">Latency</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-sky-500/10 px-3 py-2 text-xs text-sky-300">
                  <span>PWA install banner ready for iOS & Android</span>
                  <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: TESTIMONIAL / TROPHY SPOTLIGHT (PLACED AFTER SECTION 3)
          Trophy artwork + Student victory testimonials
         ───────────────────────────────────────────────────────────── */}
      <section
        id="section-2"
        className="relative scroll-mt-20 overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-6 text-[#212226] shadow-sm sm:p-10 lg:p-12"
      >
        <div id="testimonials" className="absolute -top-20" />
        <div className="pointer-events-none absolute right-10 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#FF5A00]/5 blur-[100px]" />
        <div className="pointer-events-none absolute right-24 top-1/3 h-60 w-60 rounded-full bg-amber-500/5 blur-[90px]" />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          {/* Left Side: Testimonials & Social Proof */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                <Trophy className="h-3.5 w-3.5" />
                Winner Spotlight
              </div>

              <h2 className="text-3xl font-black tracking-tight text-[#212226] sm:text-4xl lg:text-5xl">
                Study together. <span className="text-brand-hover">Think fast.</span>{' '}
                <span className="bg-gradient-to-r from-amber-700 to-amber-500 bg-clip-text text-transparent">
                  Win.
                </span>
              </h2>

              <p className="max-w-xl text-base text-[#5F6368] sm:text-lg">
                Join live tournaments, compete with other students, track your progress and become the best. Here is what champions have to say.
              </p>
            </div>

            {/* Testimonial Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="relative rounded-xl border border-[#E8EAED] bg-white p-5 shadow-sm">
                <Quote className="absolute right-4 top-4 h-6 w-6 text-brand/20" />
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#5F6368]">
                  &ldquo;Kisa Go turned cramming for biology finals from stressful all-nighters into a multiplayer contest. My quiz scores jumped 35% in two weeks!&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 font-bold text-white text-xs">
                    SO
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#212226]">Samuel O.</div>
                    <div className="text-[10px] text-[#5F6368]">1st Place • JAMB Biology</div>
                  </div>
                </div>
              </div>

              <div className="relative rounded-xl border border-[#E8EAED] bg-white p-5 shadow-sm">
                <Quote className="absolute right-4 top-4 h-6 w-6 text-brand/20" />
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#5F6368]">
                  &ldquo;The real-time pressure gets you exam-ready like nothing else. Generating questions directly from our syllabus notes is pure genius.&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF5A00] to-brand font-bold text-white text-xs">
                    PA
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#212226]">Precious A.</div>
                    <div className="text-[10px] text-[#5F6368]">Top 1% Global Leaderboard</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Micro Badge for Community Wins */}
            <div className="flex items-center gap-3 rounded-xl border border-[#E8EAED] bg-[#F3F7FB] px-4 py-3 text-xs text-[#5F6368]">
              <CheckCircle2 className="h-5 w-5 text-[#34D399]" />
              <span>
                Over <strong className="text-[#212226]">12,000+</strong> questions mastered across 48 universities and study hubs this semester alone.
              </span>
            </div>
          </div>

          {/* Right Side: The Iconic Glowing Trophy */}
          <div className="flex min-w-0 items-center justify-center lg:col-span-5">
            <div className="relative flex flex-col items-center">
              <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-[#FF5A00]/10 via-amber-500/10 to-[#38bdf8]/10 blur-2xl" />

              <div className="relative flex aspect-square w-full max-w-80 items-center justify-center rounded-xl border border-[#E8EAED] bg-[#F3F7FB] shadow-sm sm:max-w-96">
                <svg
                  className="h-4/5 w-4/5 drop-shadow-[0_15px_30px_rgba(245,158,11,0.35)]"
                  viewBox="0 0 240 240"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="goldGradient" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FDE047" />
                      <stop offset="40%" stopColor="#F59E0B" />
                      <stop offset="80%" stopColor="#D97706" />
                      <stop offset="100%" stopColor="#FF5A00" />
                    </linearGradient>
                    <linearGradient id="trophyRim" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#FEF08A" />
                      <stop offset="50%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#FEF08A" />
                    </linearGradient>
                    <radialGradient id="trophyCoreGlow" cx="50%" cy="40%" r="50%">
                      <stop offset="0%" stopColor="#FDE047" stopOpacity="0.8" />
                      <stop offset="60%" stopColor="#FF5A00" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <g className="animate-pulse">
                    <circle cx="35" cy="50" r="2.5" fill="#FDE047" />
                    <circle cx="205" cy="70" r="3" fill="#FDE047" />
                    <circle cx="45" cy="140" r="2" fill="#FF5A00" />
                    <circle cx="190" cy="150" r="2.5" fill="#38bdf8" />
                  </g>

                  <path
                    d="M60 70 C30 70, 30 115, 65 125"
                    stroke="url(#goldGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M180 70 C210 70, 210 115, 175 125"
                    stroke="url(#goldGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    fill="none"
                  />

                  <path
                    d="M60 55 C60 55, 60 135, 120 145 C180 135, 180 55, 180 55 Z"
                    fill="url(#goldGradient)"
                  />
                  <ellipse cx="120" cy="55" rx="60" ry="12" fill="url(#trophyRim)" />
                  <circle cx="120" cy="95" r="40" fill="url(#trophyCoreGlow)" />

                  <path
                    d="M125 72 L105 102 L120 102 L115 126 L138 94 L123 94 Z"
                    fill="#FFFFFF"
                    stroke="#FEF08A"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    className="drop-shadow-[0_0_12px_rgba(255,255,255,0.9)]"
                  />

                  <path d="M112 145 L128 145 L126 175 L114 175 Z" fill="url(#goldGradient)" />
                  <path d="M90 175 L150 175 L155 190 L85 190 Z" fill="#D97706" />
                  <rect x="75" y="190" width="90" height="18" rx="4" fill="#141B2D" stroke="#FF5A00" strokeWidth="2" />
                  <rect x="95" y="195" width="50" height="7" rx="2" fill="#F59E0B" />
                </svg>

                <div className="absolute -bottom-4 flex items-center gap-2 rounded-full border border-amber-400/40 bg-white px-4 py-2 text-xs font-bold text-amber-700 shadow-sm">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  <span>Rank #1 Grandmaster</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: BANNER
         ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-xl border border-[#E8EAED] bg-white p-8 shadow-sm sm:p-10">
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 800 200" fill="none">
            <path
              d="M-50,100 C150,-20 350,220 600,80 C700,20 780,140 850,90"
              stroke="#FF5A00"
              strokeWidth="40"
              filter="blur(25px)"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-2xl font-black text-[#212226] sm:text-3xl">Same you.</h3>
            <p className="text-xl font-bold text-brand-hover sm:text-2xl">
              Smarter, faster, stronger.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/auth/signup"
              className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white shadow-sm transition-transform hover:scale-105 hover:bg-brand-hover active:scale-95"
            >
              Get Started Free
              <ChevronRight className="h-4 w-4" />
            </Link>

            <div className="hidden items-center gap-3 border-l border-[#E8EAED] pl-4 sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50">
                <Zap className="h-5 w-5 text-sky-700" />
              </div>
              <span className="text-xl font-black tracking-tight text-[#212226]">Kisa Go</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          LANDING PAGE FOOTER
         ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#E8EAED] pt-10 text-[#5F6368]">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center">
              <Image
                src="/kisa-go-logo.png"
                alt="Kisa Gō — Study together. Think fast. Win."
                width={185}
                height={90}
                className="h-14 w-auto"
              />
            </Link>
            <p className="text-xs leading-relaxed text-[#5F6368]">
              Turn your study materials into competitive live tournaments. Study together, think fast, and win.
            </p>
          </div>

          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-[#212226]">Navigation</div>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="#" className="transition-colors hover:text-sky-700">Home</Link>
              </li>
              <li>
                <Link href="#features" className="transition-colors hover:text-sky-700">Features</Link>
              </li>
              <li>
                <Link href="#section-2" className="transition-colors hover:text-sky-700">Testimonials</Link>
              </li>
              <li>
                <Link href="/join" className="transition-colors hover:text-sky-700">Join Tournament</Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-[#212226]">Platform</div>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/create" className="transition-colors hover:text-sky-700">Create Tournament</Link>
              </li>
              <li>
                <Link href="/leaderboard" className="transition-colors hover:text-sky-700">Leaderboards</Link>
              </li>
              <li>
                <Link href="/wallet" className="transition-colors hover:text-sky-700">Kisa Go Coins</Link>
              </li>
              <li>
                <span className="inline-flex items-center gap-1.5 text-[#34D399]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" /> All Systems Live
                </span>
              </li>
            </ul>
          </div>

          <div>
            <div className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-[#212226]">Account</div>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/auth/signin" className="transition-colors hover:text-sky-700">Sign in</Link>
              </li>
              <li>
                <Link href="/auth/signup" className="transition-colors hover:text-sky-700">Register Free</Link>
              </li>
              <li>
                <Link href="/profile" className="transition-colors hover:text-sky-700">Student Profile</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#E8EAED] py-6 text-xs text-[#5F6368] sm:flex-row">
          <p>© {new Date().getFullYear()} Kisa Go. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="#" className="transition-colors hover:text-sky-700">Privacy</Link>
            <Link href="#" className="transition-colors hover:text-sky-700">Terms</Link>
            <Link href="#" className="transition-colors hover:text-sky-700">Security</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
