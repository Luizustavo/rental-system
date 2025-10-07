import { type NextRequest, NextResponse } from "next/server"
import { vehicleTable } from "@/lib/azure/table-storage"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const vehicle = await vehicleTable.getById(id)

    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found", success: false }, { status: 404 })
    }

    return NextResponse.json({ vehicle, success: true })
  } catch (error) {
    console.error("Error fetching vehicle:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch vehicle",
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

    const vehicle = await vehicleTable.update(id, body)

    return NextResponse.json({ vehicle, success: true })
  } catch (error) {
    console.error("Error updating vehicle:", error)
    return NextResponse.json(
      {
        error: "Failed to update vehicle",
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
    await vehicleTable.delete(id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting vehicle:", error)
    return NextResponse.json(
      {
        error: "Failed to delete vehicle",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
