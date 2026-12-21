"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";
import TurnstileWidget from "@/frontend/components/auth/TurnstileWidget";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await authFetch("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          rememberMe,
          rememberDays: 10,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        nextStep?: "mfa_setup" | "mfa_verify" | "done";
      };

      if (!res.ok || !json.ok) {
        setError(json.error || "Invalid email or password");
        return;
      }

      const verifyParams = new URLSearchParams();
      verifyParams.set("remember", rememberMe ? "1" : "0");
      if (nextPath) {
        verifyParams.set("next", nextPath);
      }
      const nextOnlyQs = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";

      if (json.nextStep === "mfa_setup") {
        router.push(`/admin/mfa-setup${nextOnlyQs}`);
      } else if (json.nextStep === "mfa_verify") {
        router.push(`/admin/mfa-verify?${verifyParams.toString()}`);
      } else {
        router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-email"
          className="block text-xs font-semibold uppercase tracking-wider text-[#374151]"
        >
          Email Address
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@gonepalexpedition.com"
          className="w-full rounded-[10px] border border-[#cbd5e1] bg-white px-4 py-3 text-sm text-[#111827] placeholder:text-slate-400 transition-colors focus:border-[#0f766e] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/15"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#374151]"
          >
            Password
          </label>
          <Link
            href="/admin/forgot-password"
            className="text-xs font-semibold text-[#0f766e] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full rounded-[10px] border border-[#cbd5e1] bg-white px-4 py-3 pr-11 text-sm text-[#111827] placeholder:text-slate-400 transition-colors focus:border-[#0f766e] focus:outline-none focus:ring-2 focus:ring-[#0f766e]/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#111827] cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="admin-remember-me"
          className="flex items-center gap-2.5 text-sm font-medium text-[#111827] cursor-pointer select-none"
        >
          <input
            id="admin-remember-me"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded-[4px] border-[#cbd5e1] text-[#0f766e] accent-[#0f766e] focus:ring-[#0f766e]/30 cursor-pointer"
          />
          <span>Remember me for 10 days</span>
        </label>
        <p className="pl-6 text-xs text-[#475569]">
          Skip verification codes on this browser for 10 days.
        </p>
      </div>

      <TurnstileWidget theme="light" onToken={setTurnstileToken} />

      <button
        type="submit"
        disabled={submitting}
        className="w-full flex items-center justify-center gap-2 rounded-[10px] bg-[#0f766e] hover:bg-[#115e59] px-5 py-3 text-sm font-semibold text-white transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
      >
        <Lock className="h-4 w-4" />
        <span>{submitting ? "Signing in..." : "Sign In"}</span>
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#f4f7f9] bg-[radial-gradient(ellipse_at_top,_rgba(15,118,110,0.08),_transparent_60%)]">
      <div className="w-full max-w-[920px] rounded-[20px] border border-[#e2e8f0] bg-white shadow-[0_20px_60px_-24px_rgba(17,24,39,0.14)] overflow-hidden flex flex-col md:flex-row">
        <aside className="hidden md:flex md:w-[44%] flex-col justify-between bg-[#0f1c2e] p-10 text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl"
            style={{ background: "rgba(45,212,191,0.16)" }}
          />
          <div className="relative space-y-6">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/Logo.png"
                alt="Go Nepal Expedition"
                className="h-12 w-auto object-contain"
              />
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#5eead4]">
                Operations Portal
              </p>
              <h2 className="font-heading text-3xl font-bold tracking-tight text-white leading-tight">
                Go Nepal Expedition
              </h2>
              <p className="text-sm leading-relaxed text-white/75">
                Manage treks, departures, client bookings, and inquiries from Kathmandu.
              </p>
            </div>
          </div>

          <ul className="relative space-y-3.5 pt-8 border-t border-white/10 text-xs text-white/85">
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-[#5eead4]">
                <Clock className="h-4 w-4" />
              </span>
              <span>Stay signed in for 10 days on trusted devices</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-[#5eead4]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span>Email verification on new browsers</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white/10 text-[#5eead4]">
                <Lock className="h-4 w-4" />
              </span>
              <span>Protected admin workspace</span>
            </li>
          </ul>
        </aside>

        <div className="flex-1 p-7 sm:p-10 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3 md:hidden pb-4 border-b border-[#e2e8f0]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#0f1c2e] p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/Logo.png"
                  alt="Go Nepal Expedition"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0f766e]">
                  Operations Portal
                </p>
                <p className="text-sm font-semibold text-[#111827]">
                  Go Nepal Expedition
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight">
                Administrator Sign In
              </h1>
              <p className="text-sm text-[#475569]">
                Enter your email and password to access the dashboard.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="py-12 text-center text-sm font-medium text-[#0f766e]">
                  Loading sign-in form...
                </div>
              }
            >
              <AdminLoginForm />
            </Suspense>
          </div>

          <div className="mt-8 pt-4 border-t border-[#e2e8f0] flex items-center justify-between text-xs text-[#475569]">
            <span>Thamel, Kathmandu · Admin</span>
            <Link
              href="/"
              className="font-semibold text-[#0f766e] hover:underline transition-colors"
            >
              ← Back to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
