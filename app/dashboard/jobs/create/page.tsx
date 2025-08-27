"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { CreateJobForm } from "@/components/jobs/create-job-form"

export default function CreateJobPage() {
  return (
    <ProtectedRoute allowedRoles={["recruiting_hr"]}>
      <DashboardLayout>
        <CreateJobForm />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
