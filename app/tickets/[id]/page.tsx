"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useTickets } from "@/lib/ticket-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle2, Clock, AlertCircle, XCircle, Send, CheckCheck, Mail } from "lucide-react"
import { mockAreas } from "@/lib/mock-data"

export default function TicketDetailPage() {
  const { user, isAuthenticated } = useAuth()
  const { getTicketById, updateTicket } = useTickets()
  const router = useRouter()
  const params = useParams()
  const ticketId = params.id as string

  const ticket = getTicketById(ticketId)

  const [selectedArea, setSelectedArea] = useState("")
  const [resolutionStatus, setResolutionStatus] = useState<"resuelto" | "no_aplicable">("resuelto")
  const [observation, setObservation] = useState("")
  const [error, setError] = useState("")
  const [showAssignForm, setShowAssignForm] = useState(false)
  const [showResolveForm, setShowResolveForm] = useState(false)
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [emailMessage, setEmailMessage] = useState("")
  const [emailSent, setEmailSent] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    if (ticket?.area) {
      setSelectedArea(ticket.area)
    }
  }, [ticket])

  if (!user || !ticket) {
    return (
      <DashboardLayout title="Tique no encontrado">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">El tique solicitado no existe</p>
            <Button onClick={() => router.push("/dashboard")} className="mt-4">
              Volver al Dashboard
            </Button>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  const handleAssignToArea = () => {
    if (!selectedArea) {
      setError("Debe seleccionar un área")
      return
    }

    updateTicket(ticket.id, {
      area: selectedArea,
      status: "a_resolucion",
    })

    setShowAssignForm(false)
    setError("")
  }

  const handleResolveTicket = () => {
    if (!observation.trim()) {
      setError("La observación es obligatoria para cerrar el tique")
      return
    }

    updateTicket(ticket.id, {
      status: resolutionStatus,
      observation: observation,
      closedBy: user.id,
      closedByName: user.name,
      closedAt: new Date(),
    })

    setShowResolveForm(false)
    setError("")
  }

  const handleSendEmail = () => {
    if (!emailMessage.trim()) {
      setError("El mensaje no puede estar vacío")
      return
    }

    console.log(`Enviando email a ${ticket.clientEmail}:`, emailMessage)

    setEmailSent(true)
    setEmailMessage("")
    setTimeout(() => {
      setShowEmailForm(false)
      setEmailSent(false)
    }, 2000)
  }

  const canAssignToArea = user.role === "ejecutivo" && ticket.status === "pendiente"
  const canResolve =
    user.role === "ejecutivo_area" &&
    ticket.area === user.area &&
    (ticket.status === "a_resolucion" || ticket.status === "pendiente")

  const getStatusBadge = (status: string) => {
    const config = {
      pendiente: { label: "Pendiente", icon: Clock, variant: "secondary" as const },
      a_resolucion: { label: "A Resolución", icon: AlertCircle, variant: "default" as const },
      resuelto: { label: "Resuelto", icon: CheckCircle2, variant: "default" as const },
      no_aplicable: { label: "No Aplicable", icon: XCircle, variant: "destructive" as const },
    }
    const { label, icon: Icon, variant } = config[status as keyof typeof config] || config.pendiente
    return (
      <Badge variant={variant} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {label}
      </Badge>
    )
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

  const getCriticalityBadge = (criticality: string) => {
    const config = {
      baja: { label: "Baja", className: "bg-green-100 text-green-800" },
      media: { label: "Media", className: "bg-yellow-100 text-yellow-800" },
      alta: { label: "Alta", className: "bg-orange-100 text-orange-800" },
      critica: { label: "Crítica", className: "bg-red-100 text-red-800" },
    }
    const { label, className } = config[criticality as keyof typeof config] || config.baja
    return <Badge className={className}>{label}</Badge>
  }

  return (
    <DashboardLayout title="Detalle del Tique">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="border-t-4 border-t-primary">
          <CardHeader className="bg-blue-50">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">Tique {ticket.id}</CardTitle>
                <CardDescription className="mt-1">
                  Creado el {ticket.createdAt.toLocaleDateString("es-CL")} a las{" "}
                  {ticket.createdAt.toLocaleTimeString("es-CL")}
                </CardDescription>
              </div>
              {getStatusBadge(ticket.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3">Datos del Cliente</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Nombre</p>
                      <p className="font-medium">{ticket.clientName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">RUT</p>
                      <p className="font-medium">{ticket.clientRut}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Teléfono</p>
                      <a href={`tel:${ticket.clientPhone}`} className="font-medium text-primary hover:underline">
                        {ticket.clientPhone}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Correo Electrónico</p>
                      <a href={`mailto:${ticket.clientEmail}`} className="font-medium text-primary hover:underline">
                        {ticket.clientEmail}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3">Información del Tique</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Tipo</p>
                      <p className="font-medium">{getTypeLabel(ticket.type)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Criticidad</p>
                      <div className="mt-1">{getCriticalityBadge(ticket.criticality)}</div>
                    </div>
                    {ticket.area && (
                      <div>
                        <p className="text-xs text-muted-foreground">Área Asignada</p>
                        <p className="font-medium">
                          {mockAreas.find((a) => a.id === ticket.area)?.name || ticket.area}
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-muted-foreground">Creado por</p>
                      <p className="font-medium">{ticket.createdByName}</p>
                    </div>
                    {ticket.closedBy && (
                      <div>
                        <p className="text-xs text-muted-foreground">Cerrado por</p>
                        <p className="font-medium">{ticket.closedByName}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {ticket.closedAt?.toLocaleDateString("es-CL")} a las{" "}
                          {ticket.closedAt?.toLocaleTimeString("es-CL")}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Detalle del Servicio</p>
                <p className="text-sm bg-muted p-3 rounded-lg">{ticket.serviceDetail}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-2">Detalle del Problema</p>
                <p className="text-sm bg-muted p-3 rounded-lg">{ticket.problemDetail}</p>
              </div>
              {ticket.observation && (
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">Observación de Cierre</p>
                  <p className="text-sm bg-blue-50 p-3 rounded-lg border border-blue-200">{ticket.observation}</p>
                </div>
              )}
            </div>

            {canAssignToArea && !showAssignForm && !showEmailForm && (
              <div className="border-t pt-4">
                <Button onClick={() => setShowAssignForm(true)} className="w-full" size="lg">
                  <Send className="h-4 w-4 mr-2" />
                  Asignar a Área
                </Button>
              </div>
            )}

            {showAssignForm && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="text-lg">Asignar Tique a Área</CardTitle>
                  <CardDescription>Seleccione el área que se encargará de resolver este tique</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="area-select">Área de Destino</Label>
                    <Select value={selectedArea} onValueChange={setSelectedArea}>
                      <SelectTrigger id="area-select">
                        <SelectValue placeholder="Seleccione un área" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockAreas.map((area) => (
                          <SelectItem key={area.id} value={area.id}>
                            {area.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-3">
                    <Button onClick={handleAssignToArea} className="flex-1">
                      Confirmar Asignación
                    </Button>
                    <Button
                      onClick={() => {
                        setShowAssignForm(false)
                        setError("")
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {canResolve && !showResolveForm && !showEmailForm && (
              <div className="border-t pt-4">
                <Button onClick={() => setShowResolveForm(true)} className="w-full" size="lg">
                  <CheckCheck className="h-4 w-4 mr-2" />
                  Cerrar Tique
                </Button>
              </div>
            )}

            {showResolveForm && (
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="text-lg">Cerrar Tique</CardTitle>
                  <CardDescription>Indique el estado final y agregue una observación obligatoria</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="resolution-status">Estado Final</Label>
                    <Select
                      value={resolutionStatus}
                      onValueChange={(value) => setResolutionStatus(value as "resuelto" | "no_aplicable")}
                    >
                      <SelectTrigger id="resolution-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="resuelto">Resuelto</SelectItem>
                        <SelectItem value="no_aplicable">No Aplicable</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="observation">
                      Observación <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="observation"
                      value={observation}
                      onChange={(e) => setObservation(e.target.value)}
                      placeholder="Describa la resolución o motivo del cierre..."
                      rows={4}
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-3">
                    <Button onClick={handleResolveTicket} className="flex-1">
                      Confirmar Cierre
                    </Button>
                    <Button
                      onClick={() => {
                        setShowResolveForm(false)
                        setError("")
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {showEmailForm && (
              <Card className="border-purple-200 bg-purple-50">
                <CardHeader>
                  <CardTitle className="text-lg">Enviar Mensaje al Cliente</CardTitle>
                  <CardDescription>Enviará un correo electrónico a {ticket.clientEmail}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email-message">
                      Mensaje <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="email-message"
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      placeholder="Escriba su mensaje aquí..."
                      rows={5}
                      disabled={emailSent}
                    />
                    <p className="text-xs text-muted-foreground">{emailMessage.length} caracteres</p>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {emailSent && (
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-800">¡Mensaje enviado exitosamente!</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-3">
                    <Button onClick={handleSendEmail} className="flex-1" disabled={emailSent}>
                      {emailSent ? "Enviado" : "Enviar Mensaje"}
                    </Button>
                    <Button
                      onClick={() => {
                        setShowEmailForm(false)
                        setError("")
                        setEmailMessage("")
                      }}
                      variant="outline"
                      className="flex-1"
                      disabled={emailSent}
                    >
                      Cancelar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {!showResolveForm && !showAssignForm && (
              <div className="border-t pt-4">
                {!showEmailForm ? (
                  <Button onClick={() => setShowEmailForm(true)} className="w-full" variant="outline" size="lg">
                    <Mail className="h-4 w-4 mr-2" />
                    Enviar Mensaje al Cliente
                  </Button>
                ) : null}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button onClick={() => router.push("/tickets")} variant="outline" className="flex-1">
                Ver Todos los Tiques
              </Button>
              <Button onClick={() => router.push("/dashboard")} className="flex-1">
                Volver al Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
