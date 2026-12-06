import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const trade = (searchParams.get("trade") ?? "").trim().toUpperCase();
    const city = (searchParams.get("city") ?? "").trim();
    const availableOnly = searchParams.get("available") === "true";

    const workers = await prisma.workerProfile.findMany({
      where: {
        ...(trade && trade !== "ALL" ? { trade } : {}),
        ...(city && city !== "ALL" ? { city } : {}),
        ...(availableOnly ? { isAvailable: true } : {}),
      },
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
        user: {
          select: {
            name: true,
            // Never expose phone or email publicly
          },
        },
        workProofs: {
          take: 2,
          orderBy: { completedAt: "desc" },
          select: {
            id: true,
            title: true,
            imageUrl: true,
            isDemo: true,
          },
        },
      },
    });

    const filtered = q
      ? workers.filter((w) => {
          const text =
            `${w.user.name} ${w.trade} ${w.city} ${w.area} ${w.skills} ${w.bio} ${w.publicCode}`.toLowerCase();
          return text.includes(q);
        })
      : workers;

    return NextResponse.json({
      workers: filtered.map((w) => ({
        ...w,
        name: w.user.name,
      })),
    });
  } catch (error) {
    console.error("GET /api/workers error:", error);
    return NextResponse.json({ error: "Failed to fetch workers." }, { status: 500 });
  }
}
