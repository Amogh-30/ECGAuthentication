"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"
import { ArrowLeft, ShieldCheck, ShieldX } from "lucide-react"
import { cn } from "@/lib/utils"

interface AuthResult {
  verified: boolean
  score: number
  threshold: number
  margin: number
  userId: string
}

export default function DashboardPage() {
  const [result, setResult] = useState<AuthResult>({
    verified: true,
    score: 0.9234,
    threshold: 0.8653,
    margin: 0.0581,
    userId: "1",
  })

  useEffect(() => {
    const stored = sessionStorage.getItem("authResult")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setResult(parsed)
      } catch (e) {}
    }
  }, [])

  const scorePosition = ((result.score + 1) / 2) * 100
  const thresholdPosition = ((result.threshold + 1) / 2) * 100

  const isVerified = result.verified

  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* <Navbar /> */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 lg:px-8">
          
          {/* Logo */}
          <Link href="/about" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-background" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M2 12h3M19 12h3M7 7c0 0 2.5 2.5 2.5 5S7 17 7 17M17 7c0 0-2.5 2.5-2.5 5S17 17 17 17" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <span className="text-black dark:text-white font-medium">
              EcgAuth
            </span>
          </Link>

          {/* Theme Toggle */}
          <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
          className="group relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-500"
          style={{
            background: theme === "dark"
              ? "linear-gradient(135deg, #2a2a2a, #1a1a1a)"
              : "linear-gradient(135deg, #ffffff, #f0f0f0)",
            boxShadow: theme === "dark"
              ? "0 0 0 1px rgba(255,255,255,0.1), 0 0 12px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.08)"
              : "0 0 0 1px rgba(0,0,0,0.08), 0 0 12px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)",
          }}
          >
            <span
              className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                boxShadow: theme === "dark"
                  ? "0 0 20px rgba(255,255,255,0.15)"
                  : "0 0 20px rgba(0,0,0,0.1)",
              }}
            />
            {mounted && (
              <span className="relative block h-4 w-4">
                <Sun
                  className={cn(
                    "absolute inset-0 h-4 w-4 transition-all duration-500",
                    theme === "dark"
                      ? "rotate-0 scale-100 opacity-100 text-white"
                      : "rotate-90 scale-0 opacity-0 text-gray-800"
                  )}
                />
                <Moon
                  className={cn(
                    "absolute inset-0 h-4 w-4 transition-all duration-500",
                    theme === "dark"
                      ? "-rotate-90 scale-0 opacity-0 text-white"
                      : "rotate-0 scale-100 opacity-100 text-gray-700"
                  )}
                />
              </span>
            )}
          </button>

        </div>
      </header>

      <main className="px-4 py-12 lg:py-16">
        <div className="container mx-auto max-w-2xl space-y-6">

          {/* ── Main Result Card ── */}
          <div
            className={cn(
              "relative overflow-hidden rounded-2xl border p-8 text-center shadow-lg transition-all",
              isVerified
                ? "border-green-500/30 bg-green-500/5"
                : "border-red-500/30 bg-red-500/5"
            )}
          >
            {/* Soft glow top */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background: isVerified
                  ? "linear-gradient(90deg, transparent, #22c55e80, transparent)"
                  : "linear-gradient(90deg, transparent, #ef444480, transparent)",
              }}
            />

            {/* Icon */}
            <div
              className={cn(
                "mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border",
                isVerified
                  ? "border-green-500/30 bg-green-500/10"
                  : "border-red-500/30 bg-red-500/10"
              )}
            >
              {isVerified ? (
                <ShieldCheck className="h-10 w-10 text-green-500" />
              ) : (
                <ShieldX className="h-10 w-10 text-red-500" />
              )}
            </div>

            {/* Status */}
            <h1
              className={cn(
                "text-3xl font-bold",
                isVerified ? "text-green-500" : "text-red-500"
              )}
            >
              {isVerified ? "Access Granted" : "Access Denied"}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {isVerified ? "Identity successfully verified" : "Identity could not be confirmed"}
            </p>

            {/* User ID pill */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5">
              <span className="text-xs text-muted-foreground">User ID</span>
              <span className="text-sm font-semibold text-foreground">{result.userId}</span>
            </div>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { label: "Score", value: result.score.toFixed(4), color: "text-foreground" },
                { label: "Threshold", value: result.threshold.toFixed(4), color: "text-foreground" },
                {
                  label: "Margin",
                  value: `${result.margin >= 0 ? "+" : ""}${result.margin.toFixed(4)}`,
                  color: result.margin >= 0 ? "text-green-500" : "text-red-500",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-card px-4 py-4"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className={cn("mt-1.5 text-2xl font-bold tabular-nums", stat.color)}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Score Visualiser ── */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-5 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Score Visualiser
            </h2>

            {/* Labels */}
            <div className="mb-2 flex items-center justify-between text-xs font-medium">
              <span className="text-red-500">Impostor</span>
              <span className="text-muted-foreground">
                Threshold: {result.threshold.toFixed(4)}
              </span>
              <span className="text-green-500">Genuine</span>
            </div>

            {/* Bar */}
            <div className="relative h-4 rounded-full overflow-hidden bg-secondary">
              {/* Full gradient background */}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(
                    to right,
                    #ef4444 0%,
                    #ef4444 ${thresholdPosition * 0.8}%,
                    #f87171 ${thresholdPosition}%,
                    #22c55e ${thresholdPosition}%,
                    #16a34a 100%
                  )`,
                }}
              />

              {/* Threshold line */}
              <div
                className="absolute top-0 h-full w-[2px] bg-white/80"
                style={{ left: `${thresholdPosition}%` }}
              />

              {/* Score dot */}
              <div
                className={cn(
                  "absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background shadow-md",
                  isVerified ? "bg-green-500" : "bg-red-500"
                )}
                style={{ left: `${scorePosition}%` }}
              />
            </div>

            {/* Scale */}
            <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
              <span>-1.0</span>
              <span>0.0</span>
              <span>+1.0</span>
            </div>
          </div>

          {/* ── Explanation ── */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              What This Means
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {isVerified ? (
                <>
                  Your authentication score of{" "}
                  <strong className="text-foreground">{result.score.toFixed(4)}</strong> exceeds
                  the threshold of{" "}
                  <strong className="text-foreground">{result.threshold.toFixed(4)}</strong>,
                  indicating a high confidence match with the enrolled biometric template.
                </>
              ) : (
                <>
                  Your authentication score of{" "}
                  <strong className="text-foreground">{result.score.toFixed(4)}</strong> falls
                  below the threshold of{" "}
                  <strong className="text-foreground">{result.threshold.toFixed(4)}</strong>,
                  indicating insufficient similarity with the enrolled biometric template.
                </>
              )}
            </p>
          </div>

          {/* ── Return Button ── */}
          <div className="text-center pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-foreground text-background px-6 py-3 text-sm font-medium transition-all duration-200 hover:opacity-85 active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" />
              Logout
            </Link>
          </div>

        </div>
      </main>
    </div>
  )
}
