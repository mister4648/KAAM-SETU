import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WorkersDirectoryClient } from "@/components/WorkersDirectoryClient";

export const dynamic = "force-dynamic";

export default async function WorkersPage({
  searchParams,
}: {
  searchParams: Promise<{ trade?: string; city?: string }>;
}) {
  const sp = await searchParams;

  const rawWorkers = await prisma.workerProfile.findMany({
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

  const workers = rawWorkers.map((w) => ({
    ...w,
    name: w.user.name,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0f17] text-zinc-100">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Skilled Workforce Directory
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Browse tradespeople across Indian cities, inspect their QR identity profiles &amp; work proofs, and send a direct job request.
          </p>
        </div>

        <WorkersDirectoryClient
          initialWorkers={workers}
          initialTrade={sp.trade?.toUpperCase() || "ALL"}
          initialCity={sp.city || "ALL"}
        />
      </main>
      <Footer />
    </div>
  );
}
