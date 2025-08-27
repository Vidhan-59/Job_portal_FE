"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MapPin, Clock, Users, MoreHorizontal, Edit, Eye, Archive } from "lucide-react"
import Link from "next/link"

interface Job {
  id: number
  title: string
  company: string
  location: string
  job_type: "full_time" | "part_time" | "contract" | "internship"
  experience_level: "entry" | "mid" | "senior"
  posted_date: string
  is_active: boolean
  applications_count?: number
}

interface HRJobCardProps {
  job: Job
  onToggleStatus?: (jobId: number) => void
}

export function HRJobCard({ job, onToggleStatus }: HRJobCardProps) {
  const formatJobType = (type: string) => {
    return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return "1 day ago"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
    return `${Math.ceil(diffDays / 30)} months ago`
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <CardDescription className="text-base font-medium">{job.company}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
          {job.is_active && <Badge variant="default">Active</Badge>}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/jobs/${job.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/jobs/${job.id}/edit`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Job
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleStatus?.(job.id)}>
                  <Archive className="mr-2 h-4 w-4" />
                  {job.is_active ? "Deactivate" : "Activate"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>
              {job.posted_date ? `Posted ${getTimeAgo(job.posted_date)}` : 'Date not available'}
            </span>

            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="capitalize">
                {formatJobType(job.job_type)}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {job.experience_level} level
              </Badge>
            </div>
            <div className="flex items-center space-x-1 text-sm">
              <Users className="h-4 w-4 text-primary" />
              <span className="font-medium">{job.applications_count || 0} applications</span>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button asChild variant="outline">
              <Link href={`/dashboard/jobs/${job.id}/applications`}>View Applications</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
