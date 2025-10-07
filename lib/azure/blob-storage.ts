import { BlobServiceClient, type ContainerClient } from "@azure/storage-blob"
import { azureConfig } from "./config"

let containerClient: ContainerClient | null = null

function getContainerClient(): ContainerClient {
  if (containerClient) return containerClient

  const { connectionString, accountName, accountKey } = azureConfig.storage
  const { containerName } = azureConfig.blob

  let blobServiceClient: BlobServiceClient

  if (connectionString) {
    blobServiceClient = BlobServiceClient.fromConnectionString(connectionString)
  } else {
    blobServiceClient = new BlobServiceClient(`https://${accountName}.blob.core.windows.net`, {
      accountName,
      accountKey,
    } as any)
  }

  containerClient = blobServiceClient.getContainerClient(containerName)
  return containerClient
}

export const blobStorage = {
  async uploadImage(file: File, vehicleId: string): Promise<string> {
    const client = getContainerClient()

    // Generate unique blob name
    const timestamp = Date.now()
    const extension = file.name.split(".").pop()
    const blobName = `${vehicleId}/${timestamp}.${extension}`

    const blockBlobClient = client.getBlockBlobClient(blobName)

    // Upload file
    const arrayBuffer = await file.arrayBuffer()
    await blockBlobClient.uploadData(arrayBuffer, {
      blobHTTPHeaders: {
        blobContentType: file.type,
      },
    })

    // Return URL with SAS token from env
    const sasToken = process.env.AZURE_STORAGE_SAS_TOKEN
    if (sasToken) {
      return `${blockBlobClient.url}?${sasToken}`
    }
    return blockBlobClient.url
  },

  async uploadImageFromBuffer(
    buffer: Buffer,
    fileName: string,
    vehicleId: string,
    contentType: string,
  ): Promise<string> {
    const client = getContainerClient()

    const timestamp = Date.now()
    const extension = fileName.split(".").pop()
    const blobName = `${vehicleId}/${timestamp}.${extension}`

    const blockBlobClient = client.getBlockBlobClient(blobName)

    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: {
        blobContentType: contentType,
      },
    })

    // Return URL with SAS token from env
    const sasToken = process.env.AZURE_STORAGE_SAS_TOKEN
    if (sasToken) {
      return `${blockBlobClient.url}?${sasToken}`
    }
    return blockBlobClient.url
  },

  async deleteImage(imageUrl: string): Promise<void> {
    const client = getContainerClient()

    // Extract blob name from URL
    const url = new URL(imageUrl)
    const blobName = url.pathname.split("/").slice(2).join("/")

    const blockBlobClient = client.getBlockBlobClient(blobName)
    await blockBlobClient.deleteIfExists()
  },

  async listImages(vehicleId: string): Promise<string[]> {
    const client = getContainerClient()

    const images: string[] = []
    const prefix = `${vehicleId}/`

    for await (const blob of client.listBlobsFlat({ prefix })) {
      const blockBlobClient = client.getBlockBlobClient(blob.name)
      images.push(blockBlobClient.url)
    }

    return images
  },

  async initializeContainer(): Promise<void> {
    const client = getContainerClient()
    await client.createIfNotExists()
  },
}
