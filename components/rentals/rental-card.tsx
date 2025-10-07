"use client"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, DollarSign, User, Car, Clock, XCircle, CheckCircle, Pencil } from "lucide-react"
import type { RentalWithDetails } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface RentalCardProps {
  rental: RentalWithDetails
  onEdit?: (rental: RentalWithDetails) => void
  onCancel?: (rental: RentalWithDetails) => void
  onComplete?: (rental: RentalWithDetails) => void
  showActions?: boolean
}

export function RentalCard({ rental, onEdit, onCancel, onComplete, showActions = true }: RentalCardProps) {
  const statusLabels = {
    pending: "Pendente",
    active: "Ativa",
    completed: "Concluída",
    cancelled: "Cancelada",
  }

  const statusVariants = {
    pending: "secondary" as const,
    active: "default" as const,
    completed: "outline" as const,
    cancelled: "destructive" as const,
  }

  const paymentStatusLabels = {
    pending: "Pendente",
    paid: "Pago",
    refunded: "Reembolsado",
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-balance">Locação #{rental.rowKey.slice(-8)}</h3>
            <p className="text-sm text-muted-foreground">
              Criada em {format(new Date(rental.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
            </p>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge variant={statusVariants[rental.status]}>{statusLabels[rental.status]}</Badge>
            <Badge variant="outline">{paymentStatusLabels[rental.paymentStatus]}</Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {rental.vehicle && (
          <div className="flex items-center gap-2 text-sm">
            <Car className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">
              {rental.vehicle.brand} {rental.vehicle.model}
            </span>
            <span className="text-muted-foreground">({rental.vehicle.licensePlate})</span>
          </div>
        )}

        {rental.customer && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>{rental.customer.name}</span>
            <span className="text-muted-foreground">- {rental.customer.email}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="font-medium">Início</p>
              <p className="text-muted-foreground">
                {format(new Date(rental.startDate), "dd/MM/yyyy", { locale: ptBR })} às {rental.startTime}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="font-medium">Término</p>
              <p className="text-muted-foreground">
                {format(new Date(rental.endDate), "dd/MM/yyyy", { locale: ptBR })} às {rental.endTime}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t">
          <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
          <div>
            <p className="text-xs sm:text-sm text-muted-foreground">Valor Total</p>
            <p className="text-xl sm:text-2xl font-bold text-primary">R$ {rental.totalAmount.toFixed(2)}</p>
          </div>
        </div>

        {rental.notes && (
          <div className="text-xs sm:text-sm text-muted-foreground pt-2 border-t">
            <p className="font-medium mb-1">Observações:</p>
            <p className="line-clamp-2">{rental.notes}</p>
          </div>
        )}
      </CardContent>

      {showActions && (rental.status === "pending" || rental.status === "active") && (
        <CardFooter className="gap-2 flex-col sm:flex-row">
          <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onEdit?.(rental)}>
            <Pencil className="h-4 w-4 mr-2" />
            Editar
          </Button>
          {rental.status === "active" && (
            <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onComplete?.(rental)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Concluir
            </Button>
          )}
          <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onCancel?.(rental)}>
            <XCircle className="h-4 w-4 mr-2" />
            Cancelar
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
