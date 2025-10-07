import { type NextRequest, NextResponse } from "next/server"
import { blobStorage } from "@/lib/azure/blob-storage"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const vehicleId = formData.get("vehicleId") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided", success: false }, { status: 400 })
    }

    if (!vehicleId) {
      return NextResponse.json({ error: "No vehicle ID provided", success: false }, { status: 400 })
    }

    const imageUrl = await blobStorage.uploadImage(file, vehicleId)

    return NextResponse.json({ imageUrl, success: true })
  } catch (error) {
    console.error("Error uploading image:", error)
    return NextResponse.json(
      {
        error: "Failed to upload image",
        message: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
