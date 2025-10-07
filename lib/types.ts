// Database entities for Azure Table Storage

export interface Vehicle {
  partitionKey: string // 'VEHICLE'
  rowKey: string // Unique vehicle ID
  timestamp?: Date
  brand: string
  model: string
  year: number
  licensePlate: string
  dailyRate: number
  available: boolean
  imageUrls: string[] // URLs from Azure Blob Storage
  category: "economy" | "compact" | "suv" | "luxury" | "van"
  transmission: "manual" | "automatic"
  fuelType: "gasoline" | "diesel" | "electric" | "hybrid"
  seats: number
  description?: string
  features?: string[]
}

export interface Customer {
  partitionKey: string // 'CUSTOMER'
  rowKey: string // Unique customer ID
  timestamp?: Date
  name: string
  email: string
  phone: string
  cpf: string
  address: string
  city: string
  state: string
  zipCode: string
  driverLicense: string
  createdAt: string
}

export interface Rental {
  partitionKey: string // 'RENTAL'
  rowKey: string // Unique rental ID
  timestamp?: Date
  vehicleId: string
  customerId: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  totalAmount: number
  status: "pending" | "active" | "completed" | "cancelled"
  paymentStatus: "pending" | "paid" | "refunded"
  createdAt: string
  notes?: string
}

// Extended types with related data for UI
export interface VehicleWithDetails extends Vehicle {
  currentRental?: Rental
}

export interface CustomerWithRentals extends Customer {
  rentals: Rental[]
  totalRentals: number
}

export interface RentalWithDetails extends Rental {
  vehicle?: Vehicle
  customer?: Customer
}
