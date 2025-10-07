"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Calculator } from "lucide-react"
import { useVehicles } from "@/hooks/use-vehicles"
import { useCustomers } from "@/hooks/use-customers"
import { differenceInDays } from "date-fns"
import type { Rental } from "@/lib/types"

interface RentalFormProps {
  rental?: Rental
  onSuccess?: () => void
  onCancel?: () => void
}

export function RentalForm({ rental, onSuccess, onCancel }: RentalFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedVehicleId, setSelectedVehicleId] = useState(rental?.vehicleId || "")
  const [startDate, setStartDate] = useState(rental?.startDate || "")
  const [endDate, setEndDate] = useState(rental?.endDate || "")
  const [calculatedAmount, setCalculatedAmount] = useState<number | null>(null)

  // Ao editar, busca todos os veículos. Ao criar, busca apenas disponíveis
  const { vehicles, isLoading: loadingVehicles } = useVehicles(rental ? {} : { available: true })
  const { customers, isLoading: loadingCustomers } = useCustomers()

  const selectedVehicle = vehicles?.find((v) => v.rowKey === selectedVehicleId)

  useEffect(() => {
    if (selectedVehicle && startDate && endDate) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      const days = differenceInDays(end, start) + 1

      if (days > 0) {
        setCalculatedAmount(selectedVehicle.dailyRate * days)
      } else {
        setCalculatedAmount(null)
      }
    } else {
      setCalculatedAmount(null)
    }
  }, [selectedVehicle, startDate, endDate])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)

    const rentalData = {
      vehicleId: formData.get("vehicleId") as string,
      customerId: formData.get("customerId") as string,
      startDate: formData.get("startDate") as string,
      endDate: formData.get("endDate") as string,
      startTime: formData.get("startTime") as string,
      endTime: formData.get("endTime") as string,
      notes: formData.get("notes") as string,
    }

    try {
      const url = rental ? `/api/rentals/${rental.rowKey}` : "/api/rentals"
      const method = rental ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rentalData),
      })

      if (response.ok) {
        onSuccess?.()
      } else {
        const error = await response.json()
        alert(`Erro: ${error.error || error.message}`)
      }
    } catch (error) {
      console.error("Error saving rental:", error)
      alert("Erro ao salvar locação")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informações da Locação</CardTitle>
          <CardDescription>Selecione o veículo e cliente</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="space-y-2">
              <Label htmlFor="vehicleId">Veículo</Label>
              <Select
                name="vehicleId"
                value={selectedVehicleId}
                onValueChange={setSelectedVehicleId}
                disabled={loadingVehicles}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um veículo" />
                </SelectTrigger>
                <SelectContent>
                  {vehicles?.map((vehicle) => (
                    <SelectItem key={vehicle.rowKey} value={vehicle.rowKey}>
                      {vehicle.brand} {vehicle.model} - R$ {vehicle.dailyRate.toFixed(2)}/dia
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="customerId">Cliente</Label>
              <Select
                name="customerId"
                defaultValue={rental?.customerId}
                disabled={loadingCustomers}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {customers?.map((customer) => (
                    <SelectItem key={customer.rowKey} value={customer.rowKey}>
                      {customer.name} - {customer.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Período da Locação</CardTitle>
          <CardDescription>Defina as datas e horários</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Data de Início</Label>
              <Input
                id="startDate"
                name="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="startTime">Horário de Início</Label>
              <Input id="startTime" name="startTime" type="time" defaultValue={rental?.startTime || "09:00"} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">Data de Término</Label>
              <Input
                id="endDate"
                name="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endTime">Horário de Término</Label>
              <Input id="endTime" name="endTime" type="time" defaultValue={rental?.endTime || "18:00"} required />
            </div>
          </div>

          {calculatedAmount !== null && (
            <div className="flex items-center gap-2 p-4 bg-primary/10 rounded-lg">
              <Calculator className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Valor Total Estimado</p>
                <p className="text-2xl font-bold text-primary">R$ {calculatedAmount.toFixed(2)}</p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={rental?.notes}
              rows={3}
              placeholder="Informações adicionais sobre a locação"
            />
          </div>

          {rental && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div className="space-y-2">
                <Label htmlFor="status">Status da Locação</Label>
                <Select name="status" defaultValue={rental.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="active">Ativa</SelectItem>
                    <SelectItem value="completed">Concluída</SelectItem>
                    <SelectItem value="cancelled">Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentStatus">Status do Pagamento</Label>
                <Select name="paymentStatus" defaultValue={rental.paymentStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pendente</SelectItem>
                    <SelectItem value="paid">Pago</SelectItem>
                    <SelectItem value="refunded">Reembolsado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting || !selectedVehicleId}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : rental ? (
            "Atualizar Locação"
          ) : (
            "Criar Locação"
          )}
        </Button>
      </div>
    </form>
  )
}
