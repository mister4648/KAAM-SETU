import Link from "next/link";
import { MapPin, Star, QrCode, Briefcase, Clock, BadgeInfo } from "lucide-react";
import { getTradeMeta } from "@/lib/constants";
import { getCredentialMeta } from "@/lib/trust";

export interface PublicWorkerSummary {
  id: string;
  publicCode: string;
  name: string;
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
  credentialStatus: string;
  trustScore: number;
  avgRating: number;
  totalRatings?: number;
  completedJobsCount: number;
  isDemo: boolean;
}

export function WorkerCard({
  worker,
  matchReason,
  matchScore,
}: {
  worker: PublicWorkerSummary;
  matchReason?: string;
  matchScore?: number;
}) {
  const trade = getTradeMeta(worker.trade);
  const cred = getCredentialMeta(worker.credentialStatus, worker.isDemo);
  const skillsList = worker.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-900/70 p-5 shadow-lg shadow-black/20 backdrop-blur-sm transition hover:border-blue-500/40 hover:bg-zinc-900">
      <div>
        {/* Top badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/25">
              {trade.label}
            </span>
            <span
              title={cred.description}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                cred.tone === "amber"
                  ? "bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/25"
                  : "bg-white/5 text-zinc-300 ring-1 ring-white/10"
              }`}
            >
              <BadgeInfo className="h-3 w-3" />
              {cred.shortLabel}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              worker.isAvailable
                ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25"
                : "bg-white/5 text-zinc-400 ring-1 ring-white/10"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                worker.isAvailable ? "bg-emerald-400" : "bg-zinc-500"
              }`}
            />
            {worker.isAvailable ? "Available" : "Busy"}
          </span>
        </div>

        {/* Name + Location */}
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">{worker.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-blue-400" />
              {worker.area}, {worker.city} · {worker.experienceYears} yrs exp
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-center">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
              Activity
            </div>
            <div className="text-sm font-extrabold text-blue-300">
              {worker.trustScore}/100
            </div>
          </div>
        </div>

        {matchReason && (
          <div className="mt-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
            <span className="font-bold text-violet-300">
              AI Match{matchScore ? ` (${matchScore}%)` : ""}:
            </span>{" "}
            {matchReason}
          </div>
        )}

        <p className="mt-3 line-clamp-2 text-sm text-zinc-300">{worker.bio}</p>

        {/* Skills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {skillsList.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Footer stats & CTA */}
      <div className="mt-5 border-t border-white/10 pt-3.5">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 font-semibold text-zinc-100">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {worker.avgRating > 0 ? worker.avgRating.toFixed(1) : "New"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Briefcase className="h-3.5 w-3.5 text-zinc-500" />
              {worker.completedJobsCount} jobs
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-bold text-zinc-100">
            <Clock className="h-3.5 w-3.5 text-blue-400" />
            ₹{worker.dailyRateMin}–{worker.dailyRateMax}/day
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <Link
            href={`/w/${worker.publicCode}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 hover:text-white"
          >
            <QrCode className="h-3.5 w-3.5 text-blue-400" />
            QR Card
          </Link>
          <Link
            href={`/w/${worker.publicCode}#hire`}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-500 hover:to-violet-500"
          >
            Request Job
          </Link>
        </div>
      </div>
    </article>
  );
}
