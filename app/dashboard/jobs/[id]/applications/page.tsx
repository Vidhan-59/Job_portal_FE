"use client"

import { use } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobApplications } from "@/components/applications/job-applications"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default function JobApplicationsPage({ params }: PageProps) {
  const { id } = use(params)
  
  return (
    <ProtectedRoute allowedRoles={["recruiting_hr"]}>
      <DashboardLayout>
        <JobApplications jobId={Number(id)} />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
