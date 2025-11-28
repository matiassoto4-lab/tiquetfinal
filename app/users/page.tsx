"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useTickets } from "@/lib/ticket-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp } from "lucide-react"

interface TicketDetail {
  id: string
  type: string
  clientName: string
}

interface UserTicketCount {
  userId: string
  userName: string
  ticketCount: number
  tickets: TicketDetail[]
}

export default function UsersPage() {
  const { user, isAuthenticated } = useAuth()
  const { tickets } = useTickets()
  const router = useRouter()
  const [userStats, setUserStats] = useState<UserTicketCount[]>([])
  const [expandedUser, setExpandedUser] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "jefe_mesa") {
      router.push("/")
      return
    }

    const userMap = new Map<string, { name: string; tickets: TicketDetail[] }>()

    tickets.forEach((ticket) => {
      const userId = ticket.createdBy
      const userName = ticket.createdByName

      if (!userMap.has(userId)) {
        userMap.set(userId, { name: userName, tickets: [] })
      }

      const userData = userMap.get(userId)!
      userData.tickets.push({
        id: ticket.id,
        type: ticket.type,
        clientName: ticket.clientName,
      })
    })

    const stats = Array.from(userMap.entries())
      .map(([userId, data]) => ({
        userId,
        userName: data.name,
        ticketCount: data.tickets.length,
        tickets: data.tickets,
      }))
      .sort((a, b) => a.userName.localeCompare(b.userName))

    setUserStats(stats)
  }, [tickets, isAuthenticated, user, router])

  if (!user || user.role !== "jefe_mesa") return null

  return (
    <DashboardLayout title="Gestionar Usuarios">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Usuarios del Sistema</CardTitle>
            <CardDescription>Total de usuarios que han creado tiques: {userStats.length}</CardDescription>
          </CardHeader>
          <CardContent>
            {userStats.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No hay usuarios con tiques registrados</p>
            ) : (
              <div className="space-y-2">
                {userStats.map((userStat) => (
                  <div key={userStat.userId}>
                    <button
                      onClick={() => setExpandedUser(expandedUser === userStat.userId ? null : userStat.userId)}
                      className="w-full flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-gray-900">{userStat.userName}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {userStat.ticketCount} tique{userStat.ticketCount !== 1 ? "s" : ""}
                        </span>
                        {expandedUser === userStat.userId ? (
                          <ChevronUp className="h-5 w-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-500" />
                        )}
                      </div>
                    </button>

                    {expandedUser === userStat.userId && (
                      <div className="bg-gray-50 border border-t-0 rounded-b-lg p-4 space-y-2">
                        <p className="text-sm font-medium text-gray-700 mb-3">Detalle de tiques creados:</p>
                        <div className="space-y-2">
                          {userStat.tickets.map((ticket) => (
                            <div
                              key={ticket.id}
                              className="bg-white p-3 rounded-lg border border-gray-200 flex justify-between items-start"
                            >
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{ticket.clientName}</p>
                                <p className="text-xs text-gray-500 capitalize mt-1">{ticket.type}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Button variant="outline" onClick={() => router.push("/dashboard")} className="w-full">
          Volver al Panel
        </Button>
      </div>
    </DashboardLayout>
  )
}
