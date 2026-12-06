"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Send, CheckCircle2, Lock } from "lucide-react";

export function HireWorkerForm({
  workerId,
  workerName,
  workerTrade,
  workerCity,
  workerArea,
  viewerRole,
  isSelf,
}: {
  workerId: string;
  workerName: string;
  workerTrade: string;
  workerCity: string;
  workerArea: string;
  viewerRole: "WORKER" | "CUSTOMER" | null;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState(workerArea);
  const [budgetEstimate, setBudgetEstimate] = useState("900");
  const [preferredDate, setPreferredDate] = useState("2026-12-08");
  const [urgency, setUrgency] = useState<"NORMAL" | "URGENT">("NORMAL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);

  if (isSelf) {
    return (
      <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-5 text-sm text-blue-100">
        <p className="font-bold text-white">This is your public QR identity card.</p>
        <p className="mt-1 text-xs text-blue-200/80">
          Share or print this QR code so customers can inspect your work history and send direct requests.
        </p>
        <Link
          href="/dashboard/worker"
          className="mt-3 inline-flex rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Edit Profile &amp; Manage Requests
        </Link>
      </div>
    );
  }

  if (!viewerRole) {
    return (
      <div
        id="hire"
        className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-lg backdrop-blur-sm"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Lock className="h-4 w-4 text-blue-400" />
          Send a Job Request to {workerName}
        </div>
        <p className="mt-1.5 text-sm text-zinc-400">
          Sign in as a Customer (or use a 1-click Demo Customer account) to book {workerName} and track job progress.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/login"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500"
          >
            Sign In / Demo Customer
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
          >
            Register as Customer
          </Link>
        </div>
      </div>
    );
  }

  if (viewerRole === "WORKER") {
    return (
      <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 text-xs text-zinc-400">
        You are signed in as a Worker. Only Customer accounts can submit job requests.
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerId,
          title,
          tradeNeeded: workerTrade,
          description,
          city: workerCity,
          area,
          budgetEstimate: Number(budgetEstimate) || null,
          preferredDate,
          urgency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send job request.");
        return;
      }
      setCreatedId(data.job.id);
      router.refresh();
    } catch {
      setError("Network error while sending request.");
    } finally {
      setLoading(false);
    }
  }

  if (createdId) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
        <div className="flex items-center gap-2 text-base font-bold text-emerald-300">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          Job Request Sent to {workerName}!
        </div>
        <p className="mt-1.5 text-sm text-emerald-100/80">
          Track its status in your Customer Dashboard. If {workerName} accepts and has enabled phone sharing consent, their contact number will unlock there.
        </p>
        <Link
          href="/dashboard/customer"
          className="mt-4 inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          Go to Customer Dashboard
        </Link>
      </div>
    );
  }

  return (
    <form
      id="hire"
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-lg backdrop-blur-sm"
    >
      <h3 className="text-lg font-bold text-white">
        Request Work from {workerName}
      </h3>
      <p className="mt-1 text-xs text-zinc-400">
        Direct booking · Worker reviews and accepts before phone numbers are shared.
      </p>

      {error && (
        <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="mt-4 space-y-3">
        <div>
          <label className="block text-xs font-semibold text-zinc-300">
            Job Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Fix kitchen switchboard & inverter line"
            className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300">
            Work Description *
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the issue, tools/materials if any, and access notes..."
            className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Locality / Area ({workerCity}) *
            </label>
            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Estimated Budget (₹)
            </label>
            <input
              type="number"
              min={100}
              value={budgetEstimate}
              onChange={(e) => setBudgetEstimate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Preferred Date
            </label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Urgency
            </label>
            <select
              value={urgency}
              onChange={(e) =>
                setUrgency(e.target.value === "URGENT" ? "URGENT" : "NORMAL")
              }
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
            >
              <option value="NORMAL">Normal (1–3 days)</option>
              <option value="URGENT">Urgent (Same Day / Next Morning)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {loading ? "Sending Request..." : "Send Job Request"}
        </button>
      </div>
    </form>
  );
}
