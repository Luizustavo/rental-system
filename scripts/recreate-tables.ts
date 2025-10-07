/**
 * Script para recriar as tables do Azure com o prefixo luiz-gustavo
 * Execute: pnpm tsx scripts/recreate-tables.ts
 */

import { TableClient } from "@azure/data-tables";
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
  console.error("❌ AZURE_STORAGE_CONNECTION_STRING não encontrada no .env.local");
  process.exit(1);
}

const newTables = [
  "luizgustavovehicles",
  "luizgustavocustomers",
  "luizgustavorentals",
];

const oldTables = ["vehicles", "customers", "rentals"];

async function recreateTables() {
  console.log("🔄 Iniciando recriação das tables...\n");

  // 1. Excluir tables antigas (se existirem)
  console.log("📋 Verificando tables antigas...");
  for (const tableName of oldTables) {
    try {
      const client = TableClient.fromConnectionString(
        connectionString!,
        tableName
      );
      await client.deleteTable();
      console.log(`✅ Table antiga '${tableName}' excluída`);
    } catch (error: any) {
      if (error.statusCode === 404) {
        console.log(`ℹ️  Table '${tableName}' não existe`);
      } else {
        console.log(`⚠️  Erro ao excluir '${tableName}': ${error.message}`);
      }
    }
  }

  console.log("\n📋 Criando novas tables com prefixo...");

  // 2. Criar novas tables
  for (const tableName of newTables) {
    try {
      const client = TableClient.fromConnectionString(
        connectionString!,
        tableName
      );
      await client.createTable();
      console.log(`✅ Table '${tableName}' criada com sucesso`);
    } catch (error: any) {
      if (error.statusCode === 409) {
        console.log(`ℹ️  Table '${tableName}' já existe`);
      } else {
        console.error(`❌ Erro ao criar '${tableName}': ${error.message}`);
      }
    }
  }

  console.log("\n✨ Processo concluído!");
  console.log("\n📊 Tables atualizadas:");
  newTables.forEach((table) => console.log(`   - ${table}`));
}

recreateTables().catch((error) => {
  console.error("❌ Erro fatal:", error);
  process.exit(1);
});
