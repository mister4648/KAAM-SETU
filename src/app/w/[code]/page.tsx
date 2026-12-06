import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Star, MapPin, Languages, Lock, Camera, Briefcase } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DigitalIdCard } from "@/components/DigitalIdCard";
import { HireWorkerForm } from "@/components/HireWorkerForm";

export const dynamic = "force-dynamic";

export default async function PublicWorkerProfilePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const worker = await prisma.workerProfile.findUnique({
    where: { publicCode: code.toUpperCase() },
    include: {
      user: { select: { id: true, name: true } }, // Never select phone/email for public profile
      workProofs: { orderBy: { completedAt: "desc" } },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true } },
        },
      },
    },
  });

  if (!worker) {
    notFound();
  }

  const session = await getSession();
  const initialQrDataUrl = await QRCode.toDataURL(
    `https://kaam-setu.local/w/${worker.publicCode}`,
    { width: 240, margin: 1 }
  );

  const skillTags = worker.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0f17] text-zinc-100">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <Link href="/workers" className="font-semibold text-blue-400 hover:underline">
            &larr; Back to Skilled Workers Directory
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-medium text-zinc-300">
            <Lock className="h-3 w-3 text-emerald-400" />
            Private phone number protected
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left column: QR Card + About + Work Proofs + Reviews */}
          <div className="space-y-6 lg:col-span-7">
            <DigitalIdCard
              publicCode={worker.publicCode}
              name={worker.user.name}
              trade={worker.trade}
              city={worker.city}
              area={worker.area}
              experienceYears={worker.experienceYears}
              dailyRateMin={worker.dailyRateMin}
              dailyRateMax={worker.dailyRateMax}
              trustScore={worker.trustScore}
              completedJobsCount={worker.completedJobsCount}
              isAvailable={worker.isAvailable}
              credentialStatus={worker.credentialStatus}
              isDemo={worker.isDemo}
              initialQrDataUrl={initialQrDataUrl}
            />

            {/* Bio & Skills */}
            <section className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-lg">
              <h2 className="text-lg font-bold text-white">Skills &amp; Experience</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{worker.bio}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {skillTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-zinc-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-5 grid gap-3 border-t border-white/10 pt-4 text-xs text-zinc-400 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-400" />
                  Service Area:{" "}
                  <strong className="text-zinc-100">
                    {worker.area}, {worker.city}
                  </strong>
                </div>
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-violet-400" />
                  Languages: <strong className="text-zinc-100">{worker.languages}</strong>
                </div>
              </div>
            </section>

            {/* Proof of Work Portfolio */}
            <section className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Camera className="h-5 w-5 text-blue-400" />
                  Work Proof Portfolio ({worker.workProofs.length})
                </h2>
              </div>

              {worker.workProofs.length === 0 ? (
                <p className="mt-3 text-sm text-zinc-400">
                  No project photos uploaded yet.
                </p>
              ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {worker.workProofs.map((proof) => (
                    <div
                      key={proof.id}
                      className="overflow-hidden rounded-xl border border-white/10 bg-zinc-950/70"
                    >
                      <div className="relative aspect-[16/10] w-full bg-zinc-950">
                        <img
                          src={proof.imageUrl}
                          alt={proof.title}
                          className="h-full w-full object-cover"
                        />
                        {proof.isDemo && (
                          <span className="absolute right-2 top-2 rounded-md bg-violet-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                            Demo Sample
                          </span>
                        )}
                      </div>
                      <div className="p-3.5">
                        <h3 className="text-sm font-bold text-white">{proof.title}</h3>
                        <p className="mt-1 text-xs text-zinc-400">{proof.description}</p>
                        <p className="mt-2 text-[11px] font-medium text-zinc-500">
                          {proof.location}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Client Reviews */}
            <section className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Briefcase className="h-5 w-5 text-emerald-400" />
                  Client Reviews ({worker.reviews.length})
                </h2>
                <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-zinc-100">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {worker.avgRating > 0 ? worker.avgRating.toFixed(1) : "No ratings yet"}
                </div>
              </div>

              {worker.reviews.length === 0 ? (
                <p className="mt-3 text-sm text-zinc-400">
                  No client reviews recorded yet on the platform.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {worker.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-white/10 bg-zinc-950/60 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {rev.customer.name}
                          </span>
                          {rev.isDemo && (
                            <span className="rounded bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                              Demo Review
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}/5
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-zinc-300">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right column: Hire / Request Job */}
          <div className="no-print lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              <HireWorkerForm
                workerId={worker.id}
                workerName={worker.user.name}
                workerTrade={worker.trade}
                workerCity={worker.city}
                workerArea={worker.area}
                viewerRole={session?.role ?? null}
                isSelf={session?.userId === worker.user.id}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
