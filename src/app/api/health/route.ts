import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const workerCount = await prisma.workerProfile.count();
    return NextResponse.json({ ok: true, workerCount });
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json({ ok: false, error: "Database unavailable" }, { status: 500 });
  }
}
