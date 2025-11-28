"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { useTickets } from "@/lib/ticket-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import type { TicketType, TicketCriticality } from "@/lib/types"
import { mockAreas } from "@/lib/mock-data"

export default function CreateTicketPage() {
  const { user, isAuthenticated } = useAuth()
  const { addTicket } = useTickets()
  const router = useRouter()

  const [formData, setFormData] = useState({
    clientName: "",
    clientRut: "",
    clientPhone: "",
    clientEmail: "",
    type: "" as TicketType | "",
    criticality: "" as TicketCriticality | "",
    serviceDetail: "",
    problemDetail: "",
    area: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "ejecutivo") {
      router.push("/dashboard")
    }
  }, [isAuthenticated, user, router])

  if (!user) {
    return (
      <DashboardLayout title="Crear Nuevo Tique">
        <Card className="max-w-4xl mx-auto">
          <CardContent className="pt-6">
            <p>Cargando...</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.clientName.trim()) newErrors.clientName = "El nombre del cliente es obligatorio"
    if (!formData.clientRut.trim()) newErrors.clientRut = "El RUT del cliente es obligatorio"
    if (!formData.clientPhone.trim()) newErrors.clientPhone = "El teléfono es obligatorio"
    if (!formData.clientEmail.trim()) newErrors.clientEmail = "El correo electrónico es obligatorio"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.clientEmail))
      newErrors.clientEmail = "Correo electrónico inválido"
    if (!formData.type) newErrors.type = "El tipo de tique es obligatorio"
    if (!formData.criticality) newErrors.criticality = "La criticidad es obligatoria"
    if (!formData.serviceDetail.trim()) newErrors.serviceDetail = "El detalle del servicio es obligatorio"
    if (!formData.problemDetail.trim()) newErrors.problemDetail = "El detalle del problema es obligatorio"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setShowPreview(true)
  }

  const handleConfirmTicket = () => {
    const newTicket = {
      id: `TKT-${Date.now()}`,
      clientName: formData.clientName,
      clientRut: formData.clientRut,
      clientPhone: formData.clientPhone,
      clientEmail: formData.clientEmail,
      type: formData.type as TicketType,
      criticality: formData.criticality as TicketCriticality,
      serviceDetail: formData.serviceDetail,
      problemDetail: formData.problemDetail,
      area: formData.area || undefined,
      status: "pendiente" as const,
      createdBy: user.id,
      createdByName: user.name,
      createdAt: new Date(),
    }

    addTicket(newTicket)
    router.push(`/tickets/${newTicket.id}`)
  }

  const handleCancelPreview = () => {
    setShowPreview(false)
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

  if (showPreview) {
    return (
      <DashboardLayout title="Previsualización del Tique">
        <Card className="max-w-3xl mx-auto">
          <CardHeader className="bg-blue-50">
            <div className="flex items-center gap-2 text-blue-700 mb-2">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">Tique listo para crear</span>
            </div>
            <CardTitle>Resumen del Tique</CardTitle>
            <CardDescription>Revise la información antes de confirmar la creación</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2">Datos del Cliente</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Nombre</p>
                      <p className="font-medium">{formData.clientName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">RUT</p>
                      <p className="font-medium">{formData.clientRut}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Teléfono</p>
                      <p className="font-medium">{formData.clientPhone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Correo Electrónico</p>
                      <p className="font-medium">{formData.clientEmail}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2">Información del Tique</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Tipo</p>
                      <p className="font-medium">{getTypeLabel(formData.type)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Criticidad</p>
                      <p className="font-medium">{getCriticalityLabel(formData.criticality)}</p>
                    </div>
                    {formData.area && (
                      <div>
                        <p className="text-xs text-muted-foreground">Área de Destino</p>
                        <p className="font-medium">{mockAreas.find((a) => a.id === formData.area)?.name}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-muted-foreground">Creado por</p>
                      <p className="font-medium">{user.name}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Detalle del Servicio</p>
                <p className="text-sm">{formData.serviceDetail}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Detalle del Problema</p>
                <p className="text-sm">{formData.problemDetail}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleConfirmTicket} className="flex-1" size="lg">
                Confirmar y Crear Tique
              </Button>
              <Button onClick={handleCancelPreview} variant="outline" className="flex-1 bg-transparent" size="lg">
                Volver a Editar
              </Button>
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Crear Nuevo Tique">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Registro de Solicitud de Cliente</CardTitle>
          <CardDescription>Complete todos los campos obligatorios para crear un nuevo tique</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Client Data Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Datos del Cliente</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName">
                    Nombre del Cliente <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    placeholder="Ej: Juan Pérez"
                  />
                  {errors.clientName && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.clientName}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientRut">
                    RUT del Cliente <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="clientRut"
                    value={formData.clientRut}
                    onChange={(e) => setFormData({ ...formData, clientRut: e.target.value })}
                    placeholder="Ej: 12.345.678-9"
                  />
                  {errors.clientRut && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.clientRut}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientPhone">
                    Teléfono <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="clientPhone"
                    type="text"
                    inputMode="numeric"
                    value={formData.clientPhone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 9)
                      setFormData({ ...formData, clientPhone: value })
                    }}
                    placeholder="Ej: 912345678"
                    maxLength={9}
                  />
                  {errors.clientPhone && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.clientPhone}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientEmail">
                    Correo Electrónico <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                    placeholder="Ej: cliente@ejemplo.com"
                  />
                  {errors.clientEmail && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.clientEmail}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Ticket Data Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Información del Tique</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">
                    Tipo de Tique <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value as TicketType })}
                  >
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Seleccione un tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="felicitacion">Felicitación</SelectItem>
                      <SelectItem value="consulta">Consulta</SelectItem>
                      <SelectItem value="reclamo">Reclamo</SelectItem>
                      <SelectItem value="problema">Problema</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.type && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.type}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="criticality">
                    Criticidad <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.criticality}
                    onValueChange={(value) => setFormData({ ...formData, criticality: value as TicketCriticality })}
                  >
                    <SelectTrigger id="criticality">
                      <SelectValue placeholder="Seleccione criticidad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baja">Baja</SelectItem>
                      <SelectItem value="media">Media</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="critica">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.criticality && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.criticality}
                    </p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="area">Área de Destino (Opcional)</Label>
                  <Select value={formData.area} onValueChange={(value) => setFormData({ ...formData, area: value })}>
                    <SelectTrigger id="area">
                      <SelectValue placeholder="Seleccione un área si corresponde" />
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
              </div>
            </div>

            {/* Details Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2">Detalles</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="serviceDetail">
                    Detalle del Servicio <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="serviceDetail"
                    value={formData.serviceDetail}
                    onChange={(e) => setFormData({ ...formData, serviceDetail: e.target.value })}
                    placeholder="Describa el servicio relacionado con este tique"
                    rows={3}
                  />
                  {errors.serviceDetail && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.serviceDetail}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="problemDetail">
                    Detalle del Problema <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="problemDetail"
                    value={formData.problemDetail}
                    onChange={(e) => setFormData({ ...formData, problemDetail: e.target.value })}
                    placeholder="Describa el problema o solicitud del cliente"
                    rows={4}
                  />
                  {errors.problemDetail && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.problemDetail}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {Object.keys(errors).length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Por favor corrija los errores antes de continuar</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-3 pt-4">
              <Button type="submit" className="flex-1" size="lg">
                Previsualizar Tique
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard")}
                className="flex-1"
                size="lg"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
