"use client"
import { useMeetings } from "@/contexts/meetings-context"
import { useAuth } from "@/contexts/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Clock, Video, Phone, MapPin, Loader2, Search, Plus } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useState, useMemo } from "react"
import Link from "next/link"

export function MeetingsList() {
  const { meetings, loading, error } = useMeetings()
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")

  const filteredMeetings = useMemo(() => {
    let filtered = meetings

    if (searchTerm) {
      filtered = filtered.filter(
        (meeting) =>
          meeting.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          meeting.application_details.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          meeting.application_details.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((meeting) => meeting.status === statusFilter)
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter((meeting) => meeting.meeting_type === typeFilter)
    }

    return filtered.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
  }, [meetings, searchTerm, statusFilter, typeFilter])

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
      case "hr_screening":
        return <Phone className="h-4 w-4" />
      case "technical_interview":
        return <Video className="h-4 w-4" />
      case "final_interview":
        return <Video className="h-4 w-4" />
      case "team_discussion":
        return <MapPin className="h-4 w-4" />
      default:
        return <Calendar className="h-4 w-4" />
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date()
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">{user?.role === "student" ? "My Interviews" : "Scheduled Interviews"}</h1>
          <p className="text-muted-foreground">
            {user?.role === "student"
              ? "View and manage your upcoming interviews"
              : "Manage interviews with candidates"}
          </p>
        </div>
        {user?.role === "recruiting_hr" && (
          <Button asChild>
            <Link href="/dashboard/meetings/schedule">
              <Plus className="mr-2 h-4 w-4" />
              Schedule Interview
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by job title, company, or candidate..."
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
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="rescheduled">Rescheduled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="video">Video Call</SelectItem>
                <SelectItem value="phone">Phone Call</SelectItem>
                <SelectItem value="in_person">In Person</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Meetings List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">{filteredMeetings.length} meetings found</p>
        </div>

        {filteredMeetings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                {meetings.length === 0 ? "No meetings scheduled yet." : "No meetings match your search criteria."}
              </p>
              {meetings.length === 0 && user?.role === "recruiting_hr" && (
                <Button asChild>
                  <Link href="/dashboard/meetings/schedule">Schedule Your First Interview</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredMeetings.map((meeting) => {
              const { date, time } = formatDateTime(meeting.start_time)
              const upcoming = isUpcoming(meeting.start_time)

              return (
                <Card key={meeting.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg hover:text-primary">
                          <Link href={`/dashboard/meetings/${meeting.id}`}>{meeting.title}</Link>
                        </CardTitle>
                        <CardDescription className="text-base font-medium">{meeting.application_details.job_title}</CardDescription>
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
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm">
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>{date}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{time}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {getMeetingIcon(meeting.meeting_type)}
                            <span>{formatMeetingType(meeting.meeting_type)}</span>
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">{meeting.duration_minutes} min</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-sm">
                          <span className="text-muted-foreground">
                            {user?.role === "student" ? "Interviewer: " : "Candidate: "}
                          </span>
                          <span className="font-medium">
                            {user?.role === "student" ? meeting.interviewer_name : meeting.application_details.applicant_name}
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <div className="flex gap-2">
                          {meeting.meeting_link && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={meeting.meeting_link} target="_blank" rel="noopener noreferrer">
                                Join Meeting
                              </a>
                            </Button>
                          )}
                        </div>
                        <Button size="sm" asChild>
                          <Link href={`/dashboard/meetings/${meeting.id}`}>View Details</Link>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
