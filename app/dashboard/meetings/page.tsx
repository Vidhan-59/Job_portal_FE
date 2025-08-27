"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { MeetingsProvider } from "@/contexts/meetings-context"
import { MeetingsList } from "@/components/meetings/meetings-list"

export default function MeetingsPage() {
  return (
    <ProtectedRoute>
      <MeetingsProvider>
        <DashboardLayout>
          <MeetingsList />
        </DashboardLayout>
      </MeetingsProvider>
    </ProtectedRoute>
  )
}
