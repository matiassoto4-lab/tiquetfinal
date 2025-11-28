import type { User, Area } from "./types"

// Mock users for testing
export const mockUsers: User[] = [
  {
    id: "1",
    username: "ejecutivo1",
    password: "pass123",
    name: "Juan Pérez",
    role: "ejecutivo",
    active: true,
  },
  {
    id: "2",
    username: "jefe1",
    password: "pass123",
    name: "María González",
    role: "jefe_mesa",
    active: true,
  },
  {
    id: "3",
    username: "area1",
    password: "pass123",
    name: "Carlos Rodríguez",
    role: "ejecutivo_area",
    area: "1",
    active: true,
  },
  {
    id: "4",
    username: "area2",
    password: "pass123",
    name: "Ana Martínez",
    role: "ejecutivo_area",
    area: "2",
    active: true,
  },
]

// Mock areas
export const mockAreas: Area[] = [
  { id: "1", name: "Soporte Técnico", active: true },
  { id: "2", name: "Ventas", active: true },
  { id: "3", name: "Administración", active: true },
  { id: "4", name: "Recursos Humanos", active: true },
]
