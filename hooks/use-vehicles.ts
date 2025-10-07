import useSWR from "swr"
import type { Vehicle } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export interface VehicleFilters {
  available?: boolean
  category?: string
  brand?: string
  model?: string
  minPrice?: number
  maxPrice?: number
}

export function useVehicles(filters?: VehicleFilters) {
  const params = new URLSearchParams()
  if (filters?.available !== undefined) {
    params.set("available", String(filters.available))
  }
  if (filters?.category) {
    params.set("category", filters.category)
  }
  if (filters?.brand) {
    params.set("brand", filters.brand)
  }
  if (filters?.model) {
    params.set("model", filters.model)
  }
  if (filters?.minPrice !== undefined) {
    params.set("minPrice", String(filters.minPrice))
  }
  if (filters?.maxPrice !== undefined) {
    params.set("maxPrice", String(filters.maxPrice))
  }

  const { data, error, isLoading, mutate } = useSWR(`/api/vehicles?${params.toString()}`, fetcher)

  return {
    vehicles: data?.vehicles as Vehicle[] | undefined,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useVehicle(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR(id ? `/api/vehicles/${id}` : null, fetcher)

  return {
    vehicle: data?.vehicle as Vehicle | undefined,
    isLoading,
    isError: error,
    mutate,
  }
}
