"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"

interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: "student" | "recruiting_hr"
  phone: string
  is_active: boolean
}

interface StudentProfile {
  id: number
  user: number
  bio: string
  skills: string[]
  experience_level: string
  resume_url?: string
  portfolio_url?: string
  location: string
  phone_number: string
}

interface AuthContextType {
  user: User | null
  studentProfile: StudentProfile | null
  token: string | null
  login: (username: string, password: string) => Promise<void>
  register: (userData: RegisterData) => Promise<void>
  logout: () => void
  loading: boolean
  refreshToken: () => Promise<void>
  updateProfile: (profileData: Partial<User>) => Promise<void>
  updateStudentProfile: (profileData: Partial<StudentProfile> & { resume_file?: File | null }) => Promise<void>
}

interface RegisterData {
  username: string
  password: string
  first_name: string
  last_name: string
  password_confirm: string
  role: "student" | "recruiting_hr"
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const API_BASE = "http://localhost:8000"

  useEffect(() => {
    const storedToken = localStorage.getItem("token")
    if (storedToken) {
      setToken(storedToken)
      fetchUserProfile(storedToken)
    } else {
      setLoading(false)
    }
  }, [])

  const fetchUserProfile = async (authToken: string) => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const userData = await response.json()
        setUser(userData)

        // Fetch student profile if user is a student
        if (userData.role === "student") {
          await fetchStudentProfile(authToken)
        }
      } else {
        localStorage.removeItem("token")
        setToken(null)
      }
    } catch (error) {
      console.error("Error fetching user profile:", error)
      localStorage.removeItem("token")
      setToken(null)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudentProfile = async (authToken: string) => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/student-profile/`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const profileData = await response.json()
        setStudentProfile(profileData)
      }
    } catch (error) {
      console.error("Error fetching student profile:", error)
    }
  }

  const login = async (username: string, password: string) => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/api/auth/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      })

      if (response.ok) {
        const data = await response.json()
        const authToken = data.access
        setToken(authToken)
        localStorage.setItem("token", authToken)
        localStorage.setItem("refresh_token", data.refresh)

        await fetchUserProfile(authToken)
        router.push("/dashboard")
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData: RegisterData) => {
    setLoading(true)
    try {
      console.log(userData)
      const response = await fetch(`${API_BASE}/api/auth/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })

      if (response.ok) {
        const data = await response.json()
        const authToken = data.access
        setToken(authToken)
        localStorage.setItem("token", authToken)
        localStorage.setItem("refresh_token", data.refresh)

        await fetchUserProfile(authToken)
        router.push("/dashboard")
      } else {
        const errorData = await response.json()
        throw new Error(errorData.detail || "Registration failed")
      }
    } catch (error) {
      console.error("Registration error:", error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    setStudentProfile(null)
    setToken(null)
    localStorage.removeItem("token")
    localStorage.removeItem("refresh_token")
    router.push("/login")
  }

  const refreshToken = async () => {
    const refreshToken = localStorage.getItem("refresh_token")
    if (!refreshToken) {
      logout()
      return
    }

    try {
      const response = await fetch(`${API_BASE}/api/auth/token/refresh/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh: refreshToken }),
      })

      if (response.ok) {
        const data = await response.json()
        setToken(data.access)
        localStorage.setItem("token", data.access)
      } else {
        logout()
      }
    } catch (error) {
      console.error("Token refresh error:", error)
      logout()
    }
  }

  const updateProfile = async (profileData: Partial<User>) => {
    if (!token) return

    try {
      const response = await fetch(`${API_BASE}/api/auth/profile/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profileData),
      })

      if (response.ok) {
        const updatedUser = await response.json()
        setUser(updatedUser)
      } else {
        throw new Error("Failed to update profile")
      }
    } catch (error) {
      console.error("Profile update error:", error)
      throw error
    }
  }

  const updateStudentProfile = async (profileData: Partial<StudentProfile> & { resume_file?: File | null }) => {
    if (!token) return

    try {
      const form = new FormData()
      if (profileData.bio !== undefined) form.append("bio", profileData.bio)
      if (profileData.location !== undefined) form.append("location", profileData.location)
      if (profileData.phone_number !== undefined) form.append("phone_number", profileData.phone_number)
      if (profileData.experience_level !== undefined) form.append("experience_level", profileData.experience_level)
      if (profileData.experience_years !== undefined) form.append("experience_years", String(profileData.experience_years))
      if (profileData.skills !== undefined) {
        // backend expects text; join arrays if provided
        const skillsValue = Array.isArray(profileData.skills) ? profileData.skills.join(", ") : (profileData.skills as any)
        if (skillsValue !== undefined && skillsValue !== null) form.append("skills", String(skillsValue))
      }
      if ((profileData as any).portfolio_url !== undefined) form.append("portfolio_url", String((profileData as any).portfolio_url))
      if ((profileData as any).github_url !== undefined) form.append("github_url", String((profileData as any).github_url))
      if ((profileData as any).linkedin_url !== undefined) form.append("linkedin_url", String((profileData as any).linkedin_url))
      if (profileData.resume_file) form.append("resume", profileData.resume_file)

      const response = await fetch(`${API_BASE}/api/auth/student-profile/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          // Do not set Content-Type so browser sets multipart boundary
        } as any,
        body: form,
      })

      if (response.ok) {
        const updatedProfile = await response.json()
        setStudentProfile(updatedProfile)
      } else {
        throw new Error("Failed to update student profile")
      }
    } catch (error) {
      console.error("Student profile update error:", error)
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        token,
        login,
        register,
        logout,
        loading,
        refreshToken,
        updateProfile,
        updateStudentProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
