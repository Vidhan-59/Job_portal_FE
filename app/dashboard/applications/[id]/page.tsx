"use client"

import { use } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ApplicationsProvider } from "@/contexts/applications-context"
import { ApplicationDetails } from "@/components/applications/application-details"

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default function ApplicationDetailsPage({ params }: PageProps) {
  const { id } = use(params)
  
  return (
    <ProtectedRoute>
      <ApplicationsProvider>
        <DashboardLayout>
          <ApplicationDetails applicationId={Number(id)} />
        </DashboardLayout>
      </ApplicationsProvider>
    </ProtectedRoute>
  )
}
