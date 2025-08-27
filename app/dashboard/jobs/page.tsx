"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { HRJobsManagement } from "@/components/jobs/hr-jobs-management"

export default function JobsManagementPage() {
  return (
    <ProtectedRoute allowedRoles={["recruiting_hr"]}>
      <DashboardLayout>
        <HRJobsManagement />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
