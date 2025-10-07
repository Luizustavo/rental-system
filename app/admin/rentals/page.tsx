"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useRentals } from "@/hooks/use-rentals"
import { RentalCard } from "@/components/rentals/rental-card"
import { RentalForm } from "@/components/rentals/rental-form"
import { RentalFilters } from "@/components/rentals/rental-filters"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import type { Rental } from "@/lib/types"

export default function RentalsPage() {
  const [filters, setFilters] = useState<{ status?: string }>({})
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingRental, setEditingRental] = useState<Rental | undefined>()

  const { rentals, isLoading, mutate } = useRentals(filters)

  const handleCancel = async (rental: any) => {
    if (!confirm("Tem certeza que deseja cancelar esta locação?")) return

    try {
      const response = await fetch(`/api/rentals/${rental.rowKey}/cancel`, {
        method: "POST",
      })

      if (response.ok) {
        mutate()
        alert("Locação cancelada com sucesso!")
      } else {
        const error = await response.json()
        alert(`Erro: ${error.error}`)
      }
    } catch (error) {
      console.error("Error cancelling rental:", error)
      alert("Erro ao cancelar locação")
    }
  }

  const handleComplete = async (rental: any) => {
    if (!confirm("Tem certeza que deseja concluir esta locação?")) return

    try {
      const response = await fetch(`/api/rentals/${rental.rowKey}/complete`, {
        method: "POST",
      })

      if (response.ok) {
        mutate()
        alert("Locação concluída com sucesso!")
      } else {
        const error = await response.json()
        alert(`Erro: ${error.error}`)
      }
    } catch (error) {
      console.error("Error completing rental:", error)
      alert("Erro ao concluir locação")
    }
  }

  const handleEdit = (rental: any) => {
    setEditingRental(rental)
    setIsFormOpen(true)
  }

  const handleFormSuccess = () => {
    setIsFormOpen(false)
    setEditingRental(undefined)
    mutate()
  }

  const handleFormCancel = () => {
    setIsFormOpen(false)
    setEditingRental(undefined)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Locações</h2>
          <p className="text-muted-foreground">Gerencie as locações de veículos</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nova Locação
        </Button>
      </div>

      <RentalFilters onFilterChange={setFilters} />

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : rentals && rentals.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rentals.map((rental) => (
            <RentalCard
              key={rental.rowKey}
              rental={rental}
              onEdit={handleEdit}
              onCancel={handleCancel}
              onComplete={handleComplete}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhuma locação encontrada</p>
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingRental ? "Editar Locação" : "Nova Locação"}</DialogTitle>
          </DialogHeader>
          <RentalForm rental={editingRental} onSuccess={handleFormSuccess} onCancel={handleFormCancel} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
