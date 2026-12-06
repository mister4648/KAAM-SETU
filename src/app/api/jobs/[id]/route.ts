import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateActivityScore } from "@/lib/trust";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const action = String(body.action ?? "").toUpperCase();

    const job = await prisma.jobRequest.findUnique({ where: { id } });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (session.role === "CUSTOMER") {
      if (job.customerId !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "CANCEL" && ["OPEN", "PENDING"].includes(job.status)) {
        const updated = await prisma.jobRequest.update({
          where: { id: job.id },
          data: { status: "CANCELLED" },
        });
        return NextResponse.json({ job: updated });
      }
      return NextResponse.json(
        { error: "Customers can only cancel open or pending requests." },
        { status: 400 }
      );
    }

    // WORKER actions
    const worker = await prisma.workerProfile.findUnique({
      where: { userId: session.userId },
      include: { workProofs: { select: { id: true } } },
    });

    if (!worker) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    if (action === "CLAIM") {
      if (job.status !== "OPEN" || job.workerId !== null) {
        return NextResponse.json(
          { error: "This open job has already been claimed or closed." },
          { status: 409 }
        );
      }
      if (job.tradeNeeded !== worker.trade) {
        return NextResponse.json(
          { error: "Only workers matching this job's trade can claim it." },
          { status: 403 }
        );
      }
      const claimRes = await prisma.jobRequest.updateMany({
        where: { id: job.id, status: "OPEN", workerId: null },
        data: { workerId: worker.id, status: "ACCEPTED" },
      });
      if (claimRes.count === 0) {
        return NextResponse.json(
          { error: "This open job was just claimed by another worker." },
          { status: 409 }
        );
      }
      const updated = await prisma.jobRequest.findUnique({ where: { id: job.id } });
      return NextResponse.json({ job: updated });
    }

    if (job.workerId !== worker.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (action === "ACCEPT" && job.status === "PENDING") {
      const updated = await prisma.jobRequest.update({
        where: { id: job.id },
        data: { status: "ACCEPTED" },
      });
      return NextResponse.json({ job: updated });
    }

    if (action === "DECLINE" && job.status === "PENDING") {
      const updated = await prisma.jobRequest.update({
        where: { id: job.id },
        data: { status: "CANCELLED" },
      });
      return NextResponse.json({ job: updated });
    }

    if (action === "START" && job.status === "ACCEPTED") {
      const updated = await prisma.jobRequest.update({
        where: { id: job.id },
        data: { status: "IN_PROGRESS" },
      });
      return NextResponse.json({ job: updated });
    }

    if (action === "COMPLETE" && ["ACCEPTED", "IN_PROGRESS"].includes(job.status)) {
      const result = await prisma.$transaction(async (tx) => {
        const transitioned = await tx.jobRequest.updateMany({
          where: {
            id: job.id,
            workerId: worker.id,
            status: { in: ["ACCEPTED", "IN_PROGRESS"] },
          },
          data: { status: "COMPLETED" },
        });
        if (transitioned.count === 0) {
          return null;
        }

        const newCompletedCount = worker.completedJobsCount + 1;
        const newScore = calculateActivityScore({
          bio: worker.bio,
          skills: worker.skills,
          area: worker.area,
          city: worker.city,
          workProofCount: worker.workProofs.length,
          completedJobsCount: newCompletedCount,
          avgRating: worker.avgRating,
          totalRatings: worker.totalRatings,
        });

        await tx.workerProfile.update({
          where: { id: worker.id },
          data: {
            completedJobsCount: newCompletedCount,
            trustScore: newScore,
          },
        });

        return tx.jobRequest.findUnique({ where: { id: job.id } });
      });

      if (!result) {
        return NextResponse.json(
          { error: "Job is already completed or no longer active." },
          { status: 409 }
        );
      }

      return NextResponse.json({ job: result });
    }

    return NextResponse.json({ error: "Invalid state transition." }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/jobs/[id] error:", error);
    return NextResponse.json({ error: "Failed to update job." }, { status: 500 });
  }
}
