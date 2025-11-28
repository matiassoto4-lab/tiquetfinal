"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User } from "./types"
import { mockUsers } from "./mock-data"

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => boolean
  logout: () => void
  isAuthenticated: boolean
  allUsers: User[]
  createUser: (user: User) => void
  updateUser: (id: string, updates: Partial<User>) => void
  deactivateUser: (id: string, deactivatedBy: string) => void
  reactivateUser: (id: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>(mockUsers)

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("consultenos_user")
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      // Check if user is still active
      const currentUser = users.find((u) => u.id === parsedUser.id)
      if (currentUser?.active) {
        setUser(parsedUser)
      } else {
        localStorage.removeItem("consultenos_user")
      }
    }

    const storedUsers = localStorage.getItem("consultenos_users")
    if (storedUsers) {
      setUsers(JSON.parse(storedUsers))
    }
  }, [])

  // Save users to localStorage whenever they change
  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem("consultenos_users", JSON.stringify(users))
    }
  }, [users])

  const login = (username: string, password: string): boolean => {
    const foundUser = users.find((u) => u.username === username && u.password === password && u.active)

    if (foundUser) {
      setUser(foundUser)
      localStorage.setItem("consultenos_user", JSON.stringify(foundUser))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("consultenos_user")
  }

  const createUser = (newUser: User) => {
    setUsers((prev) => [...prev, newUser])
    if (user?.role === "jefe_mesa") {
      setUser({ ...user })
    }
  }

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)))
    if (user?.id === id) {
      const updated = { ...user, ...updates }
      setUser(updated)
      localStorage.setItem("consultenos_user", JSON.stringify(updated))
    }
  }

  const deactivateUser = (id: string, deactivatedBy: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: false, deactivatedBy, deactivatedAt: new Date() } : u)),
    )
  }

  const reactivateUser = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: true, deactivatedBy: undefined, deactivatedAt: undefined } : u)),
    )
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        allUsers: users,
        createUser,
        updateUser,
        deactivateUser,
        reactivateUser,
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
