import { NextResponse } from "next/server"
import { initializeAzureStorage } from "@/lib/azure/init"

export async function POST() {
  try {
    const result = await initializeAzureStorage()

    if (result.success) {
      return NextResponse.json({
        message: "Azure Storage initialized successfully",
        success: true,
      })
    } else {
      return NextResponse.json(
        {
          message: "Failed to initialize Azure Storage",
          error: result.error,
          success: false,
        },
        { status: 500 },
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        message: "Error initializing Azure Storage",
        error: error instanceof Error ? error.message : "Unknown error",
        success: false,
      },
      { status: 500 },
    )
  }
}
