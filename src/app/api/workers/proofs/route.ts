import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateActivityScore } from "@/lib/trust";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "WORKER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.userId },
      include: { workProofs: { select: { id: true } } },
    });

    if (!profile) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const location = String(body.location ?? "").trim() || `${profile.area}, ${profile.city}`;
    const imageUrl = String(body.imageUrl ?? "").trim();

    if (title.length < 3 || description.length < 5) {
      return NextResponse.json(
        { error: "Please provide a project title and brief description." },
        { status: 400 }
      );
    }

    if (!imageUrl.startsWith("/api/uploads/") && !imageUrl.startsWith("/demo/")) {
      return NextResponse.json(
        { error: "Please upload a valid project photo first." },
        { status: 400 }
      );
    }

    const newProofCount = profile.workProofs.length + 1;
    const newTrustScore = calculateActivityScore({
      bio: profile.bio,
      skills: profile.skills,
      area: profile.area,
      city: profile.city,
      workProofCount: newProofCount,
      completedJobsCount: profile.completedJobsCount,
      avgRating: profile.avgRating,
      totalRatings: profile.totalRatings,
    });

    const proof = await prisma.$transaction(async (tx) => {
      const created = await tx.workProof.create({
        data: {
          workerId: profile.id,
          title,
          description,
          location,
          imageUrl,
          isDemo: false,
        },
      });

      await tx.workerProfile.update({
        where: { id: profile.id },
        data: { trustScore: newTrustScore },
      });

      return created;
    });

    return NextResponse.json({ proof, trustScore: newTrustScore }, { status: 201 });
  } catch (error) {
    console.error("POST /api/workers/proofs error:", error);
    return NextResponse.json({ error: "Failed to save work proof." }, { status: 500 });
  }
}
