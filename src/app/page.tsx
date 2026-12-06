import Link from "next/link";
import {
  QrCode,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  HardHat,
  Search,
  Lock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WorkerCard } from "@/components/WorkerCard";
import { AiJobMatcher } from "@/components/AiJobMatcher";
import { TRADES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featured = await prisma.workerProfile.findMany({
    take: 6,
    orderBy: [{ isAvailable: "desc" }, { trustScore: "desc" }],
    select: {
      id: true,
      publicCode: true,
      trade: true,
      experienceYears: true,
      city: true,
      area: true,
      dailyRateMin: true,
      dailyRateMax: true,
      bio: true,
      skills: true,
      languages: true,
      isAvailable: true,
      credentialStatus: true,
      trustScore: true,
      avgRating: true,
      totalRatings: true,
      completedJobsCount: true,
      isDemo: true,
      user: { select: { name: true } },
    },
  });

  const totalWorkers = await prisma.workerProfile.count();
  const totalJobs = await prisma.jobRequest.count();

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0f17] text-zinc-100">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-white/10 bg-[#0b0f17]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(59,130,246,0.12),_transparent_50%)]" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-300">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                Digital Identity &amp; Work History for India&apos;s Skilled Workforce
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                Every Skilled Worker Deserves a{" "}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  Portable QR Identity.
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-base text-zinc-400 sm:text-lg">
                KAAM-SETU bridges India&apos;s informal tradespeople—electricians, plumbers, carpenters, masons, painters—with homeowners and contractors through scannable QR work cards and AI-assisted job matching.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-500 hover:to-violet-500"
                >
                  <HardHat className="h-4 w-4" />
                  Create Worker QR ID
                </Link>
                <Link
                  href="/workers"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-white/10"
                >
                  <Search className="h-4 w-4 text-blue-400" />
                  Browse Workers
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 hover:text-white"
                >
                  Try Judge Demo Accounts
                  <ArrowRight className="h-4 w-4 text-violet-400" />
                </Link>
              </div>

              <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6 text-left">
                <div>
                  <div className="text-2xl font-extrabold text-white">{totalWorkers}</div>
                  <div className="text-xs text-zinc-400">Active QR Profiles</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-blue-400">{totalJobs}</div>
                  <div className="text-xs text-zinc-400">Tracked Job Requests</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-violet-400">100%</div>
                  <div className="text-xs text-zinc-400">Phone Privacy First</div>
                </div>
              </div>
            </div>

            {/* Sample QR ID Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/10 bg-zinc-900/80 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                      Sample QR Identity Card
                    </span>
                    <h2 className="mt-0.5 text-lg font-bold text-white">Ramesh Kumar</h2>
                    <p className="text-xs text-zinc-400">
                      Electrician · Indiranagar, Bengaluru
                    </p>
                  </div>
                  <span className="rounded-xl border border-violet-500/30 bg-violet-500/15 px-3 py-1 font-mono text-xs font-bold text-violet-300">
                    KS-EL-101
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-xs text-zinc-400">Activity</div>
                    <div className="mt-0.5 text-lg font-bold text-emerald-400">88/100</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-xs text-zinc-400">Experience</div>
                    <div className="mt-0.5 text-lg font-bold text-white">9 yrs</div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-xs text-zinc-400">Daily Rate</div>
                    <div className="mt-0.5 text-sm font-bold text-blue-300">₹800–1.2k</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-zinc-950/70 p-4">
                  <div className="space-y-1 text-xs text-zinc-300">
                    <div className="flex items-center gap-1.5 font-semibold text-white">
                      <QrCode className="h-4 w-4 text-blue-400" />
                      Scan at job sites or gate
                    </div>
                    <p className="text-zinc-400">
                      Opens live work proofs &amp; ratings without exposing personal phone numbers.
                    </p>
                  </div>
                  <Link
                    href="/w/KS-EL-101"
                    className="ml-3 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-2 text-xs font-bold text-white transition hover:from-blue-500 hover:to-violet-500"
                  >
                    Inspect Card
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Primary AI Feature */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <AiJobMatcher />
        </section>

        {/* Browse by Trade */}
        <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-white">Browse by Trade</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {TRADES.map((t) => (
              <Link
                key={t.value}
                href={`/workers?trade=${t.value}`}
                className="flex flex-col items-start rounded-2xl border border-white/10 bg-zinc-900/60 p-3.5 transition hover:border-blue-500/40 hover:bg-zinc-900"
              >
                <span className="text-sm font-bold text-zinc-100">{t.label}</span>
                <span className="mt-0.5 text-xs text-zinc-400">{t.hindi}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Workers */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-white">
                Featured Skilled Workers
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Preloaded profiles are clearly marked as{" "}
                <span className="font-semibold text-violet-300">Demo Sample</span>. Register to create real Self-Declared profiles.
              </p>
            </div>
            <Link
              href="/workers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-400 hover:text-blue-300 hover:underline"
            >
              View all workers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((w) => (
              <WorkerCard
                key={w.id}
                worker={{
                  ...w,
                  name: w.user.name,
                }}
              />
            ))}
          </div>
        </section>

        {/* Trust & Privacy Pillars */}
        <section className="border-t border-white/10 bg-zinc-950/60 py-12">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
            <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6">
              <QrCode className="h-7 w-7 text-blue-400" />
              <h3 className="mt-3 text-base font-bold text-white">
                Portable QR Work Card
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Workers carry one permanent link &amp; printable QR badge across contractors, apartments, and cities—never starting from zero.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6">
              <Lock className="h-7 w-7 text-violet-400" />
              <h3 className="mt-3 text-base font-bold text-white">
                Consent-Based Phone Privacy
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Personal mobile numbers are never shown on public pages. Contact details share only after a worker accepts a job and grants consent.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6">
              <ShieldCheck className="h-7 w-7 text-emerald-400" />
              <h3 className="mt-3 text-base font-bold text-white">
                Honest Credential Labels
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                No fake verification badges. Activity scores come transparently from uploaded work proofs, completed platform jobs, and client reviews.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
