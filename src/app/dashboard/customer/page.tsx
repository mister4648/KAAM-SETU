import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CustomerDashboardClient } from "@/components/CustomerDashboardClient";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "CUSTOMER") {
    redirect("/dashboard/worker");
  }

  const jobs = await prisma.jobRequest.findMany({
    where: { customerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      worker: {
        select: {
          id: true,
          publicCode: true,
          trade: true,
          area: true,
          city: true,
          sharePhoneWithHiredClients: true,
          isDemo: true,
          user: { select: { name: true, phone: true } },
        },
      },
      review: {
        select: { id: true, rating: true, comment: true },
      },
    },
  });

  const safeJobs = jobs.map((job) => {
    const canRevealPhone =
      Boolean(job.worker?.sharePhoneWithHiredClients) &&
      ["ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(job.status);

    return {
      id: job.id,
      title: job.title,
      tradeNeeded: job.tradeNeeded,
      description: job.description,
      city: job.city,
      area: job.area,
      budgetEstimate: job.budgetEstimate,
      preferredDate: job.preferredDate,
      urgency: job.urgency,
      status: job.status,
      isDemo: job.isDemo,
      worker: job.worker
        ? {
            id: job.worker.id,
            publicCode: job.worker.publicCode,
            trade: job.worker.trade,
            area: job.worker.area,
            city: job.worker.city,
            isDemo: job.worker.isDemo,
            name: job.worker.user.name,
            consentedPhone: canRevealPhone ? job.worker.user.phone : null,
          }
        : null,
      review: job.review,
    };
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0f17] text-zinc-100">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <CustomerDashboardClient
          customerName={user.name}
          customerCity={user.city}
          isDemo={user.isDemo}
          initialJobs={safeJobs}
        />
      </main>
      <Footer />
    </div>
  );
}
