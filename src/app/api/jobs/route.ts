import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TRADES } from "@/lib/constants";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (session.role === "CUSTOMER") {
      const jobs = await prisma.jobRequest.findMany({
        where: { customerId: session.userId },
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
          review: true,
        },
      });

      const safeJobs = jobs.map((job) => {
        const canRevealPhone =
          Boolean(job.worker?.sharePhoneWithHiredClients) &&
          ["ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(job.status);

        return {
          ...job,
          worker: job.worker
            ? {
                id: job.worker.id,
                publicCode: job.worker.publicCode,
                trade: job.worker.trade,
                area: job.worker.area,
                city: job.worker.city,
                isDemo: job.worker.isDemo,
                name: job.worker.user.name,
                // Strictly gate phone behind worker consent AND accepted/active job status
                consentedPhone: canRevealPhone ? job.worker.user.phone : null,
              }
            : null,
        };
      });

      return NextResponse.json({ jobs: safeJobs });
    }

    // WORKER view
    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.userId },
    });

    if (!profile) {
      return NextResponse.json({ error: "Worker profile not found" }, { status: 404 });
    }

    const [assignedJobs, openJobs] = await Promise.all([
      prisma.jobRequest.findMany({
        where: { workerId: profile.id },
        orderBy: { createdAt: "desc" },
        include: {
          customer: { select: { name: true, city: true } },
          review: true,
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

    return NextResponse.json({ assignedJobs, openJobs });
  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to load jobs." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in as a Customer to post or request a job." },
      { status: 401 }
    );
  }
  if (session.role !== "CUSTOMER") {
    return NextResponse.json(
      { error: "Only customer accounts can post or request jobs." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const city = String(body.city ?? "").trim() || "Bengaluru";
    const area = String(body.area ?? "").trim() || "City Center";
    const workerId = body.workerId ? String(body.workerId) : null;
    const tradeNeeded = TRADES.some((t) => t.value === body.tradeNeeded)
      ? String(body.tradeNeeded)
      : "GENERAL";
    let budgetEstimate: number | null = null;
    if (body.budgetEstimate !== undefined && body.budgetEstimate !== null && body.budgetEstimate !== "") {
      const parsedBudget = Number(body.budgetEstimate);
      if (!Number.isFinite(parsedBudget) || parsedBudget < 1) {
        return NextResponse.json(
          { error: "Budget estimate must be a positive amount." },
          { status: 400 }
        );
      }
      budgetEstimate = Math.round(parsedBudget);
    }
    const preferredDate = body.preferredDate ? String(body.preferredDate) : null;
    const urgency = body.urgency === "URGENT" ? "URGENT" : "NORMAL";

    if (title.length < 3 || description.length < 5) {
      return NextResponse.json(
        { error: "Please provide a clear job title and work description." },
        { status: 400 }
      );
    }

    if (workerId) {
      const targetWorker = await prisma.workerProfile.findUnique({
        where: { id: workerId },
      });
      if (!targetWorker) {
        return NextResponse.json({ error: "Selected worker not found." }, { status: 404 });
      }
    }

    const job = await prisma.jobRequest.create({
      data: {
        customerId: session.userId,
        workerId,
        title,
        tradeNeeded,
        description,
        city,
        area,
        budgetEstimate,
        preferredDate,
        urgency,
        status: workerId ? "PENDING" : "OPEN",
        isDemo: false,
      },
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    console.error("POST /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to create job request." }, { status: 500 });
  }
}
