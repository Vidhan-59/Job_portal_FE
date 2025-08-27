"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "./auth-context"

interface Meeting {
  id: number
  application: number
  application_details: {
    id: number
    job_title: string
    applicant_name: string
    status: string
    applicant_email: string
  }
  title: string
  description: string
  meeting_type: "hr_screening" | "technical_interview" | "final_interview" | "team_discussion"
  start_time: string
  end_time: string
  meeting_link: string
  status: "scheduled" | "completed" | "cancelled" | "rescheduled"
  notes?: string
  location?: string
  attendees: Array<{
    id: number
    email: string
    first_name: string
    last_name: string
    full_name: string
  }>
  interviewer_name: string
  interviewer_email: string
  created_at: string
  updated_at: string
  duration_minutes: number
  is_upcoming: boolean
  is_past: boolean
}

interface MeetingsContextType {
  meetings: Meeting[]
  loading: boolean
  error: string | null
  fetchMeetings: () => Promise<void>
  scheduleMeeting: (meetingData: ScheduleMeetingData) => Promise<void>
  updateMeeting: (meetingId: number, updateData: Partial<Meeting>) => Promise<void>
  rescheduleMeeting: (meetingId: number, newDate: string, notes?: string) => Promise<void>
  getMeetingById: (id: number) => Meeting | undefined
}

interface ScheduleMeetingData {
  application: number
  title: string
  description: string
  meeting_type: "hr_screening" | "technical_interview" | "final_interview" | "team_discussion"
  start_time: string
  end_time: string
  meeting_link: string
  attendee_ids: number[]
}

const MeetingsContext = createContext<MeetingsContextType | undefined>(undefined)

export function MeetingsProvider({ children }: { children: React.ReactNode }) {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { token } = useAuth()
  const API_BASE = "http://localhost:8000"

  const fetchMeetings = async () => {
    if (!token) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/api/meetings/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setMeetings(data.results || data)
      } else {
        throw new Error("Failed to fetch meetings")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch meetings")
    } finally {
      setLoading(false)
    }
  }

  const scheduleMeeting = async (meetingData: ScheduleMeetingData) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/meetings/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(meetingData),
      })

      if (response.ok) {
        await fetchMeetings() // Refresh meetings list

        // Also update the related application status to "interview_scheduled"
        try {
          // Fetch current application to preserve required fields
          const appRes = await fetch(`${API_BASE}/api/applications/${meetingData.application}/`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          })
          if (appRes.ok) {
            const appData = await appRes.json()
            await fetch(`${API_BASE}/api/applications/${meetingData.application}/`, {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                job: appData.job,
                cover_letter: appData.cover_letter,
                status: "interview_scheduled",
                notes: appData.notes ?? "",
              }),
            })
          }
        } catch (_) {
          // Silently ignore status sync errors
        }
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to schedule meeting")
      }
    } catch (err) {
      throw err
    }
  }

  const updateMeeting = async (meetingId: number, updateData: Partial<Meeting>) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/meetings/${meetingId}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        await fetchMeetings() // Refresh meetings list
      } else {
        throw new Error("Failed to update meeting")
      }
    } catch (err) {
      throw err
    }
  }

  const rescheduleMeeting = async (meetingId: number, newDate: string, notes?: string) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/meetings/${meetingId}/reschedule/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scheduled_date: newDate,
          notes: notes,
        }),
      })

      if (response.ok) {
        await fetchMeetings() // Refresh meetings list
      } else {
        throw new Error("Failed to reschedule meeting")
      }
    } catch (err) {
      throw err
    }
  }

  const getMeetingById = (id: number) => {
    return meetings.find((meeting) => meeting.id === id)
  }

  useEffect(() => {
    if (token) {
      fetchMeetings()
    }
  }, [token])

  return (
    <MeetingsContext.Provider
      value={{
        meetings,
        loading,
        error,
        fetchMeetings,
        scheduleMeeting,
        updateMeeting,
        rescheduleMeeting,
        getMeetingById,
      }}
    >
      {children}
    </MeetingsContext.Provider>
  )
}

export function useMeetings() {
  const context = useContext(MeetingsContext)
  if (context === undefined) {
    throw new Error("useMeetings must be used within a MeetingsProvider")
  }
  return context
}
