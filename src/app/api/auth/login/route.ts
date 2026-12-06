import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = normalizePhone(String(body.phone ?? ""));
    const password = String(body.password ?? "");
    const demoQuickLogin = Boolean(body.demoQuickLogin);

    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { phone },
      include: { workerProfile: { select: { publicCode: true } } },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid mobile number or password." },
        { status: 401 }
      );
    }

    if (demoQuickLogin) {
      if (!user.isDemo) {
        return NextResponse.json(
          { error: "Quick login is restricted to demo evaluation accounts." },
          { status: 403 }
        );
      }
    } else {
      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid mobile number or password." },
          { status: 401 }
        );
      }
    }

    const role = user.role === "WORKER" ? "WORKER" : "CUSTOMER";
    const token = await signSessionToken({
      userId: user.id,
      role,
      name: user.name,
      isDemo: user.isDemo,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        role,
        city: user.city,
        isDemo: user.isDemo,
        publicCode: user.workerProfile?.publicCode ?? null,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Sign in failed. Please try again." },
      { status: 500 }
    );
  }
}
