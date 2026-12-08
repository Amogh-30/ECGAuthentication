"use client"

import { useEffect, useRef } from "react"

export function AuroraBackground() {
  const blob1 = useRef<HTMLDivElement>(null)
  const blob2 = useRef<HTMLDivElement>(null)
  const blob3 = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let animFrame: number
    let mouseX = window.innerWidth / 2
    let mouseY = window.innerHeight / 2

    // Current positions (for smooth lerp)
    let x1 = mouseX, y1 = mouseY
    let x2 = mouseX, y2 = mouseY
    let x3 = mouseX, y3 = mouseY

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }

    const animate = () => {
      // Each blob follows mouse at different speeds (lerp)
      x1 += (mouseX - x1) * 0.06
      y1 += (mouseY - y1) * 0.06

      x2 += (mouseX - x2) * 0.03
      y2 += (mouseY - y2) * 0.03

      x3 += (mouseX - x3) * 0.015
      y3 += (mouseY - y3) * 0.015

      if (blob1.current) {
        blob1.current.style.transform = `translate(${x1 - 300}px, ${y1 - 300}px)`
      }
      if (blob2.current) {
        blob2.current.style.transform = `translate(${x2 - 250}px, ${y2 - 250}px)`
      }
      if (blob3.current) {
        blob3.current.style.transform = `translate(${x3 - 350}px, ${y3 - 350}px)`
      }

      animFrame = requestAnimationFrame(animate)
    }

    window.addEventListener("mousemove", handleMouseMove)
    animate()

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      cancelAnimationFrame(animFrame)
    }
  }, [])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Blob 1 - primary accent, fast */}
      <div
        ref={blob1}
        className="absolute h-[600px] w-[600px] rounded-full opacity-[0.07] dark:opacity-[0.09] blur-[120px]"
        style={{
          background: "radial-gradient(circle, oklch(0.6 0.2 240), transparent 70%)",
          willChange: "transform",
        }}
      />

      {/* Blob 2 - purple tint, medium */}
      <div
        ref={blob2}
        className="absolute h-[500px] w-[500px] rounded-full opacity-[0.05] dark:opacity-[0.07] blur-[100px]"
        style={{
          background: "radial-gradient(circle, oklch(0.62 0.22 280), transparent 70%)",
          willChange: "transform",
        }}
      />

      {/* Blob 3 - teal tint, slow */}
      <div
        ref={blob3}
        className="absolute h-[700px] w-[700px] rounded-full opacity-[0.04] dark:opacity-[0.06] blur-[140px]"
        style={{
          background: "radial-gradient(circle, oklch(0.65 0.16 200), transparent 70%)",
          willChange: "transform",
        }}
      />
    </div>
  )
}
