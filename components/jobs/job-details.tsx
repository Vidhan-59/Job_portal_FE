"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useApplications } from "@/contexts/applications-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  MapPin,
  Clock,
  DollarSign,
  Briefcase,
  Users,
  Calendar,
  CheckCircle,
  XCircle,
  Loader2,
  Edit,
  Eye,
} from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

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

interface JobDetailsProps {
  jobId: number
}

export function JobDetails({ jobId }: JobDetailsProps) {
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [applying, setApplying] = useState(false)
  const [coverLetter, setCoverLetter] = useState("")
  const [hasApplied, setHasApplied] = useState(false)
  const [showApplyDialog, setShowApplyDialog] = useState(false)

  const { user, token } = useAuth()
  const { applyToJob, applications } = useApplications()
  const API_BASE = "http://localhost:8000"

  const fetchJob = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/jobs/${jobId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const jobData = await response.json()
        setJob(jobData)
      } else {
        throw new Error("Failed to fetch job details")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch job details")
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    if (!coverLetter.trim()) {
      alert("Please write a cover letter")
      return
    }

    setApplying(true)
    try {
      await applyToJob(jobId, coverLetter)
      setHasApplied(true)
      setShowApplyDialog(false)
      setCoverLetter("")
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to apply to job")
    } finally {
      setApplying(false)
    }
  }

  useEffect(() => {
    fetchJob()
  }, [jobId, token])

  useEffect(() => {
    // Check if user has already applied to this job
    const existingApplication = applications.find((app) => app.job === jobId)
    setHasApplied(!!existingApplication)
  }, [applications, jobId])

  const formatJobType = (type: string) => {
    return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return null
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `$${min.toLocaleString()}+`
    return `Up to $${max?.toLocaleString()}`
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

  const isJobOwner = user?.role === "recruiting_hr" && job?.created_by === user?.id

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error || "Job not found"}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">{job.title}</h1>
          <p className="text-xl text-muted-foreground">{job.company}</p>
        </div>
        <div className="flex items-center gap-2">
        {job.is_active && <Badge variant="default">Active</Badge>}
          {isJobOwner && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/jobs/${job.id}/edit`}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/jobs/${job.id}/applications`}>
                  <Eye className="h-4 w-4 mr-1" />
                  Applications
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Job Info */}
          <Card>
            <CardHeader>
              <CardTitle>Job Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{job.location}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{formatJobType(job.job_type)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm capitalize">{job.experience_level} level</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Posted {getTimeAgo(job.created_at)}</span>
                </div>
              </div>

              {job.status && (
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={
                      job.status === "active" ? "default" : 
                      job.status === "draft" ? "secondary" : 
                      "destructive"
                    }
                  >
                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                  </Badge>
                </div>
              )}

              {formatSalary(job.salary_min, job.salary_max) && (
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="font-medium text-green-600">{formatSalary(job.salary_min, job.salary_max)}</span>
                </div>
              )}

              {job.application_deadline && (
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-orange-600" />
                  <span className="text-sm">
                    Application deadline: {new Date(job.application_deadline).toLocaleDateString()}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap">{job.description}</p>
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          {job.requirements && (
            <Card>
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
              </CardHeader>
              <CardContent>
                {Array.isArray(job.requirements) ? (
                  <ul className="space-y-2">
                    {job.requirements.map((requirement, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{requirement}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="space-y-2">
                    {job.requirements.split('\n').map((requirement, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{requirement.trim()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Benefits */}
          {job.benefits && job.benefits.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {job.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Apply for this position</CardTitle>
              <CardDescription>
                {hasApplied
                  ? "You have already applied to this job"
                  : "Submit your application to be considered for this role"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user?.role === "student" ? (
                hasApplied ? (
                  <div className="text-center py-4">
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Application submitted</p>
                    <Button variant="outline" className="mt-4 bg-transparent" asChild>
                      <Link href="/dashboard/applications">View My Applications</Link>
                    </Button>
                  </div>
                ) : job.status === "active" ? (
                  <Dialog open={showApplyDialog} onOpenChange={setShowApplyDialog}>
                    <DialogTrigger asChild>
                      <Button className="w-full">Apply Now</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Apply for {job.title}</DialogTitle>
                        <DialogDescription>
                          Write a cover letter to introduce yourself and explain why you're interested in this position.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="cover-letter">Cover Letter</Label>
                          <Textarea
                            id="cover-letter"
                            placeholder="Dear Hiring Manager,&#10;&#10;I am writing to express my interest in the [Job Title] position..."
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            rows={6}
                            required
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={handleApply} disabled={applying || !coverLetter.trim()}>
                            {applying ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              "Submit Application"
                            )}
                          </Button>
                          <Button variant="outline" onClick={() => setShowApplyDialog(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : (
                  <div className="text-center py-4">
                    <XCircle className="h-12 w-12 text-red-600 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      {job.status === "draft" 
                        ? "This job is in draft mode and not yet accepting applications"
                        : job.status === "close"
                        ? "This job is closed and no longer accepting applications"
                        : "This job is not currently accepting applications"}
                    </p>
                  </div>
                )
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground">
                    {user?.role === "recruiting_hr"
                      ? "You are viewing this job as an HR user"
                      : "Sign in as a student to apply for this job"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
