import { type NextRequest, NextResponse } from "next/server"
import { rentalTable, vehicleTable } from "@/lib/azure/table-storage"

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const rental = await rentalTable.getById(id)

    if (!rental) {
      return NextResponse.json({ error: "Rental not found", success: false }, { status: 404 })
    }

    if (rental.status !== "active") {
      return NextResponse.json({ error: "Only active rentals can be completed", success: false }, { status: 400 })
    }

    // Update rental status
    await rentalTable.update(id, {
      status: "completed",
    })

    // Make vehicle available again
    await vehicleTable.update(rental.vehicleId, { available: true })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error completing rental:", error)
    return NextResponse.json(
      {
        error: "Failed to complete rental",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
