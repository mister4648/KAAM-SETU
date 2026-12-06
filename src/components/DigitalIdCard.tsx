"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, Copy, Check, QrCode, BadgeInfo, ShieldCheck } from "lucide-react";
import { getTradeMeta } from "@/lib/constants";
import { getCredentialMeta } from "@/lib/trust";

interface DigitalIdCardProps {
  publicCode: string;
  name: string;
  trade: string;
  city: string;
  area: string;
  experienceYears: number;
  dailyRateMin: number;
  dailyRateMax: number;
  trustScore: number;
  completedJobsCount: number;
  isAvailable: boolean;
  credentialStatus: string;
  isDemo: boolean;
  initialQrDataUrl?: string;
}

export function DigitalIdCard(props: DigitalIdCardProps) {
  const [qrUrl, setQrUrl] = useState(props.initialQrDataUrl || "");
  const [copied, setCopied] = useState(false);

  const trade = getTradeMeta(props.trade);
  const cred = getCredentialMeta(props.credentialStatus, props.isDemo);

  useEffect(() => {
    const origin = window.location.origin;
    const targetUrl = `${origin}/w/${props.publicCode}`;

    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((dataUrl) => setQrUrl(dataUrl))
      .catch(() => {});
  }, [props.publicCode]);

  function handleCopy() {
    const targetUrl = `${window.location.origin}/w/${props.publicCode}`;
    navigator.clipboard?.writeText(targetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function handleDownload() {
    if (!qrUrl) return;
    const link = document.createElement("a");
    link.href = qrUrl;
    link.download = `KAAM-SETU-${props.publicCode}.png`;
    link.click();
  }

  return (
    <div className="space-y-3">
      {/* Printable Card */}
      <div className="overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-zinc-900 via-[#111827] to-[#16132b] p-6 text-white shadow-2xl shadow-black/40">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-400">
              <QrCode className="h-3.5 w-3.5" />
              KAAM-SETU DIGITAL WORKER ID
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-white">{props.name}</h2>
            <p className="text-sm text-zinc-300">
              {trade.label} ({trade.hindi})
            </p>
          </div>
          <span className="rounded-xl border border-violet-500/30 bg-violet-500/15 px-3 py-1 font-mono text-xs font-bold text-violet-300">
            {props.publicCode}
          </span>
        </div>

        <div className="mt-5 grid items-center gap-5 sm:grid-cols-12">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-3 shadow-inner sm:col-span-5">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`QR Code for ${props.name} (${props.publicCode})`}
                className="h-40 w-40 object-contain"
              />
            ) : (
              <div className="flex h-40 w-40 items-center justify-center text-xs text-zinc-500">
                Generating QR...
              </div>
            )}
            <span className="mt-1 font-mono text-[10px] font-semibold text-zinc-600">
              Scan to verify work history
            </span>
          </div>

          <div className="space-y-3 sm:col-span-7">
            <div className="flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  cred.tone === "amber"
                    ? "bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/30"
                    : "bg-white/10 text-zinc-200 ring-1 ring-white/15"
                }`}
              >
                <BadgeInfo className="h-3.5 w-3.5" />
                {cred.label}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  props.isAvailable
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30"
                    : "bg-white/10 text-zinc-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    props.isAvailable ? "bg-emerald-400" : "bg-zinc-400"
                  }`}
                />
                {props.isAvailable ? "Available for Work" : "Currently Busy"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <div className="text-zinc-400">Location</div>
                <div className="mt-0.5 font-semibold text-white">
                  {props.area}, {props.city}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <div className="text-zinc-400">Experience</div>
                <div className="mt-0.5 font-semibold text-white">
                  {props.experienceYears} years
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <div className="text-zinc-400">Activity Score</div>
                <div className="mt-0.5 font-bold text-emerald-400">
                  {props.trustScore}/100 ({props.completedJobsCount} jobs)
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-2.5">
                <div className="text-zinc-400">Typical Daily Rate</div>
                <div className="mt-0.5 font-bold text-blue-300">
                  ₹{props.dailyRateMin}–₹{props.dailyRateMax}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-white/10 bg-black/25 p-2.5 text-[11px] text-zinc-300">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>{cred.description}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons (hidden when printing) */}
      <div className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
        >
          <Download className="h-3.5 w-3.5 text-blue-400" />
          Download QR PNG
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
        >
          <Printer className="h-3.5 w-3.5 text-violet-400" />
          Print Pocket ID Card
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Link Copied!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-zinc-300" />
              Copy QR Link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
