"use client"

import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { VehicleFilters } from "@/hooks/use-vehicles"

interface VehicleFiltersProps {
  onFilterChange: (filters: VehicleFilters) => void
}

export function VehicleFilters({ onFilterChange }: VehicleFiltersProps) {
  const [filters, setFilters] = useState<VehicleFilters>({})

  const handleFilterChange = (key: keyof VehicleFilters, value: any) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const handleClearFilters = () => {
    setFilters({})
    onFilterChange({})
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <div className="space-y-2 w-full">
          <Label className="text-sm">Disponibilidade</Label>
          <Select
            value={filters.available === undefined ? "all" : String(filters.available)}
            onValueChange={(value) =>
              handleFilterChange("available", value === "all" ? undefined : value === "true")
            }
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="true">Disponíveis</SelectItem>
              <SelectItem value="false">Indisponíveis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 w-full">
          <Label className="text-sm">Categoria</Label>
          <Select
            value={filters.category || "all"}
            onValueChange={(value) => handleFilterChange("category", value === "all" ? undefined : value)}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="economy">Econômico</SelectItem>
              <SelectItem value="compact">Compacto</SelectItem>
              <SelectItem value="suv">SUV</SelectItem>
              <SelectItem value="luxury">Luxo</SelectItem>
              <SelectItem value="van">Van</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 w-full">
          <Label className="text-sm">Marca</Label>
          <Input
            placeholder="Ex: Toyota, Honda..."
            className="h-9"
            value={filters.brand || ""}
            onChange={(e) => handleFilterChange("brand", e.target.value || undefined)}
          />
        </div>

        <div className="space-y-2 w-full">
          <Label className="text-sm">Modelo</Label>
          <Input
            placeholder="Ex: Corolla, Civic..."
            className="h-9"
            value={filters.model || ""}
            onChange={(e) => handleFilterChange("model", e.target.value || undefined)}
          />
        </div>

        <div className="space-y-2 w-full">
          <Label className="text-sm">Preço Mínimo (R$)</Label>
          <Input
            type="number"
            placeholder="0"
            className="h-9"
            value={filters.minPrice || ""}
            onChange={(e) => handleFilterChange("minPrice", e.target.value ? parseFloat(e.target.value) : undefined)}
          />
        </div>

        <div className="space-y-2 w-full">
          <Label className="text-sm">Preço Máximo (R$)</Label>
          <Input
            type="number"
            placeholder="1000"
            className="h-9"
            value={filters.maxPrice || ""}
            onChange={(e) => handleFilterChange("maxPrice", e.target.value ? parseFloat(e.target.value) : undefined)}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={handleClearFilters}>
          Limpar Filtros
        </Button>
      </div>
    </div>
  )
}
