"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface RentalFiltersProps {
  onFilterChange: (filters: { status?: string }) => void
}

export function RentalFilters({ onFilterChange }: RentalFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="space-y-2 min-w-[200px]">
        <Label>Status</Label>
        <Select onValueChange={(value) => onFilterChange({ status: value === "all" ? undefined : value })}>
          <SelectTrigger>
            <SelectValue placeholder="Todos" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="pending">Pendentes</SelectItem>
            <SelectItem value="active">Ativas</SelectItem>
            <SelectItem value="completed">Concluídas</SelectItem>
            <SelectItem value="cancelled">Canceladas</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
