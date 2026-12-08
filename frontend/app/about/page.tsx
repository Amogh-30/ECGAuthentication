"use client"

import Link from "next/link"
import { Navbar } from "@/components/navbar"
import {
  Shield,
  AlertTriangle,
  Target,
  Lock,
  Fingerprint,
  Cpu,
  GitMerge,
  BarChart3,
  Check,
  ArrowRight,
} from "lucide-react"

export default function AboutPage() {
  const architectureSteps = [
    { icon: BarChart3, label: "ECG Signal", sub: "Physiological input" },
    { icon: Fingerprint, label: "Fingerprint Image", sub: "Morphological input" },
    { icon: Cpu, label: "Dual CNN-Transformer", sub: "Feature extraction" },
    { icon: GitMerge, label: "Triplet Loss Embedding", sub: "Metric learning" },
    { icon: Target, label: "Cosine Similarity Match", sub: "Identity decision" },
  ]

  const problems = [
    {
      icon: AlertTriangle,
      title: "Spoofing Attacks",
      description: "Single-modal systems are vulnerable to presentation attacks and forgeries.",
    },
    {
      icon: Shield,
      title: "Template Theft",
      description: "Stored biometric templates can be compromised and used for identity theft.",
    },
    {
      icon: Lock,
      title: "Cross-Database Tracking",
      description: "Linked templates across databases enable unauthorized surveillance.",
    },
    {
      icon: Target,
      title: "Low Accuracy",
      description: "Single modalities often fail in challenging conditions or edge cases.",
    },
  ]

  const privacyProperties = [
    {
      property: "Non-Invertibility",
      description: "Original biometrics cannot be recovered from stored templates",
      mechanism: "One-way cryptographic transformation",
    },
    {
      property: "Revocability",
      description: "Compromised templates can be cancelled and replaced",
      mechanism: "User-specific transformation keys",
    },
    {
      property: "Unlinkability",
      description: "Templates from same user cannot be correlated across systems",
      mechanism: "Application-specific random projections",
    },
  ]

  const techStack = [
    "Python", "PyTorch", "TensorFlow", "Flask", "OpenCV", "NumPy", "SciPy", "Scikit-learn",
  ]

  const stats = [
  { value: "99.56%", label: "Accuracy", color: "#22c55e" },
  { value: "3.33%", label: "Equal Error Rate", color: "#ef4444" },
  { value: "0.8996", label: "Separation Score", color: "#a855f7" },
  { value: "90", label: "Users Tested", color: "#38bdf8" },
]

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden px-4 py-24 lg:py-32">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% 0%, transparent 40%, var(--background) 100%)",
            }}
          />

          <div className="relative container mx-auto max-w-3xl text-center">
          
            <h1 className="text-6xl font-bold tracking-tight lg:text-7xl pb-2 text-black dark:text-white">
              EcgAuth
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground lg:text-lg">
              ECG + Fingerprint Identity Verification using Deep Metric Learning.
              Privacy-preserving. State-of-the-art accuracy.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="group inline-flex items-center gap-2 rounded-lg bg-foreground px-6 py-3 text-sm font-semibold text-background transition-all duration-200 hover:opacity-85 active:scale-95"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#results"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-6 py-3 text-sm font-medium text-foreground transition-all duration-200 hover:bg-secondary active:scale-95"
              >
                View Results
              </a>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-y border-border bg-secondary/20 px-4 py-8">
          <div className="container mx-auto max-w-4xl">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-bold tabular-nums lg:text-3xl" style={{ color: s.color }}>
                    {s.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* System Overview */}
        <section className="border-b border-border px-4 py-20">
          <div className="container mx-auto max-w-6xl">

            {/* Header */}
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight">
                System Overview
              </h2>
              <p className="mt-2 text-muted-foreground">
                How <span className="font-semibold text-foreground">EcgAuth</span> works under the hood
              </p>
            </div>

            <div className="mt-16 grid gap-16 lg:grid-cols-2 items-center">

              {/* LEFT SIDE */}
              <div className="space-y-6 text-[15px] leading-relaxed">

                <div className="p-5 rounded-xl border border-border bg-card shadow-sm">
                  <h3 className="font-semibold text-lg mb-2">🔐 Multimodal Authentication</h3>
                  <p className="text-muted-foreground">
                    EcgAuth combines <span className="text-foreground font-medium">ECG signals</span> 
                    with <span className="text-foreground font-medium">fingerprint data</span> to deliver 
                    highly accurate and secure identity verification.
                  </p>
                </div>

                <div className="p-5 rounded-xl border border-border bg-card shadow-sm">
                  <h3 className="font-semibold text-lg mb-2">🧠 Deep Learning Powered</h3>
                  <p className="text-muted-foreground">
                    Uses a <span className="text-foreground font-medium">CNN + Transformer</span> model 
                    trained with <span className="text-foreground font-medium">Triplet Loss</span> to 
                    generate unique biometric embeddings.
                  </p>
                </div>

                <div className="p-5 rounded-xl border border-border bg-card shadow-sm">
                  <h3 className="font-semibold text-lg mb-2">🛡️ Privacy First</h3>
                  <p className="text-muted-foreground">
                    Cancelable templates ensure that sensitive biometric data remains 
                    <span className="text-foreground font-medium">secure and non-reversible</span>.
                  </p>
                </div>

              </div>

              {/* RIGHT SIDE - TIMELINE */}
              <div className="flex flex-col gap-0">
                {architectureSteps.map((step, i) => (
                  <div key={step.label} className="flex items-start gap-4">

                    {/* ICON + LINE */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-md transition hover:scale-105">
                        <step.icon className="h-5 w-5 text-foreground" />
                      </div>

                      {/* LINE (only if not last) */}
                      {i < architectureSteps.length - 1 && (
                        <div className="mt-2 h-10 w-px bg-border" />
                      )}
                    </div>

                    {/* TEXT */}
                    <div className="pb-6 pt-1.5">
                      <p className="text-xs uppercase tracking-widest text-muted-foreground">
                        Step {i + 1}
                      </p>

                      <p className="text-lg font-semibold text-foreground">
                        {step.label}
                      </p>

                      <p className="text-sm text-muted-foreground">
                        {step.sub}
                      </p>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>

        {/* Problems */}
        <section className="border-b border-border px-4 py-20">
          <div className="container mx-auto max-w-5xl">

            {/* Header */}
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold tracking-tight">
                The Problem
              </h2>
              <p className="mt-2 text-muted-foreground">
                Traditional biometric systems face critical security and privacy challenges that{" "}
                <span className="font-semibold text-foreground">EcgAuth</span> solves.
              </p>
            </div>

            {/* Grid */}
            <div className="mt-14 grid gap-6 sm:grid-cols-2">
              {problems.map((p) => (
                <div
                  key={p.title}
                  className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:scale-[1.02] hover:border-foreground/20 hover:shadow-lg"
                >

                  {/* Glow Effect */}
                  <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-br from-red-500/5 via-transparent to-transparent" />

                  {/* Icon */}
                  <div className="relative mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 shadow-sm">
                    <p.icon className="h-5 w-5 text-destructive" />
                  </div>

                  {/* Title */}
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    {p.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {p.description}
                  </p>

                </div>
              ))}
            </div>

          </div>
        </section>

        {/* Dataset */}
        <section className="border-b border-border px-4 py-16 lg:py-20">
          <div className="container mx-auto max-w-4xl">
            <SectionHeader
              title="Dataset"
              subtitle="Evaluated on combined ECG-ID and FVC2002 benchmark datasets."
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { val: "90", label: "Users", color: "text-blue-500" },
                { val: "1,800", label: "ECG Records", color: "text-green-500" },
                { val: "720", label: "Fingerprints", color: "text-purple-500" },
                { val: "70/30", label: "Train / Test Split", color: "text-orange-500" },
              ].map((d) => (
                <div
                  key={d.label}
                  className="rounded-xl border border-border bg-card p-6 text-center"
                >
                  <p className={`text-3xl font-bold tabular-nums ${d.color}`}>
                    {d.val}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {d.label}
                  </p>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* Results */}
        <section id="results" className="scroll-mt-20 border-b border-border px-4 py-16 lg:py-20">
          <div className="container mx-auto max-w-4xl">
            <SectionHeader
              title="Results"
              subtitle="Performance metrics demonstrating state-of-the-art biometric accuracy."
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { val: "3.33%", label: "Equal Error Rate", color: "text-red-500" },
                { val: "99.56%", label: "Accuracy", color: "text-green-500" },
                { val: "0.8996", label: "Separation", color: "text-purple-500" },
                { val: "90", label: "Users Tested", color: "text-blue-500" },
              ].map((r) => (
                <div
                  key={r.label}
                  className="rounded-xl border border-border bg-card p-6 text-center"
                >
                  <p className={`text-3xl font-bold tabular-nums ${r.color}`}>
                    {r.val}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {r.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-border bg-secondary/30 px-6 py-4">
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span>
                  Genuine mean:{" "}
                  <strong className="text-foreground">0.8911</strong>
                </span>
                <span className="hidden sm:inline opacity-30">|</span>
                <span>
                  Impostor mean:{" "}
                  <strong className="text-foreground">-0.0085</strong>
                </span>
                <span className="hidden sm:inline opacity-30">|</span>
                <span>
                  Threshold:{" "}
                  <strong className="text-foreground">0.8653</strong>
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* Privacy Properties */}
        <section className="border-b border-border px-4 py-20">
          <div className="container mx-auto max-w-4xl">
            <SectionHeader
              title="Privacy Properties"
              subtitle="Cancelable biometric templates that protect user privacy by design."
            />

            <div className="mt-12 overflow-hidden rounded-xl border border-border">
              <table className="w-full">

                {/* Header */}
                <thead className="bg-secondary/40">
                  <tr>
                    {["Property", "Description", "Mechanism"].map((h, i) => (
                      <th
                        key={h}
                        className={[
                          "px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                          i === 2 ? "hidden md:table-cell" : "",
                        ].join(" ")}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Body */}
                <tbody className="divide-y divide-border">
                  {privacyProperties.map((item) => (
                    <tr
                      key={item.property}
                      className="group transition-all duration-200 hover:bg-secondary/20 hover:shadow-sm"
                    >

                      {/* Property */}
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-green-500/10">
                            <Check className="h-4 w-4 text-green-500" />
                          </div>
                          <span className="font-semibold text-foreground text-sm">
                            {item.property}
                          </span>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="px-6 py-5 text-sm text-muted-foreground leading-relaxed text-center">
                        {item.description}
                      </td>

                      {/* Mechanism */}
                      <td className="hidden px-6 py-5 md:table-cell text-center">
                        <span className="inline-block rounded-md bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                          {item.mechanism}
                        </span>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </div>
        </section>
        {/* Tech Stack */}
        <section className="border-b border-border px-4 py-20">
          <div className="container mx-auto max-w-4xl">
            <SectionHeader
              title="Tech Stack"
              subtitle="Built with industry-standard machine learning frameworks."
            />

            <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
              {["Python", "PyTorch", "TensorFlow", "Flask", "NumPy", "SciPy", "Scikit-learn"].map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-border bg-secondary/50 px-5 py-2 text-sm font-medium text-foreground transition-all duration-200 hover:bg-secondary"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Team
        <section className="px-4 py-16 lg:py-20">
          <div className="container mx-auto max-w-sm">
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-secondary">
                <Shield className="h-5 w-5 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Team</h2>
              <p className="mt-1 text-sm text-muted-foreground">Final Year Major Project</p>
              <div className="my-5 h-px bg-border" />
              <p className="text-sm text-muted-foreground">
                Department of Computer Science and Engineering
              </p>
            </div>
          </div>
        </section> */}
      </main>

      <footer className="border-t border-border px-4 py-6">
        <div className="container mx-auto max-w-4xl flex items-center justify-between text-xs text-muted-foreground">
          <span>EcgAuth</span>
          <span>Multimodal Biometric Authentication System</span>
        </div>
      </footer>
    </div>
  )
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold tracking-tight text-foreground lg:text-3xl">{title}</h2>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground lg:text-base">
          {subtitle}
        </p>
      )}
    </div>
  )
}
