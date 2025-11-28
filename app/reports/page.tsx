"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useTickets } from "@/lib/ticket-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Download, TrendingUp } from "lucide-react"
import type { Ticket, TicketType, TicketCriticality } from "@/lib/types"

interface ExecutiveStats {
  executiveId: string
  executiveName: string
  totalTickets: number
  pendingTickets: number
  resolvedTickets: number
  notApplicableTickets: number
  resolutionPercentage: number
  ticketsByType: Record<TicketType, number>
  ticketsByCriticality: Record<TicketCriticality, number>
}

export default function ReportsPage() {
  const { user, isAuthenticated, allUsers } = useAuth()
  const { tickets } = useTickets()
  const router = useRouter()

  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [executiveStats, setExecutiveStats] = useState<ExecutiveStats[]>([])
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([])

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "jefe_mesa") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    // Generate initial date range (last 30 days)
    const end = new Date()
    const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000)
    setEndDate(end.toISOString().split("T")[0])
    setStartDate(start.toISOString().split("T")[0])
  }, [])

  useEffect(() => {
    // Filter tickets by date range
    let filtered = [...tickets]

    if (startDate && endDate) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999)

      filtered = filtered.filter((t) => t.createdAt >= start && t.createdAt <= end)
    }

    setFilteredTickets(filtered)

    // Calculate statistics by executive
    const stats = new Map<string, ExecutiveStats>()

    filtered.forEach((ticket) => {
      const executiveId = ticket.createdBy
      const executiveName = ticket.createdByName

      if (!stats.has(executiveId)) {
        stats.set(executiveId, {
          executiveId,
          executiveName,
          totalTickets: 0,
          pendingTickets: 0,
          resolvedTickets: 0,
          notApplicableTickets: 0,
          resolutionPercentage: 0,
          ticketsByType: {
            felicitacion: 0,
            consulta: 0,
            reclamo: 0,
            problema: 0,
          },
          ticketsByCriticality: {
            baja: 0,
            media: 0,
            alta: 0,
            critica: 0,
          },
        })
      }

      const stat = stats.get(executiveId)!
      stat.totalTickets++

      if (ticket.status === "pendiente") stat.pendingTickets++
      if (ticket.status === "resuelto") stat.resolvedTickets++
      if (ticket.status === "no_aplicable") stat.notApplicableTickets++

      stat.ticketsByType[ticket.type]++
      stat.ticketsByCriticality[ticket.criticality]++
    })

    // Calculate resolution percentage
    stats.forEach((stat) => {
      const resolved = stat.resolvedTickets + stat.notApplicableTickets
      stat.resolutionPercentage = stat.totalTickets > 0 ? Math.round((resolved / stat.totalTickets) * 100) : 0
    })

    setExecutiveStats(Array.from(stats.values()).sort((a, b) => b.totalTickets - a.totalTickets))
  }, [tickets, startDate, endDate])

  if (!user || user.role !== "jefe_mesa") return null

  const generatePDF = () => {
    const now = new Date().toLocaleDateString("es-CL")
    const content = `
REPORTE DE TIQUES - CONSULTENOS
Generado: ${now}
Período: ${startDate} al ${endDate}

RESUMEN GENERAL
================
Total de Tiques: ${filteredTickets.length}
Tiques Resueltos: ${filteredTickets.filter((t) => t.status === "resuelto").length}
Tiques Pendientes: ${filteredTickets.filter((t) => t.status === "pendiente").length}
Tiques No Aplicables: ${filteredTickets.filter((t) => t.status === "no_aplicable").length}
Tasa de Resolución: ${filteredTickets.length > 0 ? Math.round((filteredTickets.filter((t) => t.status === "resuelto" || t.status === "no_aplicable").length / filteredTickets.length) * 100) : 0}%

REPORTE POR EJECUTIVO
====================
${executiveStats
  .map(
    (stat) => `
Ejecutivo: ${stat.executiveName}
- Total Tiques: ${stat.totalTickets}
- Pendientes: ${stat.pendingTickets}
- Resueltos: ${stat.resolvedTickets}
- No Aplicables: ${stat.notApplicableTickets}
- Tasa Resolución: ${stat.resolutionPercentage}%

Por Tipo:
  Felicitaciones: ${stat.ticketsByType.felicitacion}
  Consultas: ${stat.ticketsByType.consulta}
  Reclamos: ${stat.ticketsByType.reclamo}
  Problemas: ${stat.ticketsByType.problema}

Por Criticidad:
  Baja: ${stat.ticketsByCriticality.baja}
  Media: ${stat.ticketsByCriticality.media}
  Alta: ${stat.ticketsByCriticality.alta}
  Crítica: ${stat.ticketsByCriticality.critica}
`,
  )
  .join("\n")}
    `

    const element = document.createElement("a")
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(content))
    element.setAttribute("download", `reporte_tiques_${new Date().toISOString().split("T")[0]}.txt`)
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const totalTickets = filteredTickets.length
  const resolvedTickets = filteredTickets.filter((t) => t.status === "resuelto").length
  const pendingTickets = filteredTickets.filter((t) => t.status === "pendiente").length
  const notApplicableTickets = filteredTickets.filter((t) => t.status === "no_aplicable").length
  const resolutionPercentage =
    totalTickets > 0 ? Math.round(((resolvedTickets + notApplicableTickets) / totalTickets) * 100) : 0

  return (
    <DashboardLayout title="Reportes y Estadísticas">
      <div className="space-y-6">
        {/* Date Range Filter */}
        <Card>
          <CardHeader>
            <CardTitle>Rango de Fechas</CardTitle>
            <CardDescription>Filtre los reportes por período</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Fecha Inicio</Label>
                <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">Fecha Fin</Label>
                <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* General Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Tiques</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTickets}</div>
              <p className="text-xs text-muted-foreground mt-1">En el período seleccionado</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Resueltos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{resolvedTickets}</div>
              <p className="text-xs text-muted-foreground mt-1">Finalizados exitosamente</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pendientes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{pendingTickets}</div>
              <p className="text-xs text-muted-foreground mt-1">Esperando asignación</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Tasa Resolución</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{resolutionPercentage}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {resolvedTickets + notApplicableTickets} de {totalTickets}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Executive Statistics */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Estadísticas por Ejecutivo
                </CardTitle>
                <CardDescription>Desempeño de cada ejecutivo en el período</CardDescription>
              </div>
              <Button onClick={generatePDF} className="gap-2">
                <Download className="h-4 w-4" />
                Descargar Reporte
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {executiveStats.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No hay datos disponibles para el período seleccionado
              </p>
            ) : (
              <div className="space-y-4">
                {executiveStats.map((stat) => (
                  <div key={stat.executiveId} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{stat.executiveName}</h3>
                      <Badge variant="outline">{stat.totalTickets} tiques</Badge>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Pendientes</p>
                        <p className="font-medium text-orange-600">{stat.pendingTickets}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Resueltos</p>
                        <p className="font-medium text-green-600">{stat.resolvedTickets}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">No Aplicables</p>
                        <p className="font-medium text-red-600">{stat.notApplicableTickets}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Tasa Resolución</p>
                        <p className="font-medium text-blue-600">{stat.resolutionPercentage}%</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Felicitaciones</p>
                          <p className="font-medium">{stat.ticketsByType.felicitacion}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Consultas</p>
                          <p className="font-medium">{stat.ticketsByType.consulta}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Reclamos</p>
                          <p className="font-medium">{stat.ticketsByType.reclamo}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Problemas</p>
                          <p className="font-medium">{stat.ticketsByType.problema}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Baja</p>
                          <p className="font-medium">{stat.ticketsByCriticality.baja}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Media</p>
                          <p className="font-medium">{stat.ticketsByCriticality.media}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Alta</p>
                          <p className="font-medium">{stat.ticketsByCriticality.alta}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Crítica</p>
                          <p className="font-medium">{stat.ticketsByCriticality.critica}</p>
                        </div>
                      </div>
                    </div>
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
