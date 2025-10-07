import { type NextRequest, NextResponse } from "next/server"
import { vehicleTable } from "@/lib/azure/table-storage"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const available = searchParams.get("available")
    const category = searchParams.get("category")
    const brand = searchParams.get("brand")
    const model = searchParams.get("model")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")

    const filters: any = {}
    if (available !== null) {
      filters.available = available === "true"
    }
    if (category) {
      filters.category = category
    }
    if (brand) {
      filters.brand = brand
    }
    if (model) {
      filters.model = model
    }

    let vehicles = await vehicleTable.list(filters)

    // Filter by price range (client-side since Azure Table Storage doesn't support range queries easily)
    if (minPrice) {
      const min = parseFloat(minPrice)
      vehicles = vehicles.filter((v) => v.dailyRate >= min)
    }
    if (maxPrice) {
      const max = parseFloat(maxPrice)
      vehicles = vehicles.filter((v) => v.dailyRate <= max)
    }

    return NextResponse.json({ vehicles, success: true })
  } catch (error) {
    console.error("Error fetching vehicles:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch vehicles",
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

    const vehicle = await vehicleTable.create({
      brand: body.brand,
      model: body.model,
      year: body.year,
      licensePlate: body.licensePlate,
      dailyRate: body.dailyRate,
      available: body.available ?? true,
      imageUrls: body.imageUrls || [],
      category: body.category,
      transmission: body.transmission,
      fuelType: body.fuelType,
      seats: body.seats,
      description: body.description,
      features: body.features,
    })

    return NextResponse.json({ vehicle, success: true }, { status: 201 })
  } catch (error) {
    console.error("Error creating vehicle:", error)
    return NextResponse.json(
      {
        error: "Failed to create vehicle",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
