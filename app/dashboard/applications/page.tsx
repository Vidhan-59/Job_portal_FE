"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ApplicationsProvider } from "@/contexts/applications-context"
import { MyApplications } from "@/components/applications/my-applications"
import { HRApplications } from "@/components/applications/hr-applications"
import { ApplicationStats } from "@/components/applications/application-stats"
import { useAuth } from "@/contexts/auth-context"

export default function ApplicationsPage() {
  const { user } = useAuth()

  return (
    <ProtectedRoute>
      <ApplicationsProvider>
        <DashboardLayout>
          {user?.role === "student" ? (
            <div className="space-y-6">
              <ApplicationStats />
              <MyApplications />
            </div>
          ) : (
            <div className="space-y-6">
              <ApplicationStats />
              <HRApplications />
            </div>
          )}
        </DashboardLayout>
      </ApplicationsProvider>
    </ProtectedRoute>
  )
}
