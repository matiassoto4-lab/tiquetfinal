"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useTickets } from "@/lib/ticket-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, ChevronUp, Phone, Mail } from "lucide-react"
import { mockAreas } from "@/lib/mock-data"

export default function AssignedTicketsPage() {
  const { user, isAuthenticated } = useAuth()
  const { tickets } = useTickets()
  const router = useRouter()
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "ejecutivo_area") {
      router.push("/dashboard")
    }
  }, [isAuthenticated, user, router])

  if (!user) return null

  const assignedTickets = tickets
    .filter((ticket) => ticket.area === user.area && ticket.status !== "cerrado")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const areaName = mockAreas.find((a) => a.id === user.area)?.name || "Sin área"

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      felicitacion: "bg-green-100 text-green-800",
      consulta: "bg-blue-100 text-blue-800",
      reclamo: "bg-red-100 text-red-800",
      problema: "bg-orange-100 text-orange-800",
    }
    return colors[type] || "bg-gray-100 text-gray-800"
  }

  const getCriticalityColor = (criticality: string) => {
    const colors: Record<string, string> = {
      baja: "bg-green-100 text-green-800",
      media: "bg-yellow-100 text-yellow-800",
      alta: "bg-orange-100 text-orange-800",
      critica: "bg-red-100 text-red-800",
    }
    return colors[criticality] || "bg-gray-100 text-gray-800"
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      felicitacion: "Felicitación",
      consulta: "Consulta",
      reclamo: "Reclamo",
      problema: "Problema",
    }
    return labels[type] || type
  }

  const getCriticalityLabel = (criticality: string) => {
    const labels: Record<string, string> = {
      baja: "Baja",
      media: "Media",
      alta: "Alta",
      critica: "Crítica",
    }
    return labels[criticality] || criticality
  }

  return (
    <DashboardLayout title={`Tiques Derivados - ${areaName}`}>
      <div className="max-w-6xl mx-auto space-y-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Área Asignada</CardTitle>
            <CardDescription className="text-blue-700">
              Estás viendo tiques derivados a: <strong>{areaName}</strong>
            </CardDescription>
          </CardHeader>
        </Card>

        {assignedTickets.length === 0 ? (
          <Card>
            <CardContent className="pt-8 pb-8 text-center">
              <p className="text-muted-foreground mb-4">No hay tiques asignados a tu área en este momento</p>
              <Button onClick={() => router.push("/dashboard")} variant="outline">
                Volver al Dashboard
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              Total de tiques pendientes: <strong>{assignedTickets.length}</strong>
            </div>

            {assignedTickets.map((ticket) => (
              <Card key={ticket.id} className="hover:shadow-md transition-shadow">
                <CardHeader
                  className="cursor-pointer pb-3"
                  onClick={() => setExpandedTicketId(expandedTicketId === ticket.id ? null : ticket.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{ticket.clientName}</h3>
                        <Badge className={getTypeColor(ticket.type)}>{getTypeLabel(ticket.type)}</Badge>
                        <Badge className={getCriticalityColor(ticket.criticality)}>
                          {getCriticalityLabel(ticket.criticality)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">ID: {ticket.id}</p>
                    </div>
                    <div>
                      {expandedTicketId === ticket.id ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CardHeader>

                {expandedTicketId === ticket.id && (
                  <CardContent className="space-y-4 border-t pt-4">
                    {/* Cliente Contact Information */}
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                      <h4 className="font-semibold text-sm text-gray-900">Información de Contacto</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Nombre</p>
                          <p className="font-medium">{ticket.clientName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">RUT</p>
                          <p className="font-medium">{ticket.clientRut}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-blue-600" />
                          <a href={`tel:${ticket.clientPhone}`} className="text-blue-600 hover:underline font-medium">
                            {ticket.clientPhone}
                          </a>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-blue-600" />
                          <a
                            href={`mailto:${ticket.clientEmail}`}
                            className="text-blue-600 hover:underline font-medium"
                          >
                            {ticket.clientEmail}
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Ticket Details */}
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold text-sm mb-1">Detalle del Servicio</h4>
                        <p className="text-sm text-gray-700">{ticket.serviceDetail}</p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-1">Detalle del Problema</h4>
                        <p className="text-sm text-gray-700">{ticket.problemDetail}</p>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm border-t pt-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Creado por</p>
                        <p className="font-medium">{ticket.createdByName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Fecha Creación</p>
                        <p className="font-medium">{new Date(ticket.createdAt).toLocaleDateString("es-CL")}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Estado</p>
                        <p className="font-medium capitalize">{ticket.status}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Tique ID</p>
                        <p className="font-medium text-xs">{ticket.id}</p>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="flex gap-2 pt-4">
                      <Button onClick={() => router.push(`/tickets/${ticket.id}`)} className="flex-1">
                        Ver Detalles y Resolver
                      </Button>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
