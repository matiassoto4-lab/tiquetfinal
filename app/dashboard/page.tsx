"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Ticket, ClipboardList, Users, BarChart3 } from "lucide-react"

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/")
    }
  }, [isAuthenticated, router])

  if (!user) return null

  const getMenuOptions = () => {
    switch (user.role) {
      case "ejecutivo":
        return [
          {
            title: "Crear Tique",
            description: "Registrar una nueva solicitud de cliente",
            icon: Ticket,
            href: "/tickets/create",
            color: "bg-blue-500",
          },
          {
            title: "Ver Tiques",
            description: "Consultar tiques creados",
            icon: ClipboardList,
            href: "/tickets",
            color: "bg-green-500",
          },
        ]
      case "jefe_mesa":
        return [
          {
            title: "Ver Tiques",
            description: "Consultar y filtrar todos los tiques",
            icon: ClipboardList,
            href: "/tickets",
            color: "bg-blue-500",
          },
          {
            title: "Gestionar Usuarios",
            description: "Administrar usuarios del sistema",
            icon: Users,
            href: "/users/manage",
            color: "bg-purple-500",
          },
          {
            title: "Reportes",
            description: "Ver estadísticas y reportes",
            icon: BarChart3,
            href: "/reports",
            color: "bg-orange-500",
          },
        ]
      case "ejecutivo_area":
        return [
          {
            title: "Tiques Derivados",
            description: "Ver tiques derivados a mi área",
            icon: ClipboardList,
            href: "/tickets/assigned",
            color: "bg-blue-500",
          },
        ]
      default:
        return []
    }
  }

  const menuOptions = getMenuOptions()

  return (
    <DashboardLayout title="Panel de Control">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuOptions.map((option) => {
          const Icon = option.icon
          return (
            <Card
              key={option.href}
              className="hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => router.push(option.href)}
            >
              <CardHeader>
                <div className={`${option.color} text-white p-3 rounded-lg w-fit mb-2`}>
                  <Icon className="h-6 w-6" />
                </div>
                <CardTitle>{option.title}</CardTitle>
                <CardDescription>{option.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full bg-transparent">
                  Acceder
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {user.role === "ejecutivo_area" && user.area && (
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Área Asignada</CardTitle>
            <CardDescription className="text-blue-700">
              Estás asignado al área: <strong>{user.area}</strong>
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </DashboardLayout>
  )
}
