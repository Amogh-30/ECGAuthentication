"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useEffect, useState, useRef } from "react"

export function Navbar() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, ready: false })
  const navRef = useRef<HTMLDivElement>(null)
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([])

  const navLinks = [
    { href: "/about", label: "About" },
    { href: "/login", label: "Login" },
  ]

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const activeIndex = navLinks.findIndex((l) => l.href === pathname)
    if (activeIndex === -1) return
    const activeEl = linkRefs.current[activeIndex]
    const navEl = navRef.current
    if (!activeEl || !navEl) return

    const navRect = navEl.getBoundingClientRect()
    const elRect = activeEl.getBoundingClientRect()
    const newLeft = elRect.left - navRect.left
    const newWidth = elRect.width

    if (!pillStyle.ready) {
      // Snap on first load, no animation
      setPillStyle({ left: newLeft, width: newWidth, ready: false })
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setPillStyle({ left: newLeft, width: newWidth, ready: true })
        })
      })
    } else {
      setPillStyle((prev) => ({ ...prev, left: newLeft, width: newWidth }))
    }
  }, [pathname, mounted])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-500",
        scrolled
          ? "border-b border-border bg-background/80 shadow-sm backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      <nav className="container mx-auto flex h-16 items-center justify-between px-4 lg:px-8">
        {/* Logo */}
        <Link href="/about" className="group flex items-center gap-2.5">
          <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-foreground transition-transform duration-200 group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-background" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M2 12h3M19 12h3M7 7c0 0 2.5 2.5 2.5 5S7 17 7 17M17 7c0 0-2.5 2.5-2.5 5S17 17 17 17" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
            </svg>
          </div>
          <span className="text-black dark:text-white font-medium">EcgAuth</span>
        </Link>

        {/* Nav Links with sliding pill */}
        <div
          ref={navRef}
          className="relative flex items-center rounded-full border border-border bg-secondary/40 px-1.5 py-1 backdrop-blur-sm"
        >
          {/* Pill — always rendered */}
          <div
            className="absolute top-1 h-[calc(100%-8px)] rounded-full bg-foreground shadow-sm"
            style={{
              left: pillStyle.left,
              width: pillStyle.width,
              transition: pillStyle.ready
                ? "left 280ms cubic-bezier(0.4, 0, 0.2, 1), width 280ms cubic-bezier(0.4, 0, 0.2, 1)"
                : "none",
            }}
          />

          {navLinks.map((link, i) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                ref={(el) => { linkRefs.current[i] = el }}
                className={cn(
                  "relative z-10 px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-300",
                  isActive ? "text-background" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </div>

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
      </nav>
    </header>
  )
}