// User roles in the system
export type UserRole = "ejecutivo" | "jefe_mesa" | "ejecutivo_area"

// User type
export interface User {
  id: string
  username: string
  password: string
  name: string
  role: UserRole
  area?: string // For ejecutivo_area users
  active: boolean
  deactivatedBy?: string
  deactivatedAt?: Date
}

// Ticket types
export type TicketType = "felicitacion" | "consulta" | "reclamo" | "problema"
export type TicketCriticality = "baja" | "media" | "alta" | "critica"
export type TicketStatus = "pendiente" | "a_resolucion" | "resuelto" | "no_aplicable"

// Ticket interface
export interface Ticket {
  id: string
  // Client data
  clientName: string
  clientRut: string
  clientPhone: string
  clientEmail: string
  // Ticket data
  type: TicketType
  criticality: TicketCriticality
  serviceDetail: string
  problemDetail: string
  area?: string
  status: TicketStatus
  // Tracking
  createdBy: string
  createdByName: string
  createdAt: Date
  closedBy?: string
  closedByName?: string
  closedAt?: Date
  observation?: string
}

// Area type
export interface Area {
  id: string
  name: string
  active: boolean
}

export type ExecutiveReport = {
  totalTickets: number
  pendingTickets: number
  resolvedTickets: number
  notApplicableTickets: number
  resolutionPercentage: number
  ticketsByType: Record<TicketType, number>
  ticketsByCriticality: Record<TicketCriticality, number>
}
