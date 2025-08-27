"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "./auth-context"

interface Application {
  id: number
  job: number
  job_title: string
  applicant_name: string
  cover_letter: string
  status: string // Allow any string to handle both API response formats
  applied_at: string
  updated_at: string
  notes?: string
}

interface ApplicationHistory {
  id: number
  application: number
  status: string
  changed_by: number
  changed_date: string
  notes?: string
}

interface ApplicationsContextType {
  applications: Application[]
  loading: boolean
  error: string | null
  fetchApplications: () => Promise<void>
  applyToJob: (jobId: number, coverLetter: string) => Promise<void>
  getApplicationHistory: (applicationId: number) => Promise<ApplicationHistory[]>
}

const ApplicationsContext = createContext<ApplicationsContextType | undefined>(undefined)

export function ApplicationsProvider({ children }: { children: React.ReactNode }) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { token } = useAuth()
  const API_BASE = "http://localhost:8000"

  const fetchApplications = async () => {
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/api/applications/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setApplications(data.results || data)
      } else {
        throw new Error("Failed to fetch applications")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch applications")
    } finally {
      setLoading(false)
    }
  }

  const applyToJob = async (jobId: number, coverLetter: string) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/applications/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job: jobId,
          cover_letter: coverLetter,
        }),
      })

      if (response.ok) {
        await fetchApplications() // Refresh applications list
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to apply to job")
      }
    } catch (err) {
      throw err
    }
  }

  const getApplicationHistory = async (applicationId: number): Promise<ApplicationHistory[]> => {
    if (!token) return []

    try {
      const response = await fetch(`${API_BASE}/api/applications/${applicationId}/history/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        return data.results || data
      } else {
        throw new Error("Failed to fetch application history")
      }
    } catch (err) {
      console.error("Error fetching application history:", err)
      return []
    }
  }

  useEffect(() => {
    if (token) {
      fetchApplications()
    }
  }, [token])

  return (
    <ApplicationsContext.Provider
      value={{
        applications,
        loading,
        error,
        fetchApplications,
        applyToJob,
        getApplicationHistory,
      }}
    >
      {children}
    </ApplicationsContext.Provider>
  )
}

export function useApplications() {
  const context = useContext(ApplicationsContext)
  if (context === undefined) {
    throw new Error("useApplications must be used within an ApplicationsProvider")
  }
  return context
}
