"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  QrCode,
  UserCog,
  Camera,
  Sparkles,
  CheckCircle2,
  XCircle,
  Play,
  Upload,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { CITIES, TRADES, getTradeMeta } from "@/lib/constants";
import { DigitalIdCard } from "@/components/DigitalIdCard";

interface WorkProofItem {
  id: string;
  title: string;
  description: string;
  location: string;
  imageUrl: string;
  isDemo: boolean;
}

interface WorkerProfileData {
  id: string;
  publicCode: string;
  trade: string;
  experienceYears: number;
  city: string;
  area: string;
  dailyRateMin: number;
  dailyRateMax: number;
  bio: string;
  skills: string;
  languages: string;
  isAvailable: boolean;
  sharePhoneWithHiredClients: boolean;
  credentialStatus: string;
  trustScore: number;
  avgRating: number;
  completedJobsCount: number;
  isDemo: boolean;
  user: {
    name: string;
    city: string;
    isDemo: boolean;
  };
  workProofs: WorkProofItem[];
}

interface AssignedJobItem {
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
  customer: { name: string; city: string };
  review: { rating: number; comment: string } | null;
}

interface OpenJobItem {
  id: string;
  title: string;
  tradeNeeded: string;
  description: string;
  city: string;
  area: string;
  budgetEstimate: number | null;
  preferredDate: string | null;
  urgency: string;
  customer: { name: string; city: string };
}

export function WorkerDashboardClient({
  initialProfile,
  initialAssignedJobs,
  initialOpenJobs,
}: {
  initialProfile: WorkerProfileData;
  initialAssignedJobs: AssignedJobItem[];
  initialOpenJobs: OpenJobItem[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"jobs" | "profile" | "proofs" | "qr">("jobs");
  const [profile, setProfile] = useState(initialProfile);
  const [assignedJobs, setAssignedJobs] = useState(initialAssignedJobs);
  const [openJobs, setOpenJobs] = useState(initialOpenJobs);

  const [name, setName] = useState(initialProfile.user.name);
  const [trade, setTrade] = useState(initialProfile.trade);
  const [city, setCity] = useState(initialProfile.city);
  const [area, setArea] = useState(initialProfile.area);
  const [experienceYears, setExperienceYears] = useState(
    String(initialProfile.experienceYears)
  );
  const [dailyRateMin, setDailyRateMin] = useState(
    String(initialProfile.dailyRateMin)
  );
  const [dailyRateMax, setDailyRateMax] = useState(
    String(initialProfile.dailyRateMax)
  );
  const [skills, setSkills] = useState(initialProfile.skills);
  const [languages, setLanguages] = useState(initialProfile.languages);
  const [bio, setBio] = useState(initialProfile.bio);
  const [isAvailable, setIsAvailable] = useState(initialProfile.isAvailable);
  const [sharePhone, setSharePhone] = useState(
    initialProfile.sharePhoneWithHiredClients
  );

  const [roughNotes, setRoughNotes] = useState("");
  const [aiBioLoading, setAiBioLoading] = useState(false);

  const [proofTitle, setProofTitle] = useState("");
  const [proofDescription, setProofDescription] = useState("");
  const [proofLocation, setProofLocation] = useState(
    `${initialProfile.area}, ${initialProfile.city}`
  );
  const [proofImageUrl, setProofImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProof, setSavingProof] = useState(false);

  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [jobActionId, setJobActionId] = useState<string | null>(null);

  async function refreshJobs() {
    const res = await fetch("/api/jobs");
    if (res.ok) {
      const data = await res.json();
      setAssignedJobs(data.assignedJobs ?? []);
      setOpenJobs(data.openJobs ?? []);
    }
  }

  async function handleJobAction(jobId: string, action: string) {
    setErrorMsg("");
    setStatusMsg("");
    setJobActionId(jobId);
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to update job status.");
        return;
      }
      await refreshJobs();
      if (action === "COMPLETE") {
        const profRes = await fetch("/api/workers/profile");
        if (profRes.ok) {
          const profData = await profRes.json();
          setProfile(profData.profile);
        }
      }
      setStatusMsg(`Job updated (${action.toLowerCase()}).`);
      router.refresh();
    } catch {
      setErrorMsg("Network error updating job.");
    } finally {
      setJobActionId(null);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setSavingProfile(true);
    try {
      const res = await fetch("/api/workers/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          trade,
          city,
          area,
          experienceYears: Number(experienceYears),
          dailyRateMin: Number(dailyRateMin),
          dailyRateMax: Number(dailyRateMax),
          skills,
          languages,
          bio,
          isAvailable,
          sharePhoneWithHiredClients: sharePhone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save profile.");
        return;
      }
      setProfile((prev) => ({ ...prev, ...data.profile }));
      setStatusMsg("Profile and QR card updated.");
      router.refresh();
    } catch {
      setErrorMsg("Network error saving profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleGenerateAiBio() {
    setErrorMsg("");
    setAiBioLoading(true);
    try {
      const res = await fetch("/api/ai/bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trade,
          experienceYears: Number(experienceYears),
          city,
          area,
          roughNotes,
          languages,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not generate bio.");
        return;
      }
      setBio(data.bio);
      setSkills(data.skills);
      setDailyRateMin(String(data.dailyRateMin));
      setDailyRateMax(String(data.dailyRateMax));
      setStatusMsg("AI generated your bio, skills & rate range—review and click Save Changes.");
    } catch {
      setErrorMsg("Network error calling AI bio assistant.");
    } finally {
      setAiBioLoading(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Image upload failed.");
        return;
      }
      setProofImageUrl(data.imageUrl);
      setStatusMsg("Photo uploaded! Add a title & description to publish it.");
    } catch {
      setErrorMsg("Network error uploading photo.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveProof(e: React.FormEvent) {
    e.preventDefault();
    if (!proofImageUrl) {
      setErrorMsg("Please upload a project photo first.");
      return;
    }
    setErrorMsg("");
    setSavingProof(true);
    try {
      const res = await fetch("/api/workers/proofs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: proofTitle,
          description: proofDescription,
          location: proofLocation,
          imageUrl: proofImageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to save work proof.");
        return;
      }
      setProfile((prev) => ({
        ...prev,
        trustScore: data.trustScore ?? prev.trustScore,
        workProofs: [data.proof, ...prev.workProofs],
      }));
      setProofTitle("");
      setProofDescription("");
      setProofImageUrl("");
      setStatusMsg("Project proof added to your QR identity card!");
      router.refresh();
    } catch {
      setErrorMsg("Network error saving work proof.");
    } finally {
      setSavingProof(false);
    }
  }

  const pendingCount = assignedJobs.filter((j) => j.status === "PENDING").length;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-lg backdrop-blur-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white">
              {profile.user.name}
            </h1>
            <span className="rounded-lg bg-blue-500/20 px-2.5 py-0.5 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/30">
              {getTradeMeta(profile.trade).label}
            </span>
            <span className="rounded-lg border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-violet-300">
              {profile.publicCode}
            </span>
            {profile.isDemo && (
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                Demo Account
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-zinc-400">
            Activity Score:{" "}
            <strong className="text-emerald-400">{profile.trustScore}/100</strong> ·{" "}
            {profile.completedJobsCount} completed jobs · {profile.workProofs.length} work proofs
          </p>
        </div>

        <Link
          href={`/w/${profile.publicCode}`}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500"
        >
          View Public QR Card
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => setTab("jobs")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "jobs"
              ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20"
              : "border border-white/10 bg-zinc-900/70 text-zinc-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          Job Requests {pendingCount > 0 ? `(${pendingCount} new)` : ""}
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "profile"
              ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20"
              : "border border-white/10 bg-zinc-900/70 text-zinc-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <UserCog className="h-4 w-4" />
          Edit Profile &amp; AI Bio
        </button>
        <button
          type="button"
          onClick={() => setTab("proofs")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "proofs"
              ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20"
              : "border border-white/10 bg-zinc-900/70 text-zinc-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Camera className="h-4 w-4" />
          Work Proofs ({profile.workProofs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("qr")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "qr"
              ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20"
              : "border border-white/10 bg-zinc-900/70 text-zinc-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          <QrCode className="h-4 w-4" />
          My QR ID Card
        </button>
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

      {/* TAB 1: JOBS */}
      {tab === "jobs" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-bold text-white">
              Your Assigned &amp; Direct Requests
            </h2>
            {assignedJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
                No direct job requests yet. Share your QR ID card or claim an open job on the right!
              </div>
            ) : (
              assignedJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-white/10 bg-zinc-900/75 p-5 shadow-lg"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-bold text-white">
                      {job.title}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {job.urgency === "URGENT" && (
                        <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-[11px] font-bold text-red-300 ring-1 ring-red-500/30">
                          URGENT
                        </span>
                      )}
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-blue-300">
                        {job.status}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-zinc-300">{job.description}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-400">
                    <span>
                      Customer: <strong className="text-zinc-100">{job.customer.name}</strong>
                    </span>
                    <span>
                      Location: {job.area}, {job.city}
                    </span>
                    {job.budgetEstimate && <span>Budget: ₹{job.budgetEstimate}</span>}
                    {job.preferredDate && <span>Date: {job.preferredDate}</span>}
                  </div>

                  {job.review && (
                    <div className="mt-3 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3 text-xs text-violet-200">
                      <strong className="text-white">
                        Customer Review ({job.review.rating}/5★):
                      </strong>{" "}
                      {job.review.comment}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {job.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          disabled={jobActionId === job.id}
                          onClick={() => handleJobAction(job.id, "ACCEPT")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Accept Request
                        </button>
                        <button
                          type="button"
                          disabled={jobActionId === job.id}
                          onClick={() => handleJobAction(job.id, "DECLINE")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </>
                    )}
                    {job.status === "ACCEPTED" && (
                      <>
                        <button
                          type="button"
                          disabled={jobActionId === job.id}
                          onClick={() => handleJobAction(job.id, "START")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Start Work
                        </button>
                        <button
                          type="button"
                          disabled={jobActionId === job.id}
                          onClick={() => handleJobAction(job.id, "COMPLETE")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Completed
                        </button>
                      </>
                    )}
                    {job.status === "IN_PROGRESS" && (
                      <button
                        type="button"
                        disabled={jobActionId === job.id}
                        onClick={() => handleJobAction(job.id, "COMPLETE")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-lg font-bold text-white">
              Open {getTradeMeta(profile.trade).label} Jobs ({openJobs.length})
            </h2>
            {openJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-6 text-center text-xs text-zinc-400">
                No open customer job posts in your trade right now.
              </div>
            ) : (
              openJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5 shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">{job.title}</h3>
                    {job.urgency === "URGENT" && (
                      <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-300">
                        URGENT
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-300">{job.description}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-zinc-400">
                    <span>
                      {job.area}, {job.city}
                    </span>
                    {job.budgetEstimate && <span>· Est. ₹{job.budgetEstimate}</span>}
                  </div>
                  <button
                    type="button"
                    disabled={jobActionId === job.id}
                    onClick={() => handleJobAction(job.id, "CLAIM")}
                    className="mt-3.5 w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500"
                  >
                    Accept Open Job
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PROFILE & AI BIO */}
      {tab === "profile" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-lg lg:col-span-7"
          >
            <h2 className="text-lg font-bold text-white">
              Edit Worker Profile &amp; Privacy Settings
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Primary Trade
                </label>
                <select
                  value={trade}
                  onChange={(e) => setTrade(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
                >
                  {TRADES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label} ({t.hindi})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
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
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Locality / Area
                </label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Experience (yrs)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Min Rate (₹/day)
                </label>
                <input
                  type="number"
                  min={200}
                  value={dailyRateMin}
                  onChange={(e) => setDailyRateMin(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Max Rate (₹/day)
                </label>
                <input
                  type="number"
                  min={200}
                  value={dailyRateMax}
                  onChange={(e) => setDailyRateMax(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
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
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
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
                  className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Professional Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <div className="space-y-2.5 rounded-xl border border-white/10 bg-zinc-950/50 p-3.5 text-xs">
              <label className="flex items-center gap-2.5 font-semibold text-white">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
                Available for New Work Today
              </label>

              <label className="flex items-start gap-2.5 text-zinc-300">
                <input
                  type="checkbox"
                  checked={sharePhone}
                  onChange={(e) => setSharePhone(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-blue-500"
                />
                <span>
                  <strong className="text-white">Phone Sharing Consent:</strong> Keep my number hidden publicly, and share it <em>only</em> with customers whose job request I accept.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Profile Changes"}
            </button>
          </form>

          {/* Secondary AI Feature: Bio Generator */}
          <div className="space-y-4 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-zinc-900 to-[#17122b] p-6 shadow-lg lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Worker Bio Generator
            </div>
            <h3 className="text-lg font-bold text-white">
              Turn rough notes into a professional profile
            </h3>
            <p className="text-xs text-zinc-400">
              Type a few words in English or Hinglish about your work—AI will draft a clear bio, skill tags, and fair daily rate range.
            </p>

            <textarea
              rows={4}
              value={roughNotes}
              onChange={(e) => setRoughNotes(e.target.value)}
              placeholder="e.g. 9 saal se ghar ki wiring, MCB panel, inverter aur earthing ka kaam karta hoon Indiranagar me"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-violet-500 focus:outline-none"
            />

            <button
              type="button"
              onClick={handleGenerateAiBio}
              disabled={aiBioLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:from-violet-500 hover:to-blue-500 disabled:opacity-60"
            >
              {aiBioLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Drafting...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Bio &amp; Skills with AI
                </>
              )}
            </button>

            <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-[11px] text-zinc-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              You stay in control—review and edit the generated text before clicking Save Profile Changes.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WORK PROOFS & REAL UPLOAD */}
      {tab === "proofs" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveProof}
            className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/75 p-6 shadow-lg lg:col-span-5"
          >
            <h2 className="text-lg font-bold text-white">Add Work Proof Photo</h2>
            <p className="text-xs text-zinc-400">
              Upload photos of completed work (max 3 MB, JPG/PNG/WebP). Each project increases your transparent Activity Score.
            </p>

            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Project Photo *
              </label>
              <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/15 bg-zinc-950/60 px-4 py-5 text-xs font-semibold text-zinc-300 transition hover:border-blue-400/60 hover:text-white">
                <Upload className="h-4 w-4 text-blue-400" />
                {uploadingImage ? "Uploading..." : "Choose image file to upload"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {proofImageUrl && (
                <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
                  <img
                    src={proofImageUrl}
                    alt="Uploaded project preview"
                    className="h-36 w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={proofTitle}
                onChange={(e) => setProofTitle(e.target.value)}
                placeholder="e.g. Modular Kitchen Wiring & Chimney Point"
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                What did you complete? *
              </label>
              <textarea
                rows={2}
                required
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
                placeholder="Briefly describe the work and quality check..."
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300">
                Locality / City
              </label>
              <input
                type="text"
                value={proofLocation}
                onChange={(e) => setProofLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <button
              type="submit"
              disabled={savingProof || uploadingImage}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
            >
              {savingProof ? "Saving Work Proof..." : "Publish to Portfolio"}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-bold text-white">
              Published Portfolio ({profile.workProofs.length})
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.workProofs.map((proof) => (
                <div
                  key={proof.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/75 shadow-lg"
                >
                  <div className="relative aspect-[16/10] bg-zinc-950">
                    <img
                      src={proof.imageUrl}
                      alt={proof.title}
                      className="h-full w-full object-cover"
                    />
                    {proof.isDemo && (
                      <span className="absolute right-2 top-2 rounded bg-violet-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                        Demo Sample
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-white">{proof.title}</h3>
                    <p className="mt-1 text-xs text-zinc-400">{proof.description}</p>
                    <p className="mt-2 text-[11px] font-medium text-zinc-500">
                      {proof.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: QR CARD */}
      {tab === "qr" && (
        <div className="mx-auto max-w-2xl">
          <DigitalIdCard
            publicCode={profile.publicCode}
            name={profile.user.name}
            trade={profile.trade}
            city={profile.city}
            area={profile.area}
            experienceYears={profile.experienceYears}
            dailyRateMin={profile.dailyRateMin}
            dailyRateMax={profile.dailyRateMax}
            trustScore={profile.trustScore}
            completedJobsCount={profile.completedJobsCount}
            isAvailable={profile.isAvailable}
            credentialStatus={profile.credentialStatus}
            isDemo={profile.isDemo}
          />
        </div>
      )}
    </div>
  );
}
