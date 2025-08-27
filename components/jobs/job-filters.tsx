"use client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useJobs } from "@/contexts/jobs-context"
import { Search, X } from "lucide-react"

export function JobFilters() {
  const { filters, setFilters } = useJobs()

  const handleClearFilters = () => {
    setFilters({
      search: "",
      location: "",
      job_type: "",
      experience_level: "",
      salary_min: undefined,
      salary_max: undefined,
    })
  }

  const hasActiveFilters = filters.search || filters.location || filters.job_type || filters.experience_level

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Filter Jobs</CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Job title, company, or keywords"
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            placeholder="City, state, or remote"
            value={filters.location}
            onChange={(e) => setFilters({ location: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label>Job Type</Label>
          <Select value={filters.job_type} onValueChange={(value) => setFilters({ job_type: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select job type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="full_time">Full Time</SelectItem>
              <SelectItem value="part_time">Part Time</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="internship">Internship</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Experience Level</Label>
          <Select value={filters.experience_level} onValueChange={(value) => setFilters({ experience_level: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select experience level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="entry">Entry Level</SelectItem>
              <SelectItem value="mid">Mid Level</SelectItem>
              <SelectItem value="senior">Senior Level</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            <Label htmlFor="salary_min">Min Salary</Label>
            <Input
              id="salary_min"
              type="number"
              placeholder="50000"
              value={filters.salary_min || ""}
              onChange={(e) => setFilters({ salary_min: e.target.value ? Number(e.target.value) : undefined })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="salary_max">Max Salary</Label>
            <Input
              id="salary_max"
              type="number"
              placeholder="100000"
              value={filters.salary_max || ""}
              onChange={(e) => setFilters({ salary_max: e.target.value ? Number(e.target.value) : undefined })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
