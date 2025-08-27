"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { useMeetings } from "@/contexts/meetings-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"

interface Application {
  id: number
  job_title: string
  company: string
  applicant_name: string
  applicant_email: string
  status: string
}

export function ScheduleMeetingForm() {
  const [formData, setFormData] = useState({
    application: "",
    title: "",
    description: "",
    scheduled_date: "",
    scheduled_time: "",
    duration_minutes: "60",
    meeting_type: "",
    meeting_link: "",
    location: "",
    notes: "",
  })
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const { token, user } = useAuth()
  const { scheduleMeeting } = useMeetings()
  const router = useRouter()
  const API_BASE = "http://localhost:8000"

  const fetchApplications = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/applications/?status=shortlisted`, {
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

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSubmitting(true)

    if (!formData.application || !formData.title || !formData.description || !formData.scheduled_date || !formData.scheduled_time || !formData.meeting_type) {
      setError("Please fill in all required fields")
      setSubmitting(false)
      return
    }

    try {
      const scheduledDateTime = new Date(`${formData.scheduled_date}T${formData.scheduled_time}`)
      const endDateTime = new Date(scheduledDateTime.getTime() + Number(formData.duration_minutes) * 60000)

              await scheduleMeeting({
          application: Number(formData.application),
          title: formData.title,
          description: formData.description,
          meeting_type: formData.meeting_type as "hr_screening" | "technical_interview" | "final_interview" | "team_discussion",
          start_time: scheduledDateTime.toISOString(),
          end_time: endDateTime.toISOString(),
          meeting_link: formData.meeting_link || "",
          attendee_ids: user ? [user.id] : [], // Include current user as attendee
        })

      router.push("/dashboard/meetings")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to schedule meeting")
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [token])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Schedule Interview</h1>
        <p className="text-muted-foreground">Schedule an interview with a candidate</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Interview Details</CardTitle>
          <CardDescription>Fill in the information about the interview</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label>Select Application *</Label>
              <Select value={formData.application} onValueChange={(value) => handleInputChange("application", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an application to schedule interview for" />
                </SelectTrigger>
                <SelectContent>
                  {applications.map((app) => (
                    <SelectItem key={app.id} value={app.id.toString()}>
                      {app.job_title} - {app.applicant_name} ({app.company})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Interview Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Technical Interview - Senior Software Engineer"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="e.g., Technical screening interview covering Python, Django, and system design concepts"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                disabled={submitting}
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="scheduled_date">Date *</Label>
                <Input
                  id="scheduled_date"
                  type="date"
                  value={formData.scheduled_date}
                  onChange={(e) => handleInputChange("scheduled_date", e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduled_time">Time *</Label>
                <Input
                  id="scheduled_time"
                  type="time"
                  value={formData.scheduled_time}
                  onChange={(e) => handleInputChange("scheduled_time", e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Meeting Type *</Label>
                <Select
                  value={formData.meeting_type}
                  onValueChange={(value) => handleInputChange("meeting_type", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select meeting type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hr_screening">HR Screening</SelectItem>
                    <SelectItem value="technical_interview">Technical Interview</SelectItem>
                    <SelectItem value="final_interview">Final Interview</SelectItem>
                    <SelectItem value="team_discussion">Team Discussion</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration_minutes">Duration (minutes)</Label>
                <Select
                  value={formData.duration_minutes}
                  onValueChange={(value) => handleInputChange("duration_minutes", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(formData.meeting_type === "hr_screening" || formData.meeting_type === "technical_interview" || formData.meeting_type === "final_interview") && (
              <div className="space-y-2">
                <Label htmlFor="meeting_link">Meeting Link</Label>
                <Input
                  id="meeting_link"
                  placeholder="https://zoom.us/j/123456789 or https://meet.google.com/abc-def-ghi"
                  value={formData.meeting_link}
                  onChange={(e) => handleInputChange("meeting_link", e.target.value)}
                  disabled={submitting}
                />
              </div>
            )}

            {formData.meeting_type === "team_discussion" && (
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="Office address or meeting room"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  disabled={submitting}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Additional information about the interview..."
                value={formData.notes}
                onChange={(e) => handleInputChange("notes", e.target.value)}
                disabled={submitting}
                rows={3}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  "Schedule Interview"
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={submitting}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
