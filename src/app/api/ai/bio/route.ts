import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { generateWorkerBioWithAI } from "@/lib/ai";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "WORKER") {
    return NextResponse.json(
      { error: "Only signed-in workers can use the AI Bio Assistant." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const result = await generateWorkerBioWithAI({
      name: session.name,
      trade: String(body.trade ?? "GENERAL"),
      experienceYears: Number(body.experienceYears ?? 2) || 2,
      city: String(body.city ?? "Bengaluru"),
      area: String(body.area ?? "City Center"),
      roughNotes: String(body.roughNotes ?? ""),
      languages: String(body.languages ?? "Hindi"),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI bio error:", error);
    return NextResponse.json(
      { error: "Unable to generate bio right now." },
      { status: 500 }
    );
  }
}
