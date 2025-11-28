"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Ticket } from "./types"

interface TicketContextType {
  tickets: Ticket[]
  addTicket: (ticket: Ticket) => void
  updateTicket: (id: string, updates: Partial<Ticket>) => void
  getTicketById: (id: string) => Ticket | undefined
}

const TicketContext = createContext<TicketContextType | undefined>(undefined)

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>([])

  // Load tickets from localStorage on mount
  useEffect(() => {
    const storedTickets = localStorage.getItem("consultenos_tickets")
    if (storedTickets) {
      const parsed = JSON.parse(storedTickets)
      // Convert date strings back to Date objects
      const ticketsWithDates = parsed.map((t: any) => ({
        ...t,
        createdAt: new Date(t.createdAt),
        closedAt: t.closedAt ? new Date(t.closedAt) : undefined,
      }))
      setTickets(ticketsWithDates)
    }
  }, [])

  // Save tickets to localStorage whenever they change
  useEffect(() => {
    if (tickets.length > 0) {
      localStorage.setItem("consultenos_tickets", JSON.stringify(tickets))
    }
  }, [tickets])

  const addTicket = (ticket: Ticket) => {
    setTickets((prev) => [...prev, ticket])
  }

  const updateTicket = (id: string, updates: Partial<Ticket>) => {
    setTickets((prev) => prev.map((ticket) => (ticket.id === id ? { ...ticket, ...updates } : ticket)))
  }

  const getTicketById = (id: string) => {
    return tickets.find((t) => t.id === id)
  }

  return (
    <TicketContext.Provider value={{ tickets, addTicket, updateTicket, getTicketById }}>
      {children}
    </TicketContext.Provider>
  )
}

export function useTickets() {
  const context = useContext(TicketContext)
  if (context === undefined) {
    throw new Error("useTickets must be used within a TicketProvider")
  }
  return context
}
