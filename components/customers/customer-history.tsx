"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, DollarSign } from "lucide-react"
import type { Rental } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface CustomerHistoryProps {
  rentals: Rental[]
}

export function CustomerHistory({ rentals }: CustomerHistoryProps) {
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

  if (rentals.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <p>Nenhuma locação encontrada</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {rentals.map((rental) => (
        <Card key={rental.rowKey}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-base">Locação #{rental.rowKey.slice(-8)}</CardTitle>
                <CardDescription>
                  Criada em {format(new Date(rental.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                </CardDescription>
              </div>
              <Badge variant={statusVariants[rental.status]}>{statusLabels[rental.status]}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>
                  {format(new Date(rental.startDate), "dd/MM/yyyy", { locale: ptBR })} -{" "}
                  {format(new Date(rental.endDate), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="font-semibold">R$ {rental.totalAmount.toFixed(2)}</span>
              </div>
            </div>
            {rental.notes && (
              <div className="text-sm text-muted-foreground pt-2 border-t">
                <p>{rental.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
