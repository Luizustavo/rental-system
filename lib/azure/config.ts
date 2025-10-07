// Azure Storage configuration

export const azureConfig = {
  storage: {
    accountName: process.env.AZURE_STORAGE_ACCOUNT_NAME || "",
    accountKey: process.env.AZURE_STORAGE_ACCOUNT_KEY || "",
    connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING || "",
  },
  blob: {
    containerName: "luiz-gustavo",
  },
  table: {
    vehiclesTable: "luizgustavovehicles",
    customersTable: "luizgustavocustomers",
    rentalsTable: "luizgustavorentals",
  },
}

export function validateAzureConfig() {
  const { storage } = azureConfig

  if (!storage.connectionString && (!storage.accountName || !storage.accountKey)) {
    throw new Error(
      "Azure Storage configuration is missing. Please set AZURE_STORAGE_CONNECTION_STRING or both AZURE_STORAGE_ACCOUNT_NAME and AZURE_STORAGE_ACCOUNT_KEY environment variables.",
    )
  }

  return true
}
