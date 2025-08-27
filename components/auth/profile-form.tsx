"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, User, Mail, Phone, Save, Edit, FileUp, Link as LinkIcon, Github, Linkedin } from "lucide-react"

interface ProfileData {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: "student" | "recruiting_hr"
  phone: string
}

export function ProfileForm() {
  const [profileData, setProfileData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  })

  const [studentLoading, setStudentLoading] = useState(false)
  const [studentError, setStudentError] = useState("")
  const [studentSuccess, setStudentSuccess] = useState("")
  const [studentForm, setStudentForm] = useState({
    skills: "",
    experience_years: 0,
    portfolio_url: "",
    github_url: "",
    linkedin_url: "",
  })
  const [resumeFile, setResumeFile] = useState<File | null>(null)

  const { token, user, updateProfile, updateStudentProfile } = useAuth()
  const API_BASE = "http://localhost:8000"

  const fetchProfile = async () => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setProfileData(data)
        setFormData({
          first_name: data.first_name || "",
          last_name: data.last_name || "",
          email: data.email || "",
          phone: data.phone || "",
        })
      } else {
        throw new Error("Failed to fetch profile")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch profile")
    } finally {
      setLoading(false)
    }
  }

  const fetchStudentProfile = async () => {
    if (!token || user?.role !== "student") return
    setStudentLoading(true)
    setStudentError("")

    try {
      const response = await fetch(`${API_BASE}/api/auth/student-profile/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (response.ok) {
        const data = await response.json()
        setStudentForm({
          skills: data.skills || "",
          experience_years: data.experience_years || 0,
          portfolio_url: data.portfolio_url || "",
          github_url: data.github_url || "",
          linkedin_url: data.linkedin_url || "",
        })
      }
    } catch (err) {
      setStudentError(err instanceof Error ? err.message : "Failed to fetch student profile")
    } finally {
      setStudentLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleStudentChange = (field: string, value: string | number) => {
    setStudentForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!token) return

    setSaving(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const updatedData = await response.json()
        setProfileData(updatedData)
        setSuccess("Profile updated successfully!")
        setIsEditing(false)
        await updateProfile(formData)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Failed to update profile")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const handleStudentSave = async () => {
    if (!token || user?.role !== "student") return
    setStudentError("")
    setStudentSuccess("")
    setStudentLoading(true)
    try {
      await updateStudentProfile({
        skills: studentForm.skills,
        experience_years: studentForm.experience_years,
        portfolio_url: studentForm.portfolio_url,
        github_url: studentForm.github_url,
        linkedin_url: studentForm.linkedin_url,
        resume_file: resumeFile,
      } as any)
      setStudentSuccess("Student profile updated successfully!")
      setResumeFile(null)
      await fetchStudentProfile()
    } catch (err) {
      setStudentError(err instanceof Error ? err.message : "Failed to update student profile")
    } finally {
      setStudentLoading(false)
    }
  }

  const handleCancel = () => {
    if (profileData) {
      setFormData({
        first_name: profileData.first_name || "",
        last_name: profileData.last_name || "",
        email: profileData.email || "",
        phone: profileData.phone || "",
      })
    }
    setIsEditing(false)
    setError("")
  }

  useEffect(() => {
    fetchProfile()
  }, [token])

  useEffect(() => {
    fetchStudentProfile()
  }, [token, user?.role])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!profileData) {
    return (
      <div className="text-center py-8">
        <Alert variant="destructive">
          <AlertDescription>Failed to load profile data</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your account information</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your profile details</CardDescription>
            </div>
            {!isEditing && (
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Profile
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-6">
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  value={profileData.username}
                  disabled
                  className="bg-muted"
                />
              </div>
              <p className="text-xs text-muted-foreground">Username cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <Input
                  value={profileData.role === "recruiting_hr" ? "Recruiting HR" : "Student"}
                  disabled
                  className="bg-muted"
                />
              </div>
              <p className="text-xs text-muted-foreground">Role cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => handleInputChange("first_name", e.target.value)}
                disabled={!isEditing}
                placeholder="Enter your first name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => handleInputChange("last_name", e.target.value)}
                disabled={!isEditing}
                placeholder="Enter your last name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  disabled={!isEditing}
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-4 pt-4">
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleCancel} disabled={saving}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {user?.role === "student" && (
        <Card>
          <CardHeader>
            <CardTitle>Student Profile</CardTitle>
            <CardDescription>Upload your resume and share your links</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {studentError && (
              <Alert variant="destructive">
                <AlertDescription>{studentError}</AlertDescription>
              </Alert>
            )}
            {studentSuccess && (
              <Alert>
                <AlertDescription>{studentSuccess}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="resume">Resume (PDF/DOC)</Label>
              <Input id="resume" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
              {resumeFile && <p className="text-xs text-muted-foreground">Selected: {resumeFile.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills">Skills</Label>
              <Input id="skills" placeholder="e.g., React, Node.js, SQL" value={studentForm.skills} onChange={(e) => handleStudentChange("skills", e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience_years">Experience Years</Label>
              <Input id="experience_years" type="number" min={0} value={studentForm.experience_years} onChange={(e) => handleStudentChange("experience_years", Number(e.target.value))} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio_url">Portfolio URL</Label>
              <Input id="portfolio_url" placeholder="https://your-portfolio.com" value={studentForm.portfolio_url} onChange={(e) => handleStudentChange("portfolio_url", e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="github_url">GitHub URL</Label>
              <Input id="github_url" placeholder="https://github.com/username" value={studentForm.github_url} onChange={(e) => handleStudentChange("github_url", e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn URL</Label>
              <Input id="linkedin_url" placeholder="https://linkedin.com/in/username" value={studentForm.linkedin_url} onChange={(e) => handleStudentChange("linkedin_url", e.target.value)} />
            </div>

            <Button onClick={handleStudentSave} disabled={studentLoading}>
              {studentLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FileUp className="mr-2 h-4 w-4" />
                  Save Student Profile
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
