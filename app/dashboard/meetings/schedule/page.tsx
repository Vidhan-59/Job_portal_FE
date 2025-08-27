"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { MeetingsProvider } from "@/contexts/meetings-context"
import { ScheduleMeetingForm } from "@/components/meetings/schedule-meeting-form"

export default function ScheduleMeetingPage() {
  return (
    <ProtectedRoute allowedRoles={["recruiting_hr"]}>
      <MeetingsProvider>
        <DashboardLayout>
          <ScheduleMeetingForm />
        </DashboardLayout>
      </MeetingsProvider>
    </ProtectedRoute>
  )
}
