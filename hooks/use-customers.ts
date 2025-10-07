import useSWR from "swr"
import type { Customer, CustomerWithRentals } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useCustomers() {
  const { data, error, isLoading, mutate } = useSWR("/api/customers", fetcher)

  return {
    customers: data?.customers as Customer[] | undefined,
    isLoading,
    isError: error,
    mutate,
  }
}

export function useCustomer(id: string | null) {
  const { data, error, isLoading, mutate } = useSWR(id ? `/api/customers/${id}` : null, fetcher)

  return {
    customer: data?.customer as CustomerWithRentals | undefined,
    isLoading,
    isError: error,
    mutate,
  }
}
