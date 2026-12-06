import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TRADES } from "@/lib/constants";
import { calculateActivityScore } from "@/lib/trust";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "WORKER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.workerProfile.findUnique({
    where: { userId: session.userId },
    include: {
      user: { select: { name: true, city: true, isDemo: true } },
      workProofs: { orderBy: { completedAt: "desc" } },
    },
  });

  if (!profile) {
    return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
  }

  return NextResponse.json({ profile });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "WORKER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const existing = await prisma.workerProfile.findUnique({
      where: { userId: session.userId },
      include: { workProofs: { select: { id: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const body = await req.json();

    const name =
      typeof body.name === "string" && body.name.trim().length >= 2
        ? body.name.trim()
        : undefined;
    const trade =
      typeof body.trade === "string" && TRADES.some((t) => t.value === body.trade)
        ? body.trade
        : existing.trade;
    const city =
      typeof body.city === "string" && body.city.trim()
        ? body.city.trim()
        : existing.city;
    const area =
      typeof body.area === "string" && body.area.trim()
        ? body.area.trim()
        : existing.area;
    const experienceYears =
      body.experienceYears !== undefined
        ? Math.max(0, Math.min(50, Number(body.experienceYears) || 0))
        : existing.experienceYears;
    const dailyRateMin =
      body.dailyRateMin !== undefined
        ? Math.max(200, Number(body.dailyRateMin) || 500)
        : existing.dailyRateMin;
    const dailyRateMax =
      body.dailyRateMax !== undefined
        ? Math.max(dailyRateMin, Number(body.dailyRateMax) || dailyRateMin)
        : Math.max(dailyRateMin, existing.dailyRateMax);
    const bio =
      typeof body.bio === "string" ? body.bio.trim() : existing.bio;
    const skills =
      typeof body.skills === "string" ? body.skills.trim() : existing.skills;
    const languages =
      typeof body.languages === "string" ? body.languages.trim() : existing.languages;
    const isAvailable =
      typeof body.isAvailable === "boolean"
        ? body.isAvailable
        : existing.isAvailable;
    const sharePhoneWithHiredClients =
      typeof body.sharePhoneWithHiredClients === "boolean"
        ? body.sharePhoneWithHiredClients
        : existing.sharePhoneWithHiredClients;

    const trustScore = calculateActivityScore({
      bio,
      skills,
      area,
      city,
      workProofCount: existing.workProofs.length,
      completedJobsCount: existing.completedJobsCount,
      avgRating: existing.avgRating,
      totalRatings: existing.totalRatings,
    });

    const updated = await prisma.$transaction(async (tx) => {
      if (name) {
        await tx.user.update({
          where: { id: session.userId },
          data: { name, city },
        });
      }
      return tx.workerProfile.update({
        where: { id: existing.id },
        data: {
          trade,
          city,
          area,
          experienceYears,
          dailyRateMin,
          dailyRateMax,
          bio,
          skills,
          languages,
          isAvailable,
          sharePhoneWithHiredClients,
          trustScore,
        },
        include: {
          user: { select: { name: true, city: true, isDemo: true } },
        },
      });
    });

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error("PATCH /api/workers/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update worker profile." },
      { status: 500 }
    );
  }
}
