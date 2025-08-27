"use client"

import { use } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { EditJobForm } from "@/components/jobs/edit-job-form"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default function EditJobPage({ params }: PageProps) {
  const { id } = use(params)
  
  return (
    <ProtectedRoute allowedRoles={["recruiting_hr"]}>
      <DashboardLayout>
        <EditJobForm jobId={Number(id)} />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
