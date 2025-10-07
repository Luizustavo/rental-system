"use client"

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Car, Users, Fuel, Settings, Edit, Trash2 } from "lucide-react"
import type { Vehicle } from "@/lib/types"

interface VehicleCardProps {
  vehicle: Vehicle
  onEdit?: (vehicle: Vehicle) => void
  onDelete?: (vehicle: Vehicle) => void
  showActions?: boolean
}

export function VehicleCard({ vehicle, onEdit, onDelete, showActions = true }: VehicleCardProps) {
  const categoryLabels = {
    economy: "Econômico",
    compact: "Compacto",
    suv: "SUV",
    luxury: "Luxo",
    van: "Van",
  }

  const transmissionLabels = {
    manual: "Manual",
    automatic: "Automático",
  }

  const fuelLabels = {
    gasoline: "Gasolina",
    diesel: "Diesel",
    electric: "Elétrico",
    hybrid: "Híbrido",
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-muted">
        {vehicle.imageUrls && vehicle.imageUrls.length > 0 ? (
          <img
            src={vehicle.imageUrls[0] || "/placeholder.svg"}
            alt={`${vehicle.brand} ${vehicle.model}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Car className="h-16 w-16 text-muted-foreground" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant={vehicle.available ? "default" : "secondary"}>
            {vehicle.available ? "Disponível" : "Indisponível"}
          </Badge>
        </div>
      </div>

      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-balance">
              {vehicle.brand} {vehicle.model}
            </h3>
            <p className="text-sm text-muted-foreground">{vehicle.year}</p>
          </div>
          <Badge variant="outline">{categoryLabels[vehicle.category]}</Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{vehicle.seats} lugares</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{transmissionLabels[vehicle.transmission]}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Fuel className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{fuelLabels[vehicle.fuelType]}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Car className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{vehicle.licensePlate}</span>
          </div>
        </div>

        {vehicle.features && vehicle.features.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {vehicle.features.slice(0, 3).map((feature, index) => (
              <Badge key={index} variant="secondary" className="text-xs truncate max-w-[100px]">
                {feature}
              </Badge>
            ))}
            {vehicle.features.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{vehicle.features.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="pt-2 border-t">
          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-bold text-primary">R$ {vehicle?.dailyRate?.toFixed(2)}</span>
            <span className="text-xs sm:text-sm text-muted-foreground">/dia</span>
          </div>
        </div>
      </CardContent>

      {showActions && (
        <CardFooter className="gap-2 flex-col sm:flex-row">
          <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onEdit?.(vehicle)}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button variant="outline" size="sm" className="w-full sm:flex-1" onClick={() => onDelete?.(vehicle)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Excluir
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
