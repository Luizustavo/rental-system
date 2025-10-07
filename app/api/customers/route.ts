import { type NextRequest, NextResponse } from "next/server"
import { customerTable } from "@/lib/azure/table-storage"

export async function GET() {
  try {
    const customers = await customerTable.list()

    return NextResponse.json({ customers, success: true })
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch customers",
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

    // Check if customer with email already exists
    const existingCustomer = await customerTable.findByEmail(body.email)
    if (existingCustomer) {
      return NextResponse.json(
        {
          error: "Customer with this email already exists",
          success: false,
        },
        { status: 400 },
      )
    }

    const customer = await customerTable.create({
      name: body.name,
      email: body.email,
      phone: body.phone,
      cpf: body.cpf,
      address: body.address,
      city: body.city,
      state: body.state,
      zipCode: body.zipCode,
      driverLicense: body.driverLicense,
      createdAt: new Date().toISOString(),
    })

    return NextResponse.json({ customer, success: true }, { status: 201 })
  } catch (error) {
    console.error("Error creating customer:", error)
    return NextResponse.json(
      {
        error: "Failed to create customer",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
