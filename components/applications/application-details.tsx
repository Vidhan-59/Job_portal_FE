"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useApplications } from "@/contexts/applications-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Calendar, Clock, Loader2, ArrowLeft } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

interface Application {
  id: number
  job: number
  job_title: string
  company: string
  applicant: number
  applicant_name: string
  applicant_email: string
  cover_letter: string
  status: string // Allow any string to handle both API response formats
  applied_at: string
  updated_at: string
  applicant_details?: {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
    role: string
    phone: string
  }
  applicant_profile?: {
    id: number
    user: {
      id: number
      username: string
      email: string
      first_name: string
      last_name: string
      role: string
      phone: string
    }
    resume?: string
    skills?: string
    experience_years?: number
    portfolio_url?: string
    github_url?: string
    linkedin_url?: string
  }
}

interface ApplicationHistory {
  id: number
  application: number
  status: string
  changed_by: number
  changed_by_name: string
  changed_at: string
  notes?: string
}

interface ApplicationDetailsProps {
  applicationId: number
}

export function ApplicationDetails({ applicationId }: ApplicationDetailsProps) {
  const [application, setApplication] = useState<Application | null>(null)
  const [history, setHistory] = useState<ApplicationHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusUpdate, setStatusUpdate] = useState("")
  const [notes, setNotes] = useState("")
  const [updating, setUpdating] = useState(false)

  const { user, token } = useAuth()
  const { getApplicationHistory } = useApplications()
  const API_BASE = "http://localhost:8000"
  

  const fetchApplication = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/applications/${applicationId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setApplication(data)
      } else {
        throw new Error("Failed to fetch application details")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch application details")
    }
  }

  const fetchHistory = async () => {
    try {
      const historyData = await getApplicationHistory(applicationId)
      setHistory(historyData)
    } catch (err) {
      console.error("Error fetching application history:", err)
    }
  }

  const updateApplicationStatus = async () => {
    if (!statusUpdate || !token || !application) return

    setUpdating(true)
    try {
      const response = await fetch(`${API_BASE}/api/applications/${applicationId}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job: application.job,
          cover_letter: application.cover_letter,
          status: statusUpdate,
          notes: notes,
        }),
      })

      if (response.ok) {
        await fetchApplication()
        await fetchHistory()
        setStatusUpdate("")
        setNotes("")
      } else {
        throw new Error("Failed to update application status")
      }
    } catch (err) {
      console.error("Error updating application:", err)
    } finally {
      setUpdating(false)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      await fetchApplication()
      await fetchHistory()
      setLoading(false)
    }
    loadData()
  }, [applicationId, token])

  useEffect(() => {
    // Auto-mark as reviewing when HR views a pending application
    const autoMarkReviewing = async () => {
      if (!token || !user?.role === "recruiting_hr" || !application) return
      const current = application.status?.toLowerCase()
      if (!current || current === "pending") {
        try {
          setUpdating(true)
          const response = await fetch(`${API_BASE}/api/applications/${applicationId}/`, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              job: application.job,
              cover_letter: application.cover_letter,
              status: "reviewing",
              notes: notes,
            }),
          })
          if (response.ok) {
            await fetchApplication()
            await fetchHistory()
          }
        } catch (_) {
        } finally {
          setUpdating(false)
        }
      }
    }
    autoMarkReviewing()
  }, [application, user?.role, token, applicationId])

    const getStatusColor = (status: string) => {
    // Handle both lowercase and uppercase status values
    const normalizedStatus = status?.toLowerCase()
    switch (normalizedStatus) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "reviewing":
        return "bg-blue-100 text-blue-800"
      case "shortlisted":
        return "bg-purple-100 text-purple-800"
      case "interview scheduled":
        return "bg-purple-100 text-purple-800"
      case "selected":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatStatus = (status: string) => {
    // Handle both lowercase and uppercase status values
    if (!status) return status
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return "1 day ago"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
    return `${Math.ceil(diffDays / 30)} months ago`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error || !application) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error || "Application not found"}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/applications">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Applications
          </Link>
        </Button>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{application.job_title}</h1>
          <p className="text-xl text-muted-foreground">{application.company}</p>
        </div>
        <Badge className={getStatusColor(application.status)}>{formatStatus(application.status)}</Badge>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Info */}
          <Card>
            <CardHeader>
              <CardTitle>Application Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src="/placeholder.svg" alt={application.applicant_name} />
                  <AvatarFallback>
                    {application.applicant_name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{application.applicant_name}</p>
                  <p className="text-sm text-muted-foreground">{application.applicant_email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Applied {getTimeAgo(application.applied_at)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>Updated {getTimeAgo(application.updated_at)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Applicant Profile */}
          {application.applicant_profile && (
            <Card>
              <CardHeader>
                <CardTitle>Applicant Profile</CardTitle>
                <CardDescription>Additional details shared by the applicant</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {application.applicant_profile.resume && (
                  <div className="space-y-1">
                    <Label>Resume</Label>
                    <a
                      href={application.applicant_profile.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      Download Resume
                    </a>
                  </div>
                )}

                {application.applicant_profile.skills && (
                  <div className="space-y-1">
                    <Label>Skills</Label>
                    <p className="text-sm text-muted-foreground">{application.applicant_profile.skills}</p>
                  </div>
                )}

                {typeof application.applicant_profile.experience_years === 'number' && (
                  <div className="space-y-1">
                    <Label>Experience</Label>
                    <p className="text-sm text-muted-foreground">{application.applicant_profile.experience_years} year(s)</p>
                  </div>
                )}

                {(application.applicant_profile.portfolio_url || application.applicant_profile.github_url || application.applicant_profile.linkedin_url) && (
                  <div className="space-y-2">
                    <Label>Links</Label>
                    <div className="flex flex-col gap-1 text-sm">
                      {application.applicant_profile.portfolio_url && (
                        <a href={application.applicant_profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">Portfolio</a>
                      )}
                      {application.applicant_profile.github_url && (
                        <a href={application.applicant_profile.github_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">GitHub</a>
                      )}
                      {application.applicant_profile.linkedin_url && (
                        <a href={application.applicant_profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">LinkedIn</a>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Cover Letter */}
          {application.cover_letter && (
            <Card>
              <CardHeader>
                <CardTitle>Cover Letter</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap">{application.cover_letter}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Application History */}
          <Card>
            <CardHeader>
              <CardTitle>Application Timeline</CardTitle>
              <CardDescription>Track the progress of this application</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No status changes recorded yet.</p>
                ) : (
                  history.map((item, index) => (
                    <div key={item.id} className="flex space-x-3">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                        {index < history.length - 1 && <div className="w-px h-8 bg-border mt-2" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">
                            Status changed to{" "}
                            <Badge variant="outline" className="ml-1">
                              {formatStatus(item.status)}
                            </Badge>
                          </p>
                          <p className="text-xs text-muted-foreground">{getTimeAgo(item.changed_at)}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">by {item.changed_by_name}</p>
                        {item.notes && <p className="text-sm text-muted-foreground mt-1">{item.notes}</p>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          {user?.role === "recruiting_hr" ? (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Update Status</CardTitle>
                <CardDescription>Change the application status and add notes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Status</Label>
                  <Badge className={getStatusColor(application.status)}>{formatStatus(application.status)}</Badge>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label>New Status</Label>
                  <Select value={statusUpdate} onValueChange={setStatusUpdate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="reviewing">Reviewing</SelectItem>
                      <SelectItem value="shortlisted">Shortlisted</SelectItem>
                      <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                      <SelectItem value="selected">Selected</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add notes about this status change..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                <Button onClick={updateApplicationStatus} disabled={!statusUpdate || updating} className="w-full">
                  {updating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Status"
                  )}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Application Status</CardTitle>
                <CardDescription>Current status of your application</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <Badge className={`${getStatusColor(application.status)} text-lg px-4 py-2`}>
                    {formatStatus(application.status)}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Applied:</span>
                    <span>{new Date(application.applied_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated:</span>
                    <span>{new Date(application.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="font-medium">Next Steps</h4>
                  <div className="text-sm text-muted-foreground">
                    {application.status?.toLowerCase() === "pending" && "Your application is being reviewed by the hiring team."}
                    {application.status?.toLowerCase() === "reviewing" && "Your application is currently under review. You may hear back soon."}
                    {application.status?.toLowerCase() === "shortlisted" && "Great news! Your application has been shortlisted. You may be contacted for next steps."}
                    {application.status?.toLowerCase() === "interview_scheduled" &&
                      "Congratulations! An interview has been scheduled. Check your email for details."}
                    {application.status?.toLowerCase() === "selected" &&
                      "Congratulations! Your application has been selected. Check your email for next steps."}
                    {application.status?.toLowerCase() === "rejected" &&
                      "Unfortunately, your application was not selected for this position."}
                  </div>
                </div>

                <Button variant="outline" className="w-full bg-transparent" asChild>
                  <Link href={`/dashboard/jobs/${application.job}`}>View Job Details</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
