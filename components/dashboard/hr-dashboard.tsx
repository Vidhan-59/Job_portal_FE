"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { HRJobCard } from "@/components/jobs/hr-job-card"
import { Plus, Briefcase, Users, Calendar, TrendingUp, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

interface DashboardStats {
  overview: {
    active_jobs: number
    total_jobs: number
    total_applications: number
    scheduled_interviews: number
    response_rate: number
    response_rate_change: number
    interviews_change: number
  }
  recent_activity: {
    recent_applications: Array<{
      id: number
      job: {
        id: number
        title: string
        department: string
      }
      applicant: {
        id: number
        first_name: string
        last_name: string
        email: string
      }
      status: string
      applied_at: string
    }>
    recent_meetings: Array<{
      id: number
      title: string
      meeting_type: string
      start_time: string
      status: string
      applicant_name: string
      job_title: string
      created_by: string
    }>
  }
  breakdowns: {
    application_status: Array<{ status: string; count: number }>
    job_status: Array<{ status: string; count: number }>
    meeting_type: Array<{ meeting_type: string; count: number }>
  }
  trends: {
    applications_this_month: number
    applications_last_month: number
    this_week_interviews: number
    last_week_interviews: number
  }
}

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

export function HRDashboard() {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { token } = useAuth()

  const API_BASE = "http://localhost:8000"

  const fetchDashboardStats = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/hr/dashboard/stats/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setDashboardStats(data)
      } else {
        throw new Error("Failed to fetch dashboard stats")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch dashboard stats")
    }
  }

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
        const jobsData: Job[] = rawJobs.map((r: any) => ({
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
      } else {
        throw new Error("Failed to fetch jobs")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch jobs")
      setJobs([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const handleToggleJobStatus = async (jobId: number) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/jobs/${jobId}/close/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        await fetchJobs() // Refresh jobs list
      } else {
        throw new Error("Failed to update job status")
      }
    } catch (err) {
      console.error("Error updating job status:", err)
    }
  }

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true)
      await Promise.all([fetchDashboardStats(), fetchJobs()])
      setLoading(false)
    }
    loadDashboardData()
  }, [token])

  const scheduledInterviewsCount = (
    (dashboardStats?.overview.scheduled_interviews ?? 0) > 0
      ? dashboardStats?.overview.scheduled_interviews
      : (dashboardStats?.recent_activity.recent_meetings?.length ?? 0)
  ) || 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">HR Dashboard</h1>
          <p className="text-muted-foreground">Manage your job postings and applications</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/jobs/create">
            <Plus className="mr-2 h-4 w-4" />
            Post New Job
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.overview.active_jobs || 0}</div>
            <p className="text-xs text-muted-foreground">
              out of {dashboardStats?.overview.total_jobs || 0} total jobs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.overview.total_applications || 0}</div>
            <p className="text-xs text-muted-foreground">across all job postings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviews Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scheduledInterviewsCount}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.overview.interviews_change && dashboardStats.overview.interviews_change > 0 ? '+' : ''}
              {dashboardStats?.overview.interviews_change || 0} this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardStats?.overview.response_rate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              {dashboardStats?.overview.response_rate_change && dashboardStats.overview.response_rate_change > 0 ? '+' : ''}
              {dashboardStats?.overview.response_rate_change || 0}% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Your Job Postings</h2>
          <Button variant="outline" asChild>
            <Link href="/dashboard/jobs">View All</Link>
          </Button>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {!loading && !error && (
          <>
            {(!jobs || jobs.length === 0) ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground mb-4">You haven't posted any jobs yet.</p>
                  <Button asChild>
                    <Link href="/dashboard/jobs/create">Post Your First Job</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {Array.isArray(jobs) && jobs.slice(0, 3).map((job) => (
                  <HRJobCard key={job.id} job={job} onToggleStatus={handleToggleJobStatus} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Applications</CardTitle>
            <CardDescription>Latest applications to review</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardStats?.recent_activity.recent_applications.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No recent applications</p>
              ) : (
                dashboardStats?.recent_activity.recent_applications.slice(0, 3).map((application) => (
                  <div key={application.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {application.applicant.first_name} {application.applicant.last_name}
                      </p>
                      <p className="text-sm text-muted-foreground">{application.job.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Applied {new Date(application.applied_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        application.status === 'reviewing' ? 'bg-blue-100 text-blue-800' :
                        application.status === 'shortlisted' ? 'bg-purple-100 text-purple-800' :
                        application.status === 'selected' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {application.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/dashboard/applications/${application.id}`}>Review</Link>
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Interviews</CardTitle>
            <CardDescription>Scheduled interviews this week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardStats?.recent_activity.recent_meetings.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No upcoming interviews</p>
              ) : (
                dashboardStats?.recent_activity.recent_meetings.slice(0, 3).map((meeting) => (
                  <div key={meeting.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{meeting.applicant_name}</p>
                      <p className="text-sm text-muted-foreground">{meeting.job_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(meeting.start_time).toLocaleDateString()} at{' '}
                        {new Date(meeting.start_time).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        meeting.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                        meeting.status === 'completed' ? 'bg-green-100 text-green-800' :
                        meeting.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {meeting.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/dashboard/meetings/${meeting.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
