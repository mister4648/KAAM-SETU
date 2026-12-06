"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PlusCircle,
  ClipboardList,
  Sparkles,
  Star,
  Phone,
  Lock,
  ExternalLink,
  XCircle,
} from "lucide-react";
import { CITIES, TRADES, getTradeMeta } from "@/lib/constants";
import { AiJobMatcher } from "@/components/AiJobMatcher";

interface CustomerJobItem {
  id: string;
  title: string;
  tradeNeeded: string;
  description: string;
  city: string;
  area: string;
  budgetEstimate: number | null;
  preferredDate: string | null;
  urgency: string;
  status: string;
  isDemo: boolean;
  worker: {
    id: string;
    publicCode: string;
    trade: string;
    area: string;
    city: string;
    isDemo: boolean;
    name: string;
    consentedPhone: string | null;
  } | null;
  review: {
    id: string;
    rating: number;
    comment: string;
  } | null;
}

export function CustomerDashboardClient({
  customerName,
  customerCity,
  isDemo,
  initialJobs,
}: {
  customerName: string;
  customerCity: string;
  isDemo: boolean;
  initialJobs: CustomerJobItem[];
}) {
  const router = useRouter();
  const [jobs, setJobs] = useState(initialJobs);
  const [title, setTitle] = useState("");
  const [tradeNeeded, setTradeNeeded] = useState("ELECTRICIAN");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState(customerCity || "Bengaluru");
  const [area, setArea] = useState("");
  const [budgetEstimate, setBudgetEstimate] = useState("1000");
  const [preferredDate, setPreferredDate] = useState("2026-12-09");
  const [urgency, setUrgency] = useState<"NORMAL" | "URGENT">("NORMAL");
  const [posting, setPosting] = useState(false);

  const [reviewJobId, setReviewJobId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function refreshJobs() {
    const res = await fetch("/api/jobs");
    if (res.ok) {
      const data = await res.json();
      setJobs(data.jobs ?? []);
    }
  }

  async function handlePostJob(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setPosting(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          tradeNeeded,
          description,
          city,
          area,
          budgetEstimate: Number(budgetEstimate) || null,
          preferredDate,
          urgency,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to post job.");
        return;
      }
      setTitle("");
      setDescription("");
      setArea("");
      setStatusMsg(
        "Open job posted! Matching workers can now accept it from their dashboard."
      );
      await refreshJobs();
      router.refresh();
    } catch {
      setErrorMsg("Network error posting job.");
    } finally {
      setPosting(false);
    }
  }

  async function handleCancelJob(jobId: string) {
    setErrorMsg("");
    setStatusMsg("");
    const res = await fetch(`/api/jobs/${jobId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL" }),
    });
    if (res.ok) {
      await refreshJobs();
      setStatusMsg("Job request cancelled.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setErrorMsg(data.error || "Unable to cancel job request.");
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewJobId) return;
    setErrorMsg("");
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: reviewJobId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit review.");
        return;
      }
      setReviewJobId(null);
      setComment("");
      setRating(5);
      setStatusMsg("Thank you! Your review updated the worker's Activity Score.");
      await refreshJobs();
      router.refresh();
    } catch {
      setErrorMsg("Network error submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-lg backdrop-blur-sm">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">
              Welcome, {customerName}
            </h1>
            {isDemo && (
              <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-xs font-bold text-violet-300">
                Customer Demo
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Post open jobs, match workers with AI, track bookings, and review completed work.
          </p>
        </div>
        <Link
          href="/workers"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500"
        >
          Browse Worker Directory
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Post a Job + Track Requests */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handlePostJob}
          className="space-y-3.5 rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-lg lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <PlusCircle className="h-5 w-5 text-blue-400" />
            Post an Open Job
          </div>
          <p className="text-xs text-zinc-400">
            Broadcast your requirement to skilled workers matching the trade.
          </p>

          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bathroom tap leakage & pipe joint"
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Trade Needed
              </label>
              <select
                value={tradeNeeded}
                onChange={(e) => setTradeNeeded(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              >
                {TRADES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Locality / Area *
              </label>
              <input
                type="text"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Indiranagar"
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Budget Estimate (₹)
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
                <option value="NORMAL">Normal</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what needs fixing..."
              className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={posting}
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
          >
            {posting ? "Posting Job..." : "Post Open Job"}
          </button>
        </form>

        {/* Job List */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <ClipboardList className="h-5 w-5 text-violet-400" />
            My Job Requests &amp; Bookings ({jobs.length})
          </div>

          {jobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
              You haven&apos;t posted or requested any jobs yet.
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-white/10 bg-zinc-900/75 p-5 shadow-lg"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-white">{job.title}</h3>
                    <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-300">
                      {getTradeMeta(job.tradeNeeded).label}
                    </span>
                    {job.isDemo && (
                      <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                        Demo Record
                      </span>
                    )}
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-zinc-200">
                    {job.status}
                  </span>
                </div>

                <p className="mt-1.5 text-sm text-zinc-300">{job.description}</p>
                <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-zinc-400">
                  <span>
                    {job.area}, {job.city}
                  </span>
                  {job.budgetEstimate && <span>Budget: ₹{job.budgetEstimate}</span>}
                  {job.preferredDate && <span>Date: {job.preferredDate}</span>}
                </div>

                {job.worker && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-zinc-950/60 p-3 text-xs">
                    <div>
                      <span className="text-zinc-400">Worker: </span>
                      <Link
                        href={`/w/${job.worker.publicCode}`}
                        className="font-bold text-blue-300 hover:underline"
                      >
                        {job.worker.name} ({job.worker.publicCode})
                      </Link>
                    </div>

                    {job.worker.consentedPhone ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                        <Phone className="h-3.5 w-3.5" />
                        +91 {job.worker.consentedPhone}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-zinc-400">
                        <Lock className="h-3.5 w-3.5" />
                        {["ACCEPTED", "IN_PROGRESS", "COMPLETED"].includes(job.status)
                          ? "Worker kept phone private"
                          : "Phone unlocks after acceptance (if consented)"}
                      </span>
                    )}
                  </div>
                )}

                {job.review && (
                  <div className="mt-3 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3 text-xs text-violet-200">
                    <strong className="text-white">
                      Your Review ({job.review.rating}/5★):
                    </strong>{" "}
                    {job.review.comment}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {["OPEN", "PENDING"].includes(job.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancelJob(job.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Request
                    </button>
                  )}

                  {job.status === "COMPLETED" && !job.review && (
                    <button
                      type="button"
                      onClick={() => setReviewJobId(job.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Leave Review
                    </button>
                  )}
                </div>

                {reviewJobId === job.id && (
                  <form
                    onSubmit={handleSubmitReview}
                    className="mt-3 space-y-2.5 rounded-xl border border-violet-500/30 bg-zinc-950/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Rate this completed work
                      </span>
                      <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="rounded-lg border border-white/10 bg-zinc-900 px-2 py-1 text-xs font-semibold text-zinc-100"
                      >
                        <option value={5}>5 ★ Excellent</option>
                        <option value={4}>4 ★ Good</option>
                        <option value={3}>3 ★ Average</option>
                        <option value={2}>2 ★ Needs Improvement</option>
                        <option value={1}>1 ★ Poor</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share punctuality, quality, and pricing feedback..."
                      className="w-full rounded-xl border border-white/10 bg-zinc-900 p-2.5 text-xs text-zinc-100"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        {submittingReview ? "Submitting..." : "Submit Review"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewJobId(null)}
                        className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Embedded AI Job Matcher */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-300">
          <Sparkles className="h-4 w-4 text-violet-400" />
          Need a recommendation right now?
        </div>
        <AiJobMatcher compact />
      </section>
    </div>
  );
}
