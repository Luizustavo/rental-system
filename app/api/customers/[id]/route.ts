import { type NextRequest, NextResponse } from "next/server"
import { customerTable, rentalTable } from "@/lib/azure/table-storage"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const customer = await customerTable.getById(id)

    if (!customer) {
      return NextResponse.json({ error: "Customer not found", success: false }, { status: 404 })
    }

    // Get customer's rental history
    const rentals = await rentalTable.list({ customerId: id })

    return NextResponse.json({
      customer: {
        ...customer,
        rentals,
        totalRentals: rentals.length,
      },
      success: true,
    })
  } catch (error) {
    console.error("Error fetching customer:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch customer",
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

    const customer = await customerTable.update(id, body)

    return NextResponse.json({ customer, success: true })
  } catch (error) {
    console.error("Error updating customer:", error)
    return NextResponse.json(
      {
        error: "Failed to update customer",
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

    // Check if customer has active rentals
    const rentals = await rentalTable.list({ customerId: id, status: "active" })
    if (rentals.length > 0) {
      return NextResponse.json(
        {
          error: "Cannot delete customer with active rentals",
          success: false,
        },
        { status: 400 },
      )
    }

    await customerTable.delete(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting customer:", error)
    return NextResponse.json(
      {
        error: "Failed to delete customer",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
