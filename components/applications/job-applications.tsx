"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2, User, Calendar, FileText } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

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

interface JobApplicationsProps {
  jobId: number
}

export function JobApplications({ jobId }: JobApplicationsProps) {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null)
  const [statusUpdate, setStatusUpdate] = useState("")
  const [notes, setNotes] = useState("")
  const [updating, setUpdating] = useState(false)

  const { token } = useAuth()
  const API_BASE = "http://localhost:8000"

  const fetchApplications = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/applications/?job=${jobId}`, {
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

  const updateApplicationStatus = async () => {
    if (!selectedApplication || !statusUpdate || !token) return

    setUpdating(true)
    try {
      const response = await fetch(`${API_BASE}/api/applications/${selectedApplication.id}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job: selectedApplication.job,
          cover_letter: selectedApplication.cover_letter,
          status: statusUpdate,
          notes: notes,
        }),
      })

      if (response.ok) {
        await fetchApplications()
        setSelectedApplication(null)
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
    fetchApplications()
  }, [jobId, token])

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
      case "interview_scheduled":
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
    return status // Status values are already properly formatted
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

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Job Applications</h1>
        <p className="text-muted-foreground">Review and manage applications for this position</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {applications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No applications received yet.</p>
              </CardContent>
            </Card>
          ) : (
            applications.map((application) => (
              <Card
                key={application.id}
                className={`cursor-pointer transition-colors ${
                  selectedApplication?.id === application.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedApplication(application)}
              >
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{application.applicant_name}</CardTitle>
                        <CardDescription>Job: {application.job_title}</CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(application.status)}>{formatStatus(application.status)}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Applied {getTimeAgo(application.applied_at)}</span>
                      </div>
                    </div>
                    {application.cover_letter && (
                      <div>
                        <p className="text-sm font-medium mb-1">Cover Letter:</p>
                        <p className="text-sm text-muted-foreground line-clamp-2">{application.cover_letter}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="lg:col-span-1">
          {selectedApplication ? (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Application Details</CardTitle>
                <CardDescription>Review and update application status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium">{selectedApplication.applicant_name}</h4>
                  <p className="text-sm text-muted-foreground">Job: {selectedApplication.job_title}</p>
                </div>

                <div>
                  <Label className="text-sm font-medium">Current Status</Label>
                  <Badge className={`${getStatusColor(selectedApplication.status)} mt-1`}>
                    {formatStatus(selectedApplication.status)}
                  </Badge>
                </div>

                {selectedApplication.cover_letter && (
                  <div>
                    <Label className="text-sm font-medium">Cover Letter</Label>
                    <div className="mt-1 p-3 bg-muted rounded-md">
                      <p className="text-sm">{selectedApplication.cover_letter}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Update Status</Label>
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
                    placeholder="Add notes about this application..."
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
            <Card>
              <CardContent className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Select an application to view details and update status</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
