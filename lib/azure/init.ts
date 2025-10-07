import { blobStorage } from "./blob-storage"

export async function initializeAzureStorage() {
  try {
    // Initialize blob container
    await blobStorage.initializeContainer()

    // Tables are created automatically when first entity is inserted
    console.log("Azure Storage initialized successfully")

    return { success: true }
  } catch (error) {
    console.error("Failed to initialize Azure Storage:", error)
    return { success: false, error }
  }
}
