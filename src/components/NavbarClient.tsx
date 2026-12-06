"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Menu,
  X,
  QrCode,
  Search,
  LayoutDashboard,
  LogOut,
  LogIn,
  UserPlus,
  Sparkles,
} from "lucide-react";

interface NavUser {
  id: string;
  name: string;
  role: "WORKER" | "CUSTOMER";
  isDemo: boolean;
  publicCode?: string | null;
}

export function NavbarClient({ user }: { user: NavUser | null }) {
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
      setOpen(false);
    }
  }

  const dashboardHref =
    user?.role === "WORKER" ? "/dashboard/worker" : "/dashboard/customer";

  const linkClass = (href: string) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
      pathname === href
        ? "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30"
        : "text-zinc-300 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#0b0f17]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg shadow-blue-500/20">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              KAAM<span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">-SETU</span>
            </span>
            <p className="hidden text-[11px] font-medium text-zinc-400 sm:block">
              Skilled Workforce Identity
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex">
          <Link href="/workers" className={linkClass("/workers")}>
            <Search className="h-4 w-4 text-blue-400" />
            Find Workers
          </Link>
          <Link href="/#ai-matcher" className={linkClass("/#ai-matcher")}>
            <Sparkles className="h-4 w-4 text-violet-400" />
            AI Job Match
          </Link>
          {user?.role === "WORKER" && user.publicCode && (
            <Link
              href={`/w/${user.publicCode}`}
              className={linkClass(`/w/${user.publicCode}`)}
            >
              <QrCode className="h-4 w-4 text-blue-400" />
              My QR Card
            </Link>
          )}
          {user && (
            <Link href={dashboardHref} className={linkClass(dashboardHref)}>
              <LayoutDashboard className="h-4 w-4 text-violet-400" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs">
                <span className="font-semibold text-zinc-100">{user.name}</span>
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-semibold text-blue-300">
                  {user.role === "WORKER" ? "Worker" : "Customer"}
                </span>
                {user.isDemo && (
                  <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                    Demo
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 hover:text-white"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-500 hover:to-violet-500"
              >
                <UserPlus className="h-4 w-4" />
                Create ID / Join
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
          className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2 text-zinc-200 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-white/10 bg-[#0b0f17]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/workers"
              onClick={() => setOpen(false)}
              className={linkClass("/workers")}
            >
              <Search className="h-4 w-4 text-blue-400" />
              Find Workers
            </Link>
            <Link
              href="/#ai-matcher"
              onClick={() => setOpen(false)}
              className={linkClass("/#ai-matcher")}
            >
              <Sparkles className="h-4 w-4 text-violet-400" />
              AI Job Match
            </Link>
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setOpen(false)}
                  className={linkClass(dashboardHref)}
                >
                  <LayoutDashboard className="h-4 w-4 text-violet-400" />
                  Dashboard ({user.name})
                </Link>
                {user.role === "WORKER" && user.publicCode && (
                  <Link
                    href={`/w/${user.publicCode}`}
                    onClick={() => setOpen(false)}
                    className={linkClass(`/w/${user.publicCode}`)}
                  >
                    <QrCode className="h-4 w-4 text-blue-400" />
                    My QR ID Card
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-200"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold text-zinc-200"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
