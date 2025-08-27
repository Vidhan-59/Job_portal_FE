"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { HRJobCard } from "./hr-job-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Search, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

interface Job {
  id: number
  title: string
  company: string
  location: string
  job_type: "full_time" | "part_time" | "contract" | "internship"
  experience_level: "entry" | "mid" | "senior"
  posted_date: string
  is_active: boolean
  applications_count?: number
}

export function HRJobsManagement() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const { token } = useAuth()
  const API_BASE = "http://localhost:8000"

  const fetchJobs = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/jobs/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        // Ensure jobs is always an array and normalize shape
        const rawJobs = Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : []
        const jobsData = rawJobs.map((r: any) => ({
          id: r.id,
          title: r.title,
          company: r.company ?? r.company_name ?? "",
          location: r.location ?? "",
          job_type: r.job_type,
          experience_level: r.experience_level,
          posted_date: r.created_at ?? r.posted_date ?? "",
          is_active: typeof r.is_active === "boolean" ? r.is_active : (r.status ? r.status === "active" : true),
          applications_count: r.applications_count ?? 0,
        }))
        setJobs(jobsData)
        setFilteredJobs(jobsData)
      } else {
        throw new Error("Failed to fetch jobs")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch jobs")
      setJobs([]) // Set empty array on error
      setFilteredJobs([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleToggleJobStatus = async (jobId: number) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/hr/dashboard/jobs/${jobId}/close/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        await fetchJobs()
      } else {
        throw new Error("Failed to update job status")
      }
    } catch (err) {
      console.error("Error updating job status:", err)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [token])

  useEffect(() => {
    if (!Array.isArray(jobs)) return
    
    let filtered = jobs

    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.location.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((job) => (statusFilter === "active" ? job.is_active : !job.is_active))
    }

    setFilteredJobs(filtered)
  }, [jobs, searchTerm, statusFilter])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Job Management</h1>
          <p className="text-muted-foreground">Manage all your job postings</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/jobs/create">
            <Plus className="mr-2 h-4 w-4" />
            Post New Job
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs by title, company, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jobs</SelectItem>
                <SelectItem value="active">Active Only</SelectItem>
                <SelectItem value="inactive">Inactive Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Jobs List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            {Array.isArray(filteredJobs) ? filteredJobs.length : 0} jobs found
          </p>
        </div>

        {(!filteredJobs || filteredJobs.length === 0) ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                {(!jobs || jobs.length === 0) ? "You haven't posted any jobs yet." : "No jobs match your search criteria."}
              </p>
              {(!jobs || jobs.length === 0) && (
                <Button asChild>
                  <Link href="/dashboard/jobs/create">Post Your First Job</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {Array.isArray(filteredJobs) && filteredJobs.map((job) => (
              <HRJobCard key={job.id} job={job} onToggleStatus={handleToggleJobStatus} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
