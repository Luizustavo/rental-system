import { type NextRequest, NextResponse } from "next/server"
import { rentalTable, vehicleTable, customerTable } from "@/lib/azure/table-storage"
import { differenceInDays } from "date-fns"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const customerId = searchParams.get("customerId")
    const vehicleId = searchParams.get("vehicleId")
    const status = searchParams.get("status")

    const filters: any = {}
    if (customerId) filters.customerId = customerId
    if (vehicleId) filters.vehicleId = vehicleId
    if (status) filters.status = status

    const rentals = await rentalTable.list(filters)

    // Enrich rentals with vehicle and customer data
    const enrichedRentals = await Promise.all(
      rentals.map(async (rental) => {
        const [vehicle, customer] = await Promise.all([
          vehicleTable.getById(rental.vehicleId),
          customerTable.getById(rental.customerId),
        ])

        return {
          ...rental,
          vehicle,
          customer,
        }
      }),
    )

    return NextResponse.json({ rentals: enrichedRentals, success: true })
  } catch (error) {
    console.error("Error fetching rentals:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch rentals",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate vehicle exists and is available
    const vehicle = await vehicleTable.getById(body.vehicleId)
    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found", success: false }, { status: 404 })
    }

    if (!vehicle.available) {
      return NextResponse.json({ error: "Vehicle is not available", success: false }, { status: 400 })
    }

    // Validate customer exists
    const customer = await customerTable.getById(body.customerId)
    if (!customer) {
      return NextResponse.json({ error: "Customer not found", success: false }, { status: 404 })
    }

    // Calculate total amount
    const startDate = new Date(body.startDate)
    const endDate = new Date(body.endDate)
    const days = differenceInDays(endDate, startDate) + 1 // Include both start and end days

    if (days <= 0) {
      return NextResponse.json({ error: "End date must be after start date", success: false }, { status: 400 })
    }

    const totalAmount = vehicle.dailyRate * days

    const rental = await rentalTable.create({
      vehicleId: body.vehicleId,
      customerId: body.customerId,
      startDate: body.startDate,
      endDate: body.endDate,
      startTime: body.startTime || "09:00",
      endTime: body.endTime || "18:00",
      totalAmount,
      status: "active",
      paymentStatus: "paid",
      notes: body.notes,
      createdAt: new Date().toISOString(),
    })

    // Update vehicle availability
    await vehicleTable.update(body.vehicleId, { available: false })

    return NextResponse.json({ rental, success: true }, { status: 201 })
  } catch (error) {
    console.error("Error creating rental:", error)
    return NextResponse.json(
      {
        error: "Failed to create rental",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
