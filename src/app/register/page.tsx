"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HardHat, Home, ArrowRight, ShieldCheck } from "lucide-react";
import { CITIES, TRADES } from "@/lib/constants";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"WORKER" | "CUSTOMER">("WORKER");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("Bengaluru");

  const [trade, setTrade] = useState("ELECTRICIAN");
  const [area, setArea] = useState("");
  const [experienceYears, setExperienceYears] = useState("3");
  const [dailyRateMin, setDailyRateMin] = useState("700");
  const [dailyRateMax, setDailyRateMax] = useState("1100");
  const [skills, setSkills] = useState("");
  const [languages, setLanguages] = useState("Hindi, English");
  const [bio, setBio] = useState("");
  const [sharePhoneWithHiredClients, setSharePhoneWithHiredClients] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name,
          phone,
          password,
          city,
          ...(role === "WORKER"
            ? {
                trade,
                area,
                experienceYears: Number(experienceYears),
                dailyRateMin: Number(dailyRateMin),
                dailyRateMax: Number(dailyRateMax),
                skills,
                languages,
                bio,
                sharePhoneWithHiredClients,
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      router.push(
        role === "WORKER" ? "/dashboard/worker" : "/dashboard/customer"
      );
      router.refresh();
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0b0f17] px-4 py-10 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
        <Link href="/" className="text-sm font-semibold text-blue-400 hover:underline">
          &larr; Back to KAAM-SETU
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-white">Join KAAM-SETU</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Workers get an instant QR professional ID card. Customers can hire skilled tradespeople or post jobs.
        </p>

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("WORKER")}
            className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition ${
              role === "WORKER"
                ? "border-blue-500 bg-blue-500/10"
                : "border-white/10 bg-white/[0.02] hover:border-white/20"
            }`}
          >
            <HardHat
              className={`h-6 w-6 ${
                role === "WORKER" ? "text-blue-400" : "text-zinc-400"
              }`}
            />
            <span className="mt-2 text-sm font-bold text-white">
              I am a Skilled Worker
            </span>
            <span className="text-xs text-zinc-400">
              Get a free QR ID card &amp; work requests
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRole("CUSTOMER")}
            className={`flex flex-col items-start rounded-xl border-2 p-4 text-left transition ${
              role === "CUSTOMER"
                ? "border-violet-500 bg-violet-500/10"
                : "border-white/10 bg-white/[0.02] hover:border-white/20"
            }`}
          >
            <Home
              className={`h-6 w-6 ${
                role === "CUSTOMER" ? "text-violet-400" : "text-zinc-400"
              }`}
            />
            <span className="mt-2 text-sm font-bold text-white">
              I need a Worker
            </span>
            <span className="text-xs text-zinc-400">
              Homeowner, business, or site contractor
            </span>
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-300">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rajesh Verma"
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">
                10-Digit Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-zinc-300">
                City *
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300">
                Password or 4+ digit PIN *
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {role === "WORKER" && (
            <div className="space-y-4 rounded-xl border border-white/10 bg-zinc-950/50 p-4">
              <h2 className="text-sm font-bold text-white">
                Your Trade &amp; Digital Card Details
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Primary Trade
                  </label>
                  <select
                    value={trade}
                    onChange={(e) => setTrade(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  >
                    {TRADES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label} ({t.hindi})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Locality / Area *
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Indiranagar / Kothrud"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Min Daily Rate (₹)
                  </label>
                  <input
                    type="number"
                    min={200}
                    value={dailyRateMin}
                    onChange={(e) => setDailyRateMin(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Max Daily Rate (₹)
                  </label>
                  <input
                    type="number"
                    min={200}
                    value={dailyRateMax}
                    onChange={(e) => setDailyRateMax(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g. House Wiring, MCB Panel, Inverter"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Languages Spoken
                  </label>
                  <input
                    type="text"
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                    placeholder="e.g. Hindi, Kannada"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Short Work Bio (you can refine with AI inside your dashboard)
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe the work you specialize in..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-zinc-100"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-zinc-900 p-3 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={sharePhoneWithHiredClients}
                  onChange={(e) => setSharePhoneWithHiredClients(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-blue-500"
                />
                <span>
                  <strong className="text-white">Phone Privacy Consent:</strong> Never show my phone number publicly. Share it <em>only</em> with customers whose job request I accept.
                </span>
              </label>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-zinc-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            New profiles are labeled <strong className="text-white">Self-Declared</strong> until you build completed job history on the platform.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
          >
            {loading
              ? "Creating account..."
              : role === "WORKER"
              ? "Create My Worker QR Identity"
              : "Create Customer Account"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-400">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-blue-400 hover:underline">
            Sign in or use Judge Demo Accounts
          </Link>
        </p>
      </div>
    </div>
  );
}
