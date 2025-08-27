"use client"

import { use } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { MeetingsProvider } from "@/contexts/meetings-context"
import { MeetingDetails } from "@/components/meetings/meeting-details"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default function MeetingDetailsPage({ params }: PageProps) {
  const { id } = use(params)
  
  return (
    <ProtectedRoute>
      <MeetingsProvider>
        <DashboardLayout>
          <MeetingDetails meetingId={Number(id)} />
        </DashboardLayout>
      </MeetingsProvider>
    </ProtectedRoute>
  )
}
