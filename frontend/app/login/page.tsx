"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Lock, Upload, Shield, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUpload {
  name: string
  file: File | null
}

export default function LoginPage() {
  const router = useRouter()
  const [userId, setUserId] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [files, setFiles] = useState<{
    ecgHeader: FileUpload
    ecgData: FileUpload
    fingerprint: FileUpload
  }>({
    ecgHeader: { name: "", file: null },
    ecgData: { name: "", file: null },
    fingerprint: { name: "", file: null },
  })

  const handleFileChange = (
    type: "ecgHeader" | "ecgData" | "fingerprint",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (file) {
      setFiles((prev) => ({
        ...prev,
        [type]: { name: file.name, file },
      }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validate all fields
      if (!userId) {
        alert("Please enter your User ID")
        setIsLoading(false)
        return
      }
      if (!files.ecgHeader.file || !files.ecgData.file || !files.fingerprint.file) {
        alert("Please upload all three biometric files")
        setIsLoading(false)
        return
      }

      // Validate ECG header and data file names match
      const headerName = files.ecgHeader.file.name.replace('.hea', '')
      const dataName = files.ecgData.file.name.replace('.dat', '')
      if (headerName !== dataName) {
        alert(`ECG file names must match!\nHeader: ${files.ecgHeader.file.name}\nData: ${files.ecgData.file.name}\n\nExample: rec_2.hea and rec_2.dat`)
        setIsLoading(false)
        return
      }

      // Build form data to send to Flask backend using the EXACT keys app.py expects
      const formData = new FormData()
      formData.append("user_id", userId)
      formData.append("ecg_header", files.ecgHeader.file)
      formData.append("ecg_data", files.ecgData.file)
      formData.append("fingerprint", files.fingerprint.file)

      // Call the real backend on the correct endpoint
      const response = await fetch("http://localhost:5000/api/authenticate", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || "Authentication failed")
        setIsLoading(false)
        return
      }

      // Map backend response to dashboard format using the updated app.py JSON structure
      const authResult = {
        verified: data.verified,
        score: data.score,
        threshold: data.threshold,
        margin: data.margin,
        userId: String(data.user_id),
      }

      sessionStorage.setItem("authResult", JSON.stringify(authResult))
      router.push("/dashboard")

    } catch (error) {
      alert("Could not connect to the authentication server. Make sure the backend is running on port 5000.")
      setIsLoading(false)
    }
  }

  const FileUploadZone = ({
    id,
    label,
    accept,
    type,
  }: {
    id: string
    label: string
    accept: string
    type: "ecgHeader" | "ecgData" | "fingerprint"
  }) => {
    const fileData = files[type]
    const hasFile = !!fileData.file

    return (
      <div className="relative">
        <label
          htmlFor={id}
          className={cn(
            "flex h-[64px] cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 transition-all duration-200",
            hasFile
              ? "border-green-500/40 bg-green-500/5"
              : "border-border hover:border-black/30 hover:bg-black/5 dark:hover:border-white/30 dark:hover:bg-white/5"
          )}
        >
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              hasFile ? "bg-green-500/20" : "bg-secondary"
            )}
          >
            {hasFile ? (
              <Check className="h-4 w-4 text-green-500" />
            ) : (
              <Upload className="h-4 w-4 text-muted-foreground" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            {hasFile ? (
              <p className="truncate text-sm font-medium text-foreground">
                {fileData.name}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">{label}</p>
            )}
          </div>
        </label>

        <input
          id={id}
          type="file"
          accept={accept}
          onChange={(e) => handleFileChange(type, e)}
          className="sr-only"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-[460px]">

          {/* Header */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-card border border-border shadow-lg">
              <Lock className="h-7 w-7 text-black dark:text-white" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              EcgAuth
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Secure Multimodal Biometric Login
            </p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* User ID */}
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  User ID
                </label>

                <input
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Enter your user ID"
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-black/40 focus:outline-none focus:ring-1 focus:ring-black/20 dark:focus:border-white/40 dark:focus:ring-white/20"
                />
              </div>

              {/* Uploads */}
              <div className="space-y-3">
                <FileUploadZone
                  id="ecgHeader"
                  label="ECG Header (.hea)"
                  accept=".hea"
                  type="ecgHeader"
                />
                <FileUploadZone
                  id="ecgData"
                  label="ECG Data (.dat)"
                  accept=".dat"
                  type="ecgData"
                />
                <FileUploadZone
                  id="fingerprint"
                  label="Fingerprint Image (.tif, .png, .bmp)"
                  accept=".tif,.tiff,.png,.bmp"
                  type="fingerprint"
                />
              </div>

              {/* Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 w-full rounded-xl bg-black py-3 text-sm font-semibold text-white transition-all duration-200 hover:opacity-90 dark:bg-white dark:text-black disabled:opacity-50"
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>

            </form>
          </div>

          {/* Badges */}
          <div className="mt-6 flex items-center justify-center gap-3">
            {["Non-Invertible", "Revocable", "Unlinkable"].map((badge) => (
              <div
                key={badge}
                className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1.5"
              >
                <Shield className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{badge}</span>
              </div>
            ))}
          </div>

        </div>
      </main>
    </div>
  )
}