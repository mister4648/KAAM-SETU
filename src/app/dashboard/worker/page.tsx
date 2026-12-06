import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WorkerDashboardClient } from "@/components/WorkerDashboardClient";

export const dynamic = "force-dynamic";

export default async function WorkerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "WORKER") {
    redirect("/dashboard/customer");
  }

  const profile = await prisma.workerProfile.findUnique({
    where: { userId: user.id },
    include: {
      user: { select: { name: true, city: true, isDemo: true } },
      workProofs: { orderBy: { completedAt: "desc" } },
    },
  });

  if (!profile) {
    redirect("/register");
  }

  const [assignedJobs, openJobs] = await Promise.all([
    prisma.jobRequest.findMany({
      where: { workerId: profile.id },
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true, city: true } },
        review: { select: { rating: true, comment: true } },
      },
    }),
    prisma.jobRequest.findMany({
      where: {
        workerId: null,
        status: "OPEN",
        tradeNeeded: profile.trade,
      },
      orderBy: { createdAt: "desc" },
      include: {
        customer: { select: { name: true, city: true } },
      },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0f17] text-zinc-100">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <WorkerDashboardClient
          initialProfile={profile}
          initialAssignedJobs={assignedJobs}
          initialOpenJobs={openJobs}
        />
      </main>
      <Footer />
    </div>
  );
}
