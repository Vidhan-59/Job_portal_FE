"use client"
import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { useMeetings } from "@/contexts/meetings-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Calendar, Clock, Video, Phone, MapPin, User, Mail, ArrowLeft, Edit, Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

interface MeetingDetailsProps {
  meetingId: number
}

export function MeetingDetails({ meetingId }: MeetingDetailsProps) {
  const [rescheduleDate, setRescheduleDate] = useState("")
  const [rescheduleTime, setRescheduleTime] = useState("")
  const [rescheduleNotes, setRescheduleNotes] = useState("")
  const [rescheduling, setRescheduling] = useState(false)
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false)

  const { user } = useAuth()
  const { getMeetingById, rescheduleMeeting } = useMeetings()
  const meeting = getMeetingById(meetingId)

  const handleReschedule = async () => {
    if (!rescheduleDate || !rescheduleTime) {
      alert("Please select a new date and time")
      return
    }

    setRescheduling(true)
    try {
      const newDateTime = new Date(`${rescheduleDate}T${rescheduleTime}`)
      await rescheduleMeeting(meetingId, newDateTime.toISOString(), rescheduleNotes)
      setShowRescheduleDialog(false)
      setRescheduleDate("")
      setRescheduleTime("")
      setRescheduleNotes("")
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to reschedule meeting")
    } finally {
      setRescheduling(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "rescheduled":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatStatus = (status: string) => {
    return status.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const formatMeetingType = (type: string) => {
    return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getMeetingIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-5 w-5" />
      case "phone":
        return <Phone className="h-5 w-5" />
      case "in_person":
        return <MapPin className="h-5 w-5" />
      default:
        return <Calendar className="h-5 w-5" />
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date()
  }

  if (!meeting) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Meeting not found</AlertDescription>
      </Alert>
    )
  }

  const { date, time } = formatDateTime(meeting.start_time)
  const upcoming = isUpcoming(meeting.start_time)
  const canReschedule = upcoming && meeting.status === "scheduled"

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/meetings">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Meetings
          </Link>
        </Button>
      </div>

      <div className="flex justify-between items-start">
        <div>
                  <h1 className="text-3xl font-bold">{meeting.title}</h1>
        <p className="text-xl text-muted-foreground">{meeting.application_details.job_title}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getStatusColor(meeting.status)}>{formatStatus(meeting.status)}</Badge>
          {upcoming && meeting.status === "scheduled" && (
            <Badge variant="outline" className="text-orange-600 border-orange-600">
              Upcoming
            </Badge>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Meeting Info */}
          <Card>
            <CardHeader>
              <CardTitle>Meeting Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{date}</p>
                    <p className="text-sm text-muted-foreground">Date</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{time}</p>
                    <p className="text-sm text-muted-foreground">{meeting.duration_minutes} minutes</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {getMeetingIcon(meeting.meeting_type)}
                  <div>
                    <p className="font-medium">{formatMeetingType(meeting.meeting_type)}</p>
                    <p className="text-sm text-muted-foreground">Meeting type</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                                    <p className="font-medium">
                  {user?.role === "student" ? meeting.interviewer_name : meeting.application_details.applicant_name}
                </p>
                    <p className="text-sm text-muted-foreground">
                      {user?.role === "student" ? "Interviewer" : "Candidate"}
                    </p>
                  </div>
                </div>
              </div>

              {meeting.meeting_link && (
                <div className="pt-4 border-t">
                  <Label className="text-sm font-medium">Meeting Link</Label>
                  <div className="mt-1">
                    <Button variant="outline" asChild>
                      <a href={meeting.meeting_link} target="_blank" rel="noopener noreferrer">
                        Join Meeting
                      </a>
                    </Button>
                  </div>
                </div>
              )}

              {meeting.location && (
                <div className="pt-4 border-t">
                  <Label className="text-sm font-medium">Location</Label>
                  <p className="mt-1 text-sm">{meeting.location}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Participants */}
          <Card>
            <CardHeader>
              <CardTitle>Participants</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-primary/10 p-2 rounded-full">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{meeting.application_details.applicant_name}</p>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    <span>{meeting.application_details.applicant_email}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Candidate</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="bg-secondary/10 p-2 rounded-full">
                  <User className="h-4 w-4 text-secondary" />
                </div>
                <div>
                  <p className="font-medium">{meeting.interviewer_name}</p>
                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    <span>{meeting.interviewer_email}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Interviewer</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          {meeting.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{meeting.notes}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
              <CardDescription>Manage this meeting</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {meeting.meeting_link && upcoming && (
                <Button className="w-full" asChild>
                  <a href={meeting.meeting_link} target="_blank" rel="noopener noreferrer">
                    Join Meeting
                  </a>
                </Button>
              )}

              {canReschedule && (
                <Dialog open={showRescheduleDialog} onOpenChange={setShowRescheduleDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full bg-transparent">
                      <Edit className="mr-2 h-4 w-4" />
                      Reschedule
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Reschedule Meeting</DialogTitle>
                      <DialogDescription>Select a new date and time for this meeting.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="reschedule-date">New Date</Label>
                          <Input
                            id="reschedule-date"
                            type="date"
                            value={rescheduleDate}
                            onChange={(e) => setRescheduleDate(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="reschedule-time">New Time</Label>
                          <Input
                            id="reschedule-time"
                            type="time"
                            value={rescheduleTime}
                            onChange={(e) => setRescheduleTime(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reschedule-notes">Reason (Optional)</Label>
                        <Textarea
                          id="reschedule-notes"
                          placeholder="Reason for rescheduling..."
                          value={rescheduleNotes}
                          onChange={(e) => setRescheduleNotes(e.target.value)}
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleReschedule} disabled={rescheduling}>
                          {rescheduling ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Rescheduling...
                            </>
                          ) : (
                            "Reschedule"
                          )}
                        </Button>
                        <Button variant="outline" onClick={() => setShowRescheduleDialog(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}

              <div className="pt-4 border-t text-sm text-muted-foreground">
                <p>
                  <strong>Created:</strong> {new Date(meeting.created_at).toLocaleDateString()}
                </p>
                <p>
                  <strong>Last Updated:</strong> {new Date(meeting.end_time).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
