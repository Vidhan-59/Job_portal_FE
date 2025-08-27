"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, DollarSign, Bookmark } from "lucide-react"
import Link from "next/link"

interface Job {
  id: number
  title: string
  company: string
  location: string
  job_type: "full_time" | "part_time" | "contract" | "internship"
  experience_level: "entry" | "mid" | "senior"
  salary_min?: number
  salary_max?: number
  description: string
  posted_date: string
}

interface JobCardProps {
  job: Job
}

export function JobCard({ job }: JobCardProps) {
  const formatJobType = (type: string) => {
    return type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return null
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `$${min.toLocaleString()}+`
    return `Up to $${max?.toLocaleString()}`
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
          <div className="flex-1">
            <CardTitle className="text-lg hover:text-primary">
              <Link href={`/dashboard/jobs/${job.id}`}>{job.title}</Link>
            </CardTitle>
            <CardDescription className="text-base font-medium">{job.company}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{formatJobType(job.job_type)}</Badge>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Bookmark className="h-4 w-4" />
            </Button>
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
              <span>{getTimeAgo(job.created_at)}</span>
            </div>
          </div>

          {formatSalary(job.salary_min, job.salary_max) && (
            <div className="flex items-center space-x-1 text-sm">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="font-medium text-green-600">{formatSalary(job.salary_min, job.salary_max)}</span>
            </div>
          )}

          <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>

          <div className="flex justify-between items-center pt-2">
            <Badge variant="outline" className="capitalize">
              {job.experience_level} level
            </Badge>
            <Button asChild>
              <Link href={`/dashboard/jobs/${job.id}`}>View Details</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
