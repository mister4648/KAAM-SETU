import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { generatePublicCode, TRADES } from "@/lib/constants";
import { calculateActivityScore } from "@/lib/trust";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const phone = normalizePhone(String(body.phone ?? ""));
    const email = body.email ? String(body.email).trim().toLowerCase() : null;
    const password = String(body.password ?? "");
    const role = body.role === "WORKER" ? "WORKER" : "CUSTOMER";
    const city = String(body.city ?? "").trim() || "Bengaluru";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    if (password.length < 4) {
      return NextResponse.json(
        { error: "Password or PIN must be at least 4 characters." },
        { status: 400 }
      );
    }

    const existingPhone = await prisma.user.findUnique({ where: { phone } });
    if (existingPhone) {
      return NextResponse.json(
        { error: "An account with this mobile number already exists." },
        { status: 409 }
      );
    }

    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        return NextResponse.json(
          { error: "An account with this email already exists." },
          { status: 409 }
        );
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const validTrade = TRADES.some((t) => t.value === body.trade)
      ? String(body.trade)
      : "GENERAL";
    const area = String(body.area ?? "").trim() || "City Center";
    const experienceYears = Math.max(0, Math.min(50, Number(body.experienceYears ?? 1) || 1));
    const dailyRateMin = Math.max(200, Number(body.dailyRateMin ?? 600) || 600);
    const dailyRateMax = Math.max(dailyRateMin, Number(body.dailyRateMax ?? 1000) || 1000);
    const skills =
      String(body.skills ?? "").trim() || `${validTrade.toLowerCase()} service, repairs`;
    const bio =
      String(body.bio ?? "").trim() ||
      `Skilled ${validTrade.toLowerCase().replace("_", " ")} based in ${area}, ${city}.`;
    const languages = String(body.languages ?? "").trim() || "Hindi";
    const sharePhoneWithHiredClients = Boolean(body.sharePhoneWithHiredClients);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          phone,
          email,
          passwordHash,
          role,
          city,
          isDemo: false,
        },
      });

      if (role === "WORKER") {
        let publicCode = generatePublicCode(validTrade);
        // Ensure uniqueness
        for (let i = 0; i < 5; i++) {
          const dup = await tx.workerProfile.findUnique({ where: { publicCode } });
          if (!dup) break;
          publicCode = generatePublicCode(validTrade);
        }

        const trustScore = calculateActivityScore({
          bio,
          skills,
          area,
          city,
          workProofCount: 0,
          completedJobsCount: 0,
          avgRating: 0,
          totalRatings: 0,
        });

        await tx.workerProfile.create({
          data: {
            userId: user.id,
            publicCode,
            trade: validTrade,
            experienceYears,
            city,
            area,
            dailyRateMin,
            dailyRateMax,
            bio,
            skills,
            languages,
            isAvailable: true,
            sharePhoneWithHiredClients,
            credentialStatus: "SELF_DECLARED",
            trustScore,
            isDemo: false,
          },
        });
      }

      return user;
    });

    const token = await signSessionToken({
      userId: created.id,
      role: role,
      name: created.name,
      isDemo: false,
    });

    const response = NextResponse.json(
      {
        user: {
          id: created.id,
          name: created.name,
          role: created.role,
          city: created.city,
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
