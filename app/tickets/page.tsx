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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle2, Clock, AlertCircle, XCircle, Search, Filter, Eye } from "lucide-react"
import type { Ticket, TicketType, TicketCriticality, TicketStatus } from "@/lib/types"
import { mockAreas } from "@/lib/mock-data"

export default function TicketsPage() {
  const { user, isAuthenticated } = useAuth()
  const { tickets } = useTickets()
  const router = useRouter()

  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([])
  const [filters, setFilters] = useState({
    search: "",
    type: "all",
    criticality: "all",
    status: "all",
    area: "all",
    createdBy: "all",
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    let result = [...tickets]

    // Filter by user role
    if (user?.role === "ejecutivo") {
      result = result.filter((t) => t.createdBy === user.id)
    } else if (user?.role === "ejecutivo_area" && user.area) {
      result = result.filter((t) => t.area === user.area)
    }

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      result = result.filter(
        (t) =>
          t.clientName.toLowerCase().includes(searchLower) ||
          t.clientRut.toLowerCase().includes(searchLower) ||
          t.id.toLowerCase().includes(searchLower),
      )
    }

    // Apply type filter
    if (filters.type !== "all") {
      result = result.filter((t) => t.type === filters.type)
    }

    // Apply criticality filter
    if (filters.criticality !== "all") {
      result = result.filter((t) => t.criticality === filters.criticality)
    }

    // Apply status filter
    if (filters.status !== "all") {
      result = result.filter((t) => t.status === filters.status)
    }

    // Apply area filter
    if (filters.area !== "all") {
      result = result.filter((t) => t.area === filters.area)
    }

    // Apply createdBy filter
    if (filters.createdBy !== "all") {
      result = result.filter((t) => t.createdBy === filters.createdBy)
    }

    // Sort by creation date (newest first)
    result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    setFilteredTickets(result)
  }, [tickets, filters, user])

  if (!user) return null

  const getStatusBadge = (status: TicketStatus) => {
    const config = {
      pendiente: { label: "Pendiente", icon: Clock, className: "bg-gray-100 text-gray-800" },
      a_resolucion: { label: "A Resolución", icon: AlertCircle, className: "bg-blue-100 text-blue-800" },
      resuelto: { label: "Resuelto", icon: CheckCircle2, className: "bg-green-100 text-green-800" },
      no_aplicable: { label: "No Aplicable", icon: XCircle, className: "bg-red-100 text-red-800" },
    }
    const { label, icon: Icon, className } = config[status] || config.pendiente
    return (
      <Badge className={className}>
        <Icon className="h-3 w-3 mr-1" />
        {label}
      </Badge>
    )
  }

  const getCriticalityBadge = (criticality: TicketCriticality) => {
    const config = {
      baja: { label: "Baja", className: "bg-green-100 text-green-800" },
      media: { label: "Media", className: "bg-yellow-100 text-yellow-800" },
      alta: { label: "Alta", className: "bg-orange-100 text-orange-800" },
      critica: { label: "Crítica", className: "bg-red-100 text-red-800" },
    }
    const { label, className } = config[criticality] || config.baja
    return <Badge className={className}>{label}</Badge>
  }

  const getTypeLabel = (type: TicketType) => {
    const labels: Record<TicketType, string> = {
      felicitacion: "Felicitación",
      consulta: "Consulta",
      reclamo: "Reclamo",
      problema: "Problema",
    }
    return labels[type]
  }

  const clearFilters = () => {
    setFilters({
      search: "",
      type: "all",
      criticality: "all",
      status: "all",
      area: "all",
      createdBy: "all",
    })
  }

  const hasActiveFilters = Object.values(filters).some((v) => v !== "all")

  return (
    <DashboardLayout title="Gestión de Tiques">
      <div className="space-y-6">
        {/* Filters Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filtros de Búsqueda
                </CardTitle>
                <CardDescription>Filtre los tiques según sus necesidades</CardDescription>
              </div>
              {hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Limpiar Filtros
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Buscar</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Cliente, RUT o ID..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Todos los tipos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los tipos</SelectItem>
                    <SelectItem value="felicitacion">Felicitación</SelectItem>
                    <SelectItem value="consulta">Consulta</SelectItem>
                    <SelectItem value="reclamo">Reclamo</SelectItem>
                    <SelectItem value="problema">Problema</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="criticality">Criticidad</Label>
                <Select
                  value={filters.criticality}
                  onValueChange={(value) => setFilters({ ...filters, criticality: value })}
                >
                  <SelectTrigger id="criticality">
                    <SelectValue placeholder="Todas las criticidades" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las criticidades</SelectItem>
                    <SelectItem value="baja">Baja</SelectItem>
                    <SelectItem value="media">Media</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="critica">Crítica</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Estado</Label>
                <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value })}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Todos los estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="pendiente">Pendiente</SelectItem>
                    <SelectItem value="a_resolucion">A Resolución</SelectItem>
                    <SelectItem value="resuelto">Resuelto</SelectItem>
                    <SelectItem value="no_aplicable">No Aplicable</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {user.role === "jefe_mesa" && (
                <div className="space-y-2">
                  <Label htmlFor="area">Área</Label>
                  <Select value={filters.area} onValueChange={(value) => setFilters({ ...filters, area: value })}>
                    <SelectTrigger id="area">
                      <SelectValue placeholder="Todas las áreas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas las áreas</SelectItem>
                      {mockAreas.map((area) => (
                        <SelectItem key={area.id} value={area.id}>
                          {area.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Card */}
        <Card>
          <CardHeader>
            <CardTitle>
              Tiques Encontrados ({filteredTickets.length}){user.role === "ejecutivo" && " - Mis Tiques"}
              {user.role === "ejecutivo_area" && ` - Área: ${user.area}`}
            </CardTitle>
            <CardDescription>
              {filteredTickets.length === 0
                ? "No se encontraron tiques con los filtros aplicados"
                : "Haga clic en un tique para ver más detalles"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredTickets.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No hay tiques para mostrar</p>
                {user.role === "ejecutivo" && (
                  <Button onClick={() => router.push("/tickets/create")}>Crear Primer Tique</Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Criticidad</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Área</TableHead>
                      <TableHead>Creado por</TableHead>
                      <TableHead>Fecha</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTickets.map((ticket) => (
                      <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell className="font-mono text-sm">{ticket.id}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{ticket.clientName}</p>
                            <p className="text-xs text-muted-foreground">{ticket.clientRut}</p>
                          </div>
                        </TableCell>
                        <TableCell>{getTypeLabel(ticket.type)}</TableCell>
                        <TableCell>{getCriticalityBadge(ticket.criticality)}</TableCell>
                        <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                        <TableCell>
                          {ticket.area ? mockAreas.find((a) => a.id === ticket.area)?.name || "-" : "-"}
                        </TableCell>
                        <TableCell>{ticket.createdByName}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {ticket.createdAt.toLocaleDateString("es-CL")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/tickets/${ticket.id}`)}
                            className="gap-1"
                          >
                            <Eye className="h-4 w-4" />
                            Ver
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
