"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useCustomers, useCustomer } from "@/hooks/use-customers"
import { CustomerCard } from "@/components/customers/customer-card"
import { CustomerForm } from "@/components/customers/customer-form"
import { CustomerHistory } from "@/components/customers/customer-history"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import type { Customer } from "@/lib/types"

export default function CustomersPage() {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>()
  const [viewingHistoryId, setViewingHistoryId] = useState<string | null>(null)

  const { customers, isLoading, mutate } = useCustomers()
  const { customer: customerWithHistory } = useCustomer(viewingHistoryId)

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setIsFormOpen(true)
  }

  const handleDelete = async (customer: Customer) => {
    if (!confirm(`Tem certeza que deseja excluir o cliente ${customer.name}?`)) return

    try {
      const response = await fetch(`/api/customers/${customer.rowKey}`, {
        method: "DELETE",
      })

      if (response.ok) {
        mutate()
        alert("Cliente excluído com sucesso!")
      } else {
        const error = await response.json()
        alert(`Erro: ${error.error}`)
      }
    } catch (error) {
      console.error("Error deleting customer:", error)
      alert("Erro ao excluir cliente")
    }
  }

  const handleViewHistory = (customer: Customer) => {
    setViewingHistoryId(customer.rowKey)
  }

  const handleFormSuccess = () => {
    setIsFormOpen(false)
    setEditingCustomer(undefined)
    mutate()
  }

  const handleFormCancel = () => {
    setIsFormOpen(false)
    setEditingCustomer(undefined)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Clientes</h2>
          <p className="text-muted-foreground">Gerencie os clientes cadastrados</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Cliente
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : customers && customers.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {customers.map((customer) => (
            <CustomerCard
              key={customer.rowKey}
              customer={customer}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onViewHistory={handleViewHistory}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Nenhum cliente encontrado</p>
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCustomer ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
          </DialogHeader>
          <CustomerForm customer={editingCustomer} onSuccess={handleFormSuccess} onCancel={handleFormCancel} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingHistoryId} onOpenChange={() => setViewingHistoryId(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Histórico de Locações - {customerWithHistory?.name}</DialogTitle>
          </DialogHeader>
          {customerWithHistory && <CustomerHistory rentals={customerWithHistory.rentals} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
