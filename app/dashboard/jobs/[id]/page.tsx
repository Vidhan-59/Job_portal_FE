"use client"

import { use } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ApplicationsProvider } from "@/contexts/applications-context"
import { JobDetails } from "@/components/jobs/job-details"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default function JobDetailsPage({ params }: PageProps) {
  const { id } = use(params)
  
  return (
    <ProtectedRoute>
      <ApplicationsProvider>
        <DashboardLayout>
          <JobDetails jobId={Number(id)} />
        </DashboardLayout>
      </ApplicationsProvider>
    </ProtectedRoute>
  )
}
