import Link from "next/link";
import { QrCode, ShieldAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print mt-auto border-t border-white/10 bg-[#080b11] text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white">
                <QrCode className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-white">KAAM-SETU</span>
            </div>
            <p className="mt-3 text-sm text-zinc-400">
              Portable QR identity cards, transparent work logs, and AI-assisted hiring for India&apos;s informal skilled workforce.
            </p>
          </div>

          <div className="text-sm">
            <h3 className="font-semibold text-white">Platform</h3>
            <ul className="mt-3 space-y-2 text-zinc-400">
              <li>
                <Link href="/workers" className="transition hover:text-blue-400">
                  Browse Skilled Workers
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-blue-400">
                  Create Worker QR Identity
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-blue-400">
                  Judge Demo Accounts
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-zinc-400">
            <div className="flex items-center gap-1.5 font-semibold text-blue-400">
              <ShieldAlert className="h-4 w-4" />
              Privacy &amp; Credential Transparency
            </div>
            <p className="mt-2 leading-relaxed">
              Phone numbers are never displayed publicly. Demo profiles are clearly labeled as{" "}
              <span className="text-zinc-200">Demo Sample</span>, and newly registered profiles are{" "}
              <span className="text-zinc-200">Self-Declared</span> based on platform activity unless external ID checks are added.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
