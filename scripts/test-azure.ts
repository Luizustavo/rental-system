#!/usr/bin/env tsx

/**
 * Script para testar conexão com Azure Storage
 * 
 * Este script testa:
 * 1. Conexão com Azure Blob Storage
 * 2. Criação/acesso ao container
 * 3. Conexão com Azure Table Storage
 * 4. Criação/acesso às tabelas
 * 
 * Execute com: pnpm run test:azure
 */

import { BlobServiceClient } from "@azure/storage-blob"
import { TableClient, AzureNamedKeyCredential } from "@azure/data-tables"
import { readFileSync } from "fs"
import { join } from "path"

// Carregar variáveis de ambiente do .env.local
function loadEnvFile() {
  try {
    const envPath = join(process.cwd(), ".env.local")
    const envFile = readFileSync(envPath, "utf-8")
    const envVars: Record<string, string> = {}
    
    envFile.split("\n").forEach((line) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("#")) return
      
      const [key, ...valueParts] = trimmed.split("=")
      if (key) {
        envVars[key.trim()] = valueParts.join("=").trim()
      }
    })
    
    return envVars
  } catch (error) {
    console.error("❌ Erro ao carregar arquivo .env.local:", error)
    return {}
  }
}

const env = loadEnvFile()
const ACCOUNT_NAME = env.AZURE_STORAGE_ACCOUNT_NAME || ""
const ACCOUNT_KEY = env.AZURE_STORAGE_ACCOUNT_KEY || ""
const CONNECTION_STRING = env.AZURE_STORAGE_CONNECTION_STRING || ""
const CONTAINER_NAME = env.AZURE_BLOB_CONTAINER_NAME || "luiz-gustavo"

console.log("\n🔍 Testando Conexão com Azure Storage...\n")
console.log("=" .repeat(60))

// Teste 1: Verificar variáveis de ambiente
console.log("\n📋 PASSO 1: Verificando variáveis de ambiente...")
console.log("-" .repeat(60))

if (!CONNECTION_STRING && (!ACCOUNT_NAME || !ACCOUNT_KEY)) {
  console.error("❌ ERRO: Credenciais do Azure não encontradas no .env.local")
  console.error("\n   Por favor, certifique-se de que o arquivo .env.local existe")
  console.error("   e contém AZURE_STORAGE_CONNECTION_STRING\n")
  process.exit(1)
}

console.log("✅ Variáveis de ambiente carregadas com sucesso!")
console.log(`   📦 Account Name: ${ACCOUNT_NAME}`)
console.log(`   🔗 Connection String: ${CONNECTION_STRING ? "✓ Configurada" : "✗ Não configurada"}`)
console.log(`   🔑 Account Key: ${ACCOUNT_KEY ? "✓ Configurada (oculta)" : "✗ Não configurada"}`)
console.log(`   📁 Container Name: ${CONTAINER_NAME}`)

// Teste 2: Testar Blob Storage
async function testBlobStorage() {
  console.log("\n📦 PASSO 2: Testando Blob Storage (armazenamento de imagens)...")
  console.log("-" .repeat(60))
  
  try {
    const blobServiceClient = BlobServiceClient.fromConnectionString(CONNECTION_STRING)
    
    // Verificar propriedades da conta
    const properties = await blobServiceClient.getProperties()
    console.log("✅ Conexão com Blob Storage estabelecida!")
    console.log(`   📊 Status: Ativo`)
    
    // Testar acesso ao container
    console.log(`\n📂 Verificando container '${CONTAINER_NAME}'...`)
    const containerClient = blobServiceClient.getContainerClient(CONTAINER_NAME)
    
    try {
      const exists = await containerClient.exists()
      
      if (exists) {
        console.log(`✅ Container '${CONTAINER_NAME}' já existe`)
        const containerProps = await containerClient.getProperties()
        console.log(`   🔓 Acesso público: ${containerProps.blobPublicAccess || "Privado"}`)
      } else {
        console.log(`⚠️  Container '${CONTAINER_NAME}' não existe`)
        console.log(`   📝 Criando container...`)
        
        await containerClient.create({
          access: "blob", // Acesso público para leitura de blobs
        })
        
        console.log(`✅ Container '${CONTAINER_NAME}' criado com sucesso!`)
        console.log(`   🔓 Acesso público: Habilitado para blobs`)
      }
    } catch (error: any) {
      if (error.statusCode === 409) {
        console.log(`✅ Container '${CONTAINER_NAME}' já existe`)
      } else {
        throw error
      }
    }
    
    return true
  } catch (error: any) {
    console.error("❌ ERRO ao testar Blob Storage:")
    console.error(`   Mensagem: ${error.message}`)
    console.error(`   Código: ${error.statusCode || "Desconhecido"}`)
    return false
  }
}

