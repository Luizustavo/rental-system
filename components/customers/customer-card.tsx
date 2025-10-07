"use client"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { User, Mail, Phone, MapPin, CreditCard, Edit, Trash2, History } from "lucide-react"
import type { Customer } from "@/lib/types"

interface CustomerCardProps {
  customer: Customer
  onEdit?: (customer: Customer) => void
  onDelete?: (customer: Customer) => void
  onViewHistory?: (customer: Customer) => void
  showActions?: boolean
}

export function CustomerCard({ customer, onEdit, onDelete, onViewHistory, showActions = true }: CustomerCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-balance">{customer.name}</h3>
              <p className="text-sm text-muted-foreground">CPF: {customer.cpf}</p>
            </div>
          </div>
          <Badge variant="outline">Cliente</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="space-y-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{customer.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span>{customer.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">
              {customer.city}, {customer.state}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">CNH: {customer.driverLicense}</span>
          </div>
        </div>
      </CardContent>

      {showActions && (
        <CardFooter className="gap-2 flex-col sm:flex-row">
          <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onEdit?.(customer)}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full sm:flex-1"
            onClick={() => onViewHistory?.(customer)}
          >
            <History className="h-4 w-4 mr-2" />
            Histórico
          </Button>
          <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onDelete?.(customer)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
