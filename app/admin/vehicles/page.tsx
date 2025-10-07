"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useVehicles, type VehicleFilters } from "@/hooks/use-vehicles"
import { VehicleCard } from "@/components/vehicles/vehicle-card"
import { VehicleForm } from "@/components/vehicles/vehicle-form"
import { VehicleFilters as VehicleFiltersComponent } from "@/components/vehicles/vehicle-filters"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import type { Vehicle } from "@/lib/types"

export default function VehiclesPage() {
  const [filters, setFilters] = useState<VehicleFilters>({})
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | undefined>()

  const { vehicles, isLoading, mutate } = useVehicles(filters)

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setIsFormOpen(true)
  }

  const handleDelete = async (vehicle: Vehicle) => {
    if (!confirm(`Tem certeza que deseja excluir o veículo ${vehicle.brand} ${vehicle.model}?`)) return

    try {
      const response = await fetch(`/api/vehicles/${vehicle.rowKey}`, {
        method: "DELETE",
      })

      if (response.ok) {
        mutate()
        alert("Veículo excluído com sucesso!")
      } else {
        const error = await response.json()
        alert(`Erro: ${error.error}`)
      }
    } catch (error) {
      console.error("Error deleting vehicle:", error)
      alert("Erro ao excluir veículo")
    }
  }

  const handleFormSuccess = () => {
    setIsFormOpen(false)
    setEditingVehicle(undefined)
    mutate()
  }

  const handleFormCancel = () => {
    setIsFormOpen(false)
    setEditingVehicle(undefined)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Veículos</h2>
          <p className="text-muted-foreground">Gerencie a frota de veículos</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Veículo
        </Button>
      </div>

      <VehicleFiltersComponent onFilterChange={setFilters} />

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : vehicles && vehicles.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.rowKey} vehicle={vehicle} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhum veículo encontrado</p>
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingVehicle ? "Editar Veículo" : "Novo Veículo"}</DialogTitle>
          </DialogHeader>
          <VehicleForm vehicle={editingVehicle} onSuccess={handleFormSuccess} onCancel={handleFormCancel} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
