"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Phone, Sparkles, UserCheck, ArrowRight } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push(
        data.user.role === "WORKER" ? "/dashboard/worker" : "/dashboard/customer"
      );
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin(demoPhone: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: demoPhone, demoQuickLogin: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed.");
        return;
      }
      router.push(
        data.user.role === "WORKER" ? "/dashboard/worker" : "/dashboard/customer"
      );
      router.refresh();
    } catch {
      setError("Network error during demo login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0f17] px-4 py-12 text-zinc-100 sm:px-6">
      <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
        {/* Standard Sign In */}
        <div className="rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-xl backdrop-blur-sm sm:p-8">
          <Link href="/" className="text-sm font-semibold text-blue-400 hover:underline">
            &larr; Back to KAAM-SETU
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-white">Sign in to your account</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Access your worker QR identity, job requests, or customer bookings.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300">
                10-Digit Mobile Number
              </label>
              <div className="relative mt-1">
                <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9800010001"
                  className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-2.5 pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">
                Password or PIN
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password or PIN"
                  className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-2.5 pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-400">
            New to KAAM-SETU?{" "}
            <Link href="/register" className="font-semibold text-blue-400 hover:underline">
              Create free Worker or Customer account
            </Link>
          </p>
        </div>

        {/* Judge / Evaluator Demo Accounts */}
        <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-br from-zinc-900 via-[#121629] to-[#1a1333] p-6 text-white shadow-xl sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            Hackathon Judge Quick Access
          </div>
          <h2 className="mt-3 text-xl font-bold">1-Click Demo Accounts</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Test both the Worker QR Card + Job Inbox and Customer AI Job Matching immediately. Demo profiles are clearly badged as sample records.
          </p>

          <div className="mt-5 space-y-3">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.phone}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin(acc.phone)}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3.5 text-left transition hover:border-blue-400/50 hover:bg-white/10 disabled:opacity-60"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white">{acc.label}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Mobile: {acc.phone} · Password: <code className="text-blue-300">demo1234</code>
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-2.5 py-1 text-xs font-bold text-white">
                  <UserCheck className="h-3.5 w-3.5" />
                  {acc.badge}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
