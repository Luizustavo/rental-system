import { type NextRequest, NextResponse } from "next/server"
import { rentalTable, vehicleTable, customerTable } from "@/lib/azure/table-storage"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const rental = await rentalTable.getById(id)

    if (!rental) {
      return NextResponse.json({ error: "Rental not found", success: false }, { status: 404 })
    }

    // Get vehicle and customer data
    const [vehicle, customer] = await Promise.all([
      vehicleTable.getById(rental.vehicleId),
      customerTable.getById(rental.customerId),
    ])

    return NextResponse.json({
      rental: {
        ...rental,
        vehicle,
        customer,
      },
      success: true,
    })
  } catch (error) {
    console.error("Error fetching rental:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch rental",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()

    // Get current rental
    const currentRental = await rentalTable.getById(id)
    if (!currentRental) {
      return NextResponse.json({ error: "Rental not found", success: false }, { status: 404 })
    }

    // Recalculate totalAmount if dates changed
    let updatedData = { ...body }
    
    if (body.startDate || body.endDate) {
      const startDate = new Date(body.startDate || currentRental.startDate)
      const endDate = new Date(body.endDate || currentRental.endDate)
      
      const { differenceInDays } = await import("date-fns")
      const days = differenceInDays(endDate, startDate) + 1
      
      if (days <= 0) {
        return NextResponse.json(
          { error: "End date must be after start date", success: false },
          { status: 400 }
        )
      }
      
      // Get vehicle to recalculate
      const vehicle = await vehicleTable.getById(currentRental.vehicleId)
      if (vehicle) {
        updatedData.totalAmount = vehicle.dailyRate * days
      }
    }

    const rental = await rentalTable.update(id, updatedData)

    return NextResponse.json({ rental, success: true })
  } catch (error) {
    console.error("Error updating rental:", error)
    return NextResponse.json(
      {
        error: "Failed to update rental",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const rental = await rentalTable.getById(id)

    if (!rental) {
      return NextResponse.json({ error: "Rental not found", success: false }, { status: 404 })
    }

    // Make vehicle available again if rental is cancelled
    if (rental.status === "pending" || rental.status === "active") {
      await vehicleTable.update(rental.vehicleId, { available: true })
    }

    await rentalTable.delete(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting rental:", error)
    return NextResponse.json(
      {
        error: "Failed to delete rental",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
