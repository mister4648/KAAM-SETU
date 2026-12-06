"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { CITIES, TRADES } from "@/lib/constants";
import { WorkerCard, PublicWorkerSummary } from "@/components/WorkerCard";

export function WorkersDirectoryClient({
  initialWorkers,
  initialTrade = "ALL",
  initialCity = "ALL",
}: {
  initialWorkers: PublicWorkerSummary[];
  initialTrade?: string;
  initialCity?: string;
}) {
  const [query, setQuery] = useState("");
  const [trade, setTrade] = useState(initialTrade);
  const [city, setCity] = useState(initialCity);
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialWorkers.filter((w) => {
      if (trade !== "ALL" && w.trade !== trade) return false;
      if (city !== "ALL" && w.city !== city) return false;
      if (availableOnly && !w.isAvailable) return false;
      if (q) {
        const hay =
          `${w.name} ${w.trade} ${w.city} ${w.area} ${w.skills} ${w.bio} ${w.publicCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialWorkers, query, trade, city, availableOnly]);

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4 shadow-lg shadow-black/20 backdrop-blur-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, area, skill, or QR code (e.g. KS-EL-101)..."
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-2.5 pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={trade}
              onChange={(e) => setTrade(e.target.value)}
              aria-label="Filter by trade"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Trades</option>
              {TRADES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label} ({t.hindi})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="ALL">All Cities</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-zinc-200 md:col-span-2">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="h-4 w-4 accent-blue-500"
            />
            Available Now
          </label>
        </div>

        {/* Trade quick chips */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
          <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-zinc-500" />
          <button
            type="button"
            onClick={() => setTrade("ALL")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              trade === "ALL"
                ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
            }`}
          >
            All
          </button>
          {TRADES.slice(0, 6).map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTrade(t.value)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                trade === t.value
                  ? "bg-blue-500/25 text-blue-200 ring-1 ring-blue-500/40"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-400">
        <span>
          Showing <strong className="text-white">{filtered.length}</strong> skilled worker
          {filtered.length === 1 ? "" : "s"}
        </span>
        <span className="text-xs text-zinc-500">
          Phone numbers stay private until a worker accepts your request
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-10 text-center">
          <p className="text-base font-semibold text-zinc-200">
            No workers matched those filters.
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Try clearing the city or availability filter, or use the AI Job Matcher on the home page.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTrade("ALL");
              setCity("ALL");
              setAvailableOnly(false);
            }}
            className="mt-4 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((worker) => (
            <WorkerCard key={worker.id} worker={worker} />
          ))}
        </div>
      )}
    </div>
  );
}
