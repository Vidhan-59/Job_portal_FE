"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "./auth-context"

interface Job {
  id: number
  title: string
  company: string
  location: string
  job_type: "full_time" | "part_time" | "contract" | "internship"
  experience_level: "entry" | "mid" | "senior"
  status?: "draft" | "active" | "close"
  salary_min?: number
  salary_max?: number
  description: string
  requirements: string | string[]
  benefits: string[]
  posted_date: string
  application_deadline?: string
  is_active: boolean
  created_by: number
}

interface JobFilters {
  search: string
  location: string
  job_type: string
  experience_level: string
  salary_min?: number
  salary_max?: number
}

interface JobsContextType {
  jobs: Job[]
  loading: boolean
  error: string | null
  filters: JobFilters
  setFilters: (filters: Partial<JobFilters>) => void
  fetchJobs: () => Promise<void>
  getJobById: (id: number) => Job | undefined
  searchJobs: (query: string) => void
}

const JobsContext = createContext<JobsContextType | undefined>(undefined)

export function JobsProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFiltersState] = useState<JobFilters>({
    search: "",
    location: "",
    job_type: "",
    experience_level: "",
  })

  const { token } = useAuth()
  const API_BASE = "http://localhost:8000"

  const fetchJobs = async () => {
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const queryParams = new URLSearchParams()
      if (filters.search) queryParams.append("search", filters.search)
      if (filters.location) queryParams.append("location", filters.location)
      if (filters.job_type) queryParams.append("job_type", filters.job_type)
      if (filters.experience_level) queryParams.append("experience_level", filters.experience_level)
      if (filters.salary_min) queryParams.append("salary_min", filters.salary_min.toString())
      if (filters.salary_max) queryParams.append("salary_max", filters.salary_max.toString())

      const response = await fetch(`${API_BASE}/api/jobs/?${queryParams}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setJobs(data.results || data)
      } else {
        throw new Error("Failed to fetch jobs")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch jobs")
    } finally {
      setLoading(false)
    }
  }

  const setFilters = (newFilters: Partial<JobFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters }))
  }

  const getJobById = (id: number) => {
    return jobs.find((job) => job.id === id)
  }

  const searchJobs = (query: string) => {
    setFilters({ search: query })
  }

  useEffect(() => {
    if (token) {
      fetchJobs()
    }
  }, [token, filters])

  return (
    <JobsContext.Provider
      value={{
        jobs,
        loading,
        error,
        filters,
        setFilters,
        fetchJobs,
        getJobById,
        searchJobs,
      }}
    >
      {children}
    </JobsContext.Provider>
  )
}

export function useJobs() {
  const context = useContext(JobsContext)
  if (context === undefined) {
    throw new Error("useJobs must be used within a JobsProvider")
  }
  return context
}
