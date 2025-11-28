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
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2, RotateCw, AlertTriangle } from "lucide-react"
import type { User } from "@/lib/types"
import { mockAreas } from "@/lib/mock-data"

export default function ManageUsersPage() {
  const { user, isAuthenticated, allUsers, createUser, deactivateUser, reactivateUser } = useAuth()
  const { tickets } = useTickets()
  const router = useRouter()

  const [newUser, setNewUser] = useState({
    name: "",
    username: "",
    password: "",
    role: "ejecutivo" as const,
    area: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [userToDeactivate, setUserToDeactivate] = useState<User | null>(null)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "jefe_mesa") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  if (!user || user.role !== "jefe_mesa") return null

  const handleCreateUser = () => {
    if (!newUser.name || !newUser.username || !newUser.password) {
      setError("Todos los campos son obligatorios")
      return
    }

    if (allUsers.find((u) => u.username === newUser.username)) {
      setError("El nombre de usuario ya existe")
      return
    }

    const userId = Math.random().toString(36).substring(7)
    createUser({
      id: userId,
      name: newUser.name,
      username: newUser.username,
      password: newUser.password,
      role: newUser.role as "ejecutivo" | "jefe_mesa" | "ejecutivo_area",
      area: newUser.role === "ejecutivo_area" ? newUser.area : undefined,
      active: true,
    })

    setSuccess("Usuario creado exitosamente")
    setNewUser({ name: "", username: "", password: "", role: "ejecutivo", area: "" })
    setError("")
    setTimeout(() => setSuccess(""), 3000)
  }

  const handleDeactivate = (targetUser: User) => {
    deactivateUser(targetUser.id, user.id)
    setUserToDeactivate(null)
    setSuccess(`Usuario ${targetUser.name} desactivado exitosamente`)
    setTimeout(() => setSuccess(""), 3000)
  }

  const handleReactivate = (targetUser: User) => {
    reactivateUser(targetUser.id)
    setSuccess(`Usuario ${targetUser.name} reactivado exitosamente`)
    setTimeout(() => setSuccess(""), 3000)
  }

  const activeUsers = allUsers.filter((u) => u.active)
  const inactiveUsers = allUsers.filter((u) => !u.active)

  return (
    <DashboardLayout title="Gestionar Usuarios">
      <div className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}

        {/* Create New User Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Crear Nuevo Usuario
            </CardTitle>
            <CardDescription>Agregue un nuevo usuario al sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre Completo</Label>
                <Input
                  id="name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Ej: Juan Pérez"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Nombre de Usuario</Label>
                <Input
                  id="username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="Ej: juan.perez"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value as any })}>
                  <SelectTrigger id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ejecutivo">Ejecutivo de Mesa</SelectItem>
                    <SelectItem value="ejecutivo_area">Ejecutivo de Área</SelectItem>
                    <SelectItem value="jefe_mesa">Jefe de Mesa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newUser.role === "ejecutivo_area" && (
                <div className="space-y-2">
                  <Label htmlFor="area">Área Asignada</Label>
                  <Select value={newUser.area} onValueChange={(value) => setNewUser({ ...newUser, area: value })}>
                    <SelectTrigger id="area">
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
              )}
            </div>
            <Button onClick={handleCreateUser} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Crear Usuario
            </Button>
          </CardContent>
        </Card>

        {/* Active Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios Activos ({activeUsers.length})</CardTitle>
            <CardDescription>Administre los usuarios activos del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            {activeUsers.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No hay usuarios activos</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Área</TableHead>
                      <TableHead>Tiques Creados</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeUsers.map((u) => {
                      const userTickets = tickets.filter((t) => t.createdBy === u.id).length
                      return (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium">{u.name}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{u.username}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {u.role === "ejecutivo"
                                ? "Ejecutivo"
                                : u.role === "ejecutivo_area"
                                  ? "Ejecutivo Área"
                                  : "Jefe de Mesa"}
                            </Badge>
                          </TableCell>
                          <TableCell>{u.area || "-"}</TableCell>
                          <TableCell>{userTickets}</TableCell>
                          <TableCell className="text-right">
                            {u.id !== user.id && (
                              <Dialog
                                open={userToDeactivate?.id === u.id}
                                onOpenChange={(open) => !open && setUserToDeactivate(null)}
                              >
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setUserToDeactivate(u)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Desactivar
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Desactivar Usuario</DialogTitle>
                                    <DialogDescription>
                                      ¿Está seguro de desactivar a {userToDeactivate?.name}? Los tiques creados por este
                                      usuario se mantendrán en el sistema.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="flex gap-3">
                                    <Button
                                      onClick={() => handleDeactivate(u)}
                                      variant="destructive"
                                      className="flex-1"
                                    >
                                      Desactivar
                                    </Button>
                                    <Button
                                      onClick={() => setUserToDeactivate(null)}
                                      variant="outline"
                                      className="flex-1"
                                    >
                                      Cancelar
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inactive Users Table */}
        {inactiveUsers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Usuarios Inactivos ({inactiveUsers.length})</CardTitle>
              <CardDescription>Usuarios que han sido desactivados</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead>Desactivado Por</TableHead>
                      <TableHead>Fecha Desactivación</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inactiveUsers.map((u) => (
                      <TableRow key={u.id} className="opacity-75">
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{u.username}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {u.role === "ejecutivo"
                              ? "Ejecutivo"
                              : u.role === "ejecutivo_area"
                                ? "Ejecutivo Área"
                                : "Jefe de Mesa"}
                          </Badge>
                        </TableCell>
                        <TableCell>{allUsers.find((au) => au.id === u.deactivatedBy)?.name || "-"}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {u.deactivatedAt?.toLocaleDateString("es-CL")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleReactivate(u)}
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          >
                            <RotateCw className="h-4 w-4 mr-1" />
                            Reactivar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        <Button variant="outline" onClick={() => router.push("/dashboard")} className="w-full">
          Volver al Panel
        </Button>
      </div>
    </DashboardLayout>
  )
}
