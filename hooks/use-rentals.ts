import useSWR from "swr"
import type { RentalWithDetails } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useRentals(filters?: { customerId?: string; vehicleId?: string; status?: string }) {
  const params = new URLSearchParams()
  if (filters?.customerId) params.set("customerId", filters.customerId)
  if (filters?.vehicleId) params.set("vehicleId", filters.vehicleId)
  if (filters?.status) params.set("status", filters.status)

  const { data, error, isLoading, mutate } = useSWR(`/api/rentals?${params.toString()}`, fetcher)

  return {
    rentals: data?.rentals as RentalWithDetails[] | undefined,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useRental(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR(id ? `/api/rentals/${id}` : null, fetcher)

  return {
    rental: data?.rental as RentalWithDetails | undefined,
    isLoading,
    isError: error,
    mutate,
  }
}
