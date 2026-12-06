"use client";

import { useState } from "react";
import { Sparkles, Search, Loader2, AlertCircle } from "lucide-react";
import { WorkerCard, PublicWorkerSummary } from "@/components/WorkerCard";
import { getTradeMeta } from "@/lib/constants";

interface MatchResponse {
  intent: {
    tradeNeeded: string | null;
    cityHint: string | null;
    urgency: "URGENT" | "NORMAL";
    summary: string;
  };
  matches: Array<PublicWorkerSummary & { matchScore: number; matchReason: string }>;
  engine: "gemini" | "local-nlp";
}

const SAMPLE_PROMPTS = [
  "Bathroom pipe leaking urgent in Koramangala Bengaluru",
  "Need electrician for MCB tripping and inverter wiring in Indiranagar",
  "Darwaza lock aur kitchen wardrobe repair chahiye Pune me",
  "Split AC cooling nahi kar raha hai Madhapur Hyderabad",
];

export function AiJobMatcher({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<MatchResponse | null>(null);

  async function runMatch(promptText: string) {
    const clean = promptText.trim();
    if (clean.length < 3) {
      setError("Describe your problem in a few words (English or Hinglish).");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not match workers right now.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while matching workers.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runMatch(query);
  }

  return (
    <div
      id="ai-matcher"
      className={`rounded-2xl border border-blue-500/25 bg-zinc-900/80 shadow-xl shadow-black/25 backdrop-blur-md ${
        compact ? "p-5" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-300">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          AI Smart Job Matcher (English + Hinglish)
        </div>
        {result && (
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
            Engine: {result.engine === "gemini" ? "Gemini AI" : "Smart NLP Matcher"}
          </span>
        )}
      </div>

      <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
        Describe what needs fixing—we&apos;ll match the right skilled worker
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        Type naturally in English or Hinglish. We detect the trade, city, and urgency automatically.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Kitchen sink pipe leak kar raha hai urgent in Bengaluru..."
            className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Matching...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Find Best Match
            </>
          )}
        </button>
      </form>

      {/* Quick try prompts */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-zinc-500">Try:</span>
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setQuery(sample);
              runMatch(sample);
            }}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300 transition hover:border-blue-400/50 hover:bg-blue-500/10 hover:text-white"
          >
            {sample}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-zinc-300">Detected Need:</span>
            <span className="rounded-lg bg-blue-500/20 px-2.5 py-1 font-semibold text-blue-300 ring-1 ring-blue-500/30">
              {result.intent.tradeNeeded
                ? getTradeMeta(result.intent.tradeNeeded).label
                : "General Trade"}
            </span>
            {result.intent.cityHint && (
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-semibold text-zinc-200">
                City: {result.intent.cityHint}
              </span>
            )}
            <span
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                result.intent.urgency === "URGENT"
                  ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/30"
                  : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30"
              }`}
            >
              {result.intent.urgency}
            </span>
            <span className="text-zinc-400">{result.intent.summary}</span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {result.matches.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                matchScore={worker.matchScore}
                matchReason={worker.matchReason}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
