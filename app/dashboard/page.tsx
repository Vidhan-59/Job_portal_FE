"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { JobsProvider } from "@/contexts/jobs-context"
import { ApplicationsProvider } from "@/contexts/applications-context"
import { StudentDashboard } from "@/components/dashboard/student-dashboard"
import { HRDashboard } from "@/components/dashboard/hr-dashboard"
import { useAuth } from "@/contexts/auth-context"

export default function DashboardPage() {
  const { user } = useAuth()

  return (
    <ProtectedRoute>
      <JobsProvider>
        <ApplicationsProvider>
          <DashboardLayout>{user?.role === "student" ? <StudentDashboard /> : <HRDashboard />}</DashboardLayout>
        </ApplicationsProvider>
      </JobsProvider>
    </ProtectedRoute>
  )
}
