import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateActivityScore } from "@/lib/trust";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to submit a review." },
      { status: 401 }
    );
  }
  if (session.role !== "CUSTOMER") {
    return NextResponse.json(
      { error: "Only customers can leave job reviews." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const jobId = String(body.jobId ?? "");
    const rating = Math.round(Number(body.rating ?? 0));
    const comment = String(body.comment ?? "").trim();

    if (!jobId || rating < 1 || rating > 5 || comment.length < 3) {
      return NextResponse.json(
        { error: "Please provide a 1-5 rating and a brief comment." },
        { status: 400 }
      );
    }

    const job = await prisma.jobRequest.findUnique({
      where: { id: jobId },
      include: { review: true },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    if (job.customerId !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (job.status !== "COMPLETED" || !job.workerId) {
      return NextResponse.json(
        { error: "You can only review a completed job." },
        { status: 400 }
      );
    }

    if (job.review) {
      return NextResponse.json(
        { error: "This job has already been reviewed." },
        { status: 409 }
      );
    }

    const worker = await prisma.workerProfile.findUnique({
      where: { id: job.workerId },
      include: { workProofs: { select: { id: true } } },
    });

    if (!worker) {
      return NextResponse.json({ error: "Worker not found." }, { status: 404 });
    }

    const newTotalRatings = worker.totalRatings + 1;
    const newAvgRating = Number(
      (
        (worker.avgRating * worker.totalRatings + rating) /
        newTotalRatings
      ).toFixed(2)
    );

    const newTrustScore = calculateActivityScore({
      bio: worker.bio,
      skills: worker.skills,
      area: worker.area,
      city: worker.city,
      workProofCount: worker.workProofs.length,
      completedJobsCount: worker.completedJobsCount,
      avgRating: newAvgRating,
      totalRatings: newTotalRatings,
    });

    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          jobId: job.id,
          workerId: worker.id,
          customerId: session.userId,
          rating,
          comment,
          isDemo: false,
        },
      });

      await tx.workerProfile.update({
        where: { id: worker.id },
        data: {
          totalRatings: newTotalRatings,
          avgRating: newAvgRating,
          trustScore: newTrustScore,
        },
      });

      return created;
    });

    return NextResponse.json(
      {
        review,
        workerStats: {
          avgRating: newAvgRating,
          totalRatings: newTotalRatings,
          trustScore: newTrustScore,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json({ error: "Failed to save review." }, { status: 500 });
  }
}