// Teste 3: Testar Table Storage
async function testTableStorage() {
  console.log("\n📊 PASSO 3: Testando Table Storage (banco de dados)...")
  console.log("-" .repeat(60))
  
  const tables = [
    { name: "vehicles", desc: "Dados dos veículos" },
    { name: "customers", desc: "Dados dos clientes" },
    { name: "rentals", desc: "Registros de aluguéis" }
  ]
  
  let allSuccess = true
  
  for (const table of tables) {
    try {
      console.log(`\n🔍 Verificando tabela '${table.name}' (${table.desc})...`)
      
      const credential = new AzureNamedKeyCredential(ACCOUNT_NAME, ACCOUNT_KEY)
      const tableClient = new TableClient(
        `https://${ACCOUNT_NAME}.table.core.windows.net`,
        table.name,
        credential
      )

      try {
        await tableClient.createTable()
        console.log(`✅ Tabela '${table.name}' criada com sucesso!`)
      } catch (error: any) {
        if (error.statusCode === 409) {
          console.log(`✅ Tabela '${table.name}' já existe`)
        } else {
          throw error
        }
      }

      // Testar consulta na tabela
      const entities = tableClient.listEntities({ 
        queryOptions: { 
          filter: `PartitionKey eq '${table.name.toUpperCase().slice(0, -1)}'` 
        } 
      })
      
      let count = 0
      for await (const entity of entities) {
        count++
        if (count >= 5) break // Limitar para não processar muitos registros
      }
      
      console.log(`   📈 Registros encontrados: ${count}`)
      
    } catch (error: any) {
      console.error(`❌ ERRO na tabela '${table.name}':`)
      console.error(`   Mensagem: ${error.message}`)
      allSuccess = false
    }
  }
  
  return allSuccess
}

// Executar todos os testes
async function runAllTests() {
  console.log("=" .repeat(60))
  console.log("🚀 INICIANDO TESTES DE CONEXÃO COM AZURE STORAGE")
  console.log("=" .repeat(60))
  
  const blobSuccess = await testBlobStorage()
  const tableSuccess = await testTableStorage()

  // Resumo final
  console.log("\n" + "=" .repeat(60))
  console.log("📊 RESUMO DOS TESTES")
  console.log("=" .repeat(60))
  console.log(`\n🔹 Blob Storage (imagens):     ${blobSuccess ? "✅ APROVADO" : "❌ FALHOU"}`)
  console.log(`🔹 Table Storage (dados):      ${tableSuccess ? "✅ APROVADO" : "❌ FALHOU"}`)
  console.log("\n" + "=" .repeat(60))

  if (blobSuccess && tableSuccess) {
    console.log("\n🎉 SUCESSO! Azure Storage configurado corretamente!\n")
    console.log("✨ Próximos passos:")
    console.log("   1️⃣  Execute: pnpm dev")
    console.log("   2️⃣  Acesse: http://localhost:3000")
    console.log("   3️⃣  Comece a usar o sistema!\n")
    console.log("📚 Para mais informações, consulte:")
    console.log("   • README_AZURE.md - Guia rápido")
    console.log("   • AZURE_SETUP.md - Documentação completa\n")
  } else {
    console.log("\n⚠️  ATENÇÃO: Alguns testes falharam.\n")
    console.log("🔧 Soluções sugeridas:")
    console.log("   1. Verifique o arquivo .env.local")
    console.log("   2. Confirme que as credenciais estão corretas")
    console.log("   3. Verifique se o SAS Token não expirou (válido até 07/11/2025)")
    console.log("   4. Reinicie o terminal e tente novamente\n")
    process.exit(1)
  }
}

// Executar
runAllTests().catch((error) => {
  console.error("\n💥 ERRO INESPERADO:", error)
  console.error("\n🆘 Stack trace:", error.stack)
  process.exit(1)
})
