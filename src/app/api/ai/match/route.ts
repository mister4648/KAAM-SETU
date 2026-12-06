import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { matchWorkersWithAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const query = String(body.query ?? "").trim();

    if (query.length < 3) {
      return NextResponse.json(
        { error: "Please describe the work you need (at least 3 characters)." },
        { status: 400 }
      );
    }

    const workers = await prisma.workerProfile.findMany({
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
        completedJobsCount: true,
        isDemo: true,
        user: { select: { name: true } },
      },
    });

    const formatted = workers.map((w) => ({
      ...w,
      name: w.user.name,
    }));

    const result = await matchWorkersWithAI(query, formatted);
    return NextResponse.json(result);
  } catch (error) {
    console.error("AI match error:", error);
    return NextResponse.json(
      { error: "Unable to match workers right now." },
      { status: 500 }
    );
  }
}
