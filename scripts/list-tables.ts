/**
 * Script para listar tables do Azure
 * Execute: pnpm tsx scripts/list-tables.ts
 */

import { TableServiceClient } from "@azure/data-tables";
import { readFileSync } from "fs";
import { resolve } from "path";

// Carregar variáveis de ambiente manualmente
const envPath = resolve(__dirname, "../.env.local");
const envContent = readFileSync(envPath, "utf-8");
envContent.split("\n").forEach((line) => {
  const [key, ...values] = line.split("=");
  if (key && values.length > 0) {
    process.env[key.trim()] = values.join("=").trim();
  }
});

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;

if (!connectionString) {
  console.error("❌ AZURE_STORAGE_CONNECTION_STRING não encontrada");
  process.exit(1);
}

async function listTables() {
  console.log("📋 Tables existentes no Azure Storage Account:\n");

  const serviceClient =
    TableServiceClient.fromConnectionString(connectionString!);
  const tables = serviceClient.listTables();

  for await (const table of tables) {
    console.log("   ✅", table.name);
  }

  console.log("\n✨ Listagem concluída!");
}

listTables().catch((error) => {
  console.error("❌ Erro:", error);
  process.exit(1);
});
