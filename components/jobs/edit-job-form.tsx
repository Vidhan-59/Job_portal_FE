"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Plus, X } from "lucide-react"

interface Job {
  id: number
  title: string
  company_name: string
  location: string
  job_type: "full_time" | "part_time" | "contract" | "internship"
  experience_level: "entry" | "mid" | "senior"
  status?: "draft" | "active" | "close"
  salary_min?: number
  salary_max?: number
  description: string
  requirements: string | string[]
  skills_required: string
  benefits: string[]
  application_deadline?: string
  is_active: boolean
}

interface EditJobFormProps {
  jobId: number
}

export function EditJobForm({ jobId }: EditJobFormProps) {
  const [formData, setFormData] = useState({
    title: "",
    company_name: "",
    location: "",
    job_type: "",
    experience_level: "",
    status: "draft",
    salary_min: "",
    salary_max: "",
    description: "",
    requirements: "",
    skills_required: "",
    benefits: [""],
    application_deadline: "",
    is_active: true,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const { token, user } = useAuth()
  const router = useRouter()
  const API_BASE = "http://localhost:8000"
  
  console.log("EditJobForm rendered - jobId:", jobId, "user:", user, "token:", token ? "exists" : "missing")

  const fetchJob = async () => {
    console.log("fetchJob called with jobId:", jobId, "token:", token ? "exists" : "missing")
    
    if (!token) {
      console.log("No token available, returning early")
      return
    }

    try {
      console.log("Making API call to:", `${API_BASE}/api/jobs/${jobId}/`)
      const response = await fetch(`${API_BASE}/api/jobs/${jobId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      console.log("API response status:", response.status)
      
      if (response.ok) {
        const job: Job = await response.json()
        console.log("Job data received:", job)
        setFormData({
          title: job.title,
          company_name: job.company_name,
          location: job.location,
          job_type: job.job_type,
          experience_level: job.experience_level,
          status: job.status || "draft",
          salary_min: job.salary_min?.toString() || "",
          salary_max: job.salary_max?.toString() || "",
          description: job.description,
          requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : (job.requirements || ""),
          skills_required: job.skills_required || "",
          benefits: job.benefits && job.benefits.length > 0 ? job.benefits : [""],
          application_deadline: job.application_deadline || "",
          is_active: job.is_active,
        })
      } else {
        const errorText = await response.text()
        console.error("API error response:", errorText)
        throw new Error(`Failed to fetch job details: ${response.status} ${errorText}`)
      }
    } catch (err) {
      console.error("Error in fetchJob:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch job details")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (field: "benefits", index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) => (i === index ? value : item)),
    }))
  }

  const addArrayItem = (field: "benefits") => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }))
  }

  const removeArrayItem = (field: "benefits", index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSaving(true)

    if (
      !formData.title ||
      !formData.company_name ||
      !formData.location ||
      !formData.job_type ||
      !formData.experience_level ||
      !formData.requirements ||
      !formData.skills_required
    ) {
      setError("Please fill in all required fields")
      setSaving(false)
      return
    }

    try {
      const jobData = {
        ...formData,
        salary_min: formData.salary_min ? Number(formData.salary_min) : null,
        salary_max: formData.salary_max ? Number(formData.salary_max) : null,
        benefits: formData.benefits.filter((benefit) => benefit.trim() !== ""),
        application_deadline: formData.application_deadline || null,
      }

      const response = await fetch(`${API_BASE}/api/jobs/${jobId}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobData),
      })

      if (response.ok) {
        router.push(`/dashboard/jobs/${jobId}`)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to update job")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update job")
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    console.log("useEffect triggered - jobId:", jobId, "token:", token ? "exists" : "missing")
    if (token && jobId) {
      fetchJob()
    } else if (!token) {
      console.log("Waiting for token to be available...")
    }
  }, [jobId, token])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Job</h1>
        <p className="text-muted-foreground">Update the job posting details</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Details</CardTitle>
          <CardDescription>Modify the information about the job position</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Job Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g. Frontend Developer"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  disabled={saving}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company_name">Company Name *</Label>
                <Input
                  id="company_name"
                  placeholder="e.g. TechCorp Inc."
                  value={formData.company_name}
                  onChange={(e) => handleInputChange("company_name", e.target.value)}
                  disabled={saving}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                placeholder="e.g. San Francisco, CA or Remote"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                disabled={saving}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Job Type *</Label>
                <Select value={formData.job_type} onValueChange={(value) => handleInputChange("job_type", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select job type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full_time">Full Time</SelectItem>
                    <SelectItem value="part_time">Part Time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Experience Level *</Label>
                <Select
                  value={formData.experience_level}
                  onValueChange={(value) => handleInputChange("experience_level", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry Level</SelectItem>
                    <SelectItem value="mid">Mid Level</SelectItem>
                    <SelectItem value="senior">Senior Level</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status *</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="close">Close</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salary_min">Min Salary</Label>
                <Input
                  id="salary_min"
                  type="number"
                  placeholder="50000"
                  value={formData.salary_min}
                  onChange={(e) => handleInputChange("salary_min", e.target.value)}
                  disabled={saving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary_max">Max Salary</Label>
                <Input
                  id="salary_max"
                  type="number"
                  placeholder="100000"
                  value={formData.salary_max}
                  onChange={(e) => handleInputChange("salary_max", e.target.value)}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="application_deadline">Application Deadline</Label>
              <Input
                id="application_deadline"
                type="date"
                value={formData.application_deadline}
                onChange={(e) => handleInputChange("application_deadline", e.target.value)}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Job Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the role, responsibilities, and what you're looking for..."
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                disabled={saving}
                rows={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requirements">Requirements *</Label>
              <Textarea
                id="requirements"
                placeholder="List the requirements for this position (e.g., 3+ years of React experience, Bachelor's degree in Computer Science, etc.)"
                value={formData.requirements}
                onChange={(e) => handleInputChange("requirements", e.target.value)}
                disabled={saving}
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills_required">Skills Required *</Label>
              <Textarea
                id="skills_required"
                placeholder="List the required skills (e.g., React, JavaScript, Python, AWS, etc.)"
                value={formData.skills_required}
                onChange={(e) => handleInputChange("skills_required", e.target.value)}
                disabled={saving}
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Benefits</Label>
              {formData.benefits.map((benefit, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="e.g. Health insurance, Remote work"
                    value={benefit}
                    onChange={(e) => handleArrayChange("benefits", index, e.target.value)}
                    disabled={saving}
                  />
                  {formData.benefits.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeArrayItem("benefits", index)}
                      disabled={saving}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addArrayItem("benefits")}
                disabled={saving}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Benefit
              </Button>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={saving}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
