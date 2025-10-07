# 🚗 Sistema de Aluguel de Veículos

Sistema completo de gerenciamento de aluguel de veículos construído com **Next.js 15**, **TypeScript** e **Azure Storage**.

## ✨ Características

- 🚗 **Gestão de Veículos** - CRUD completo com upload de imagens
- 👥 **Gestão de Clientes** - Cadastro e histórico completo
- 📋 **Gestão de Aluguéis** - Controle de reservas e status
- 🖼️ **Upload de Imagens** - Armazenamento no Azure Blob Storage
- 💾 **Banco de Dados** - Azure Table Storage (NoSQL)
- 🎨 **Interface Moderna** - shadcn/ui components
- 🌓 **Dark Mode** - Tema claro e escuro
- 📱 **Responsivo** - Design adaptável para todos os dispositivos

## 🏗️ Tecnologias

- **Framework**: Next.js 15 (App Router)
- **Linguagem**: TypeScript
- **UI**: Tailwind CSS + shadcn/ui
- **Cloud Storage**: Azure Blob Storage
- **Database**: Azure Table Storage
- **Validação**: Zod + React Hook Form
- **Gerenciamento de Estado**: SWR

## 📦 Pré-requisitos

- Node.js 18+ 
- pnpm (recomendado) ou npm
- Conta Azure com Storage Account configurada

## 🚀 Instalação e Configuração

### 1. Clonar o Repositório
```bash
git clone <seu-repositorio>
cd rental-system
```

### 2. Instalar Dependências
```bash
pnpm install
```

### 3. Configurar Azure Storage

Suas credenciais já estão configuradas no arquivo `.env.local`:

```bash
AZURE_STORAGE_ACCOUNT_NAME=stop1cn2
AZURE_STORAGE_ACCOUNT_KEY=<sua-chave>
AZURE_STORAGE_CONNECTION_STRING=<sua-connection-string>
AZURE_BLOB_CONTAINER_NAME=vehicle-images
```

### 4. Testar Conexão Azure
```bash
pnpm run test:azure
```

Este comando irá:
- ✅ Validar credenciais
- ✅ Conectar ao Azure Storage
- ✅ Criar container `vehicle-images`
- ✅ Criar tabelas `vehicles`, `customers`, `rentals`

### 5. Iniciar o Servidor
```bash
pnpm dev
```

Acesse: **http://localhost:3000**

## 📁 Estrutura do Projeto

```
rental-system/
├── app/                      # Next.js App Router
│   ├── admin/               # Páginas administrativas
│   │   ├── vehicles/        # Gestão de veículos
│   │   ├── customers/       # Gestão de clientes
│   │   └── rentals/         # Gestão de aluguéis
│   ├── customer/            # Área do cliente
│   └── api/                 # API Routes
│       ├── vehicles/        # Endpoints de veículos
│       ├── customers/       # Endpoints de clientes
│       └── rentals/         # Endpoints de aluguéis
├── components/              # Componentes React
│   ├── ui/                  # Componentes shadcn/ui
│   ├── vehicles/            # Componentes de veículos
│   ├── customers/           # Componentes de clientes
│   └── rentals/             # Componentes de aluguéis
├── lib/                     # Bibliotecas e utilitários
│   ├── azure/               # Integração Azure
│   │   ├── config.ts        # Configuração
│   │   ├── blob-storage.ts  # Blob Storage
│   │   └── table-storage.ts # Table Storage
│   └── utils/               # Funções utilitárias
├── hooks/                   # React Hooks customizados
├── scripts/                 # Scripts utilitários
│   └── test-azure.ts        # Teste de conexão Azure
└── public/                  # Arquivos estáticos

```

## 🗄️ Estrutura do Azure Storage

### Blob Storage - Container: `vehicle-images`
```
vehicle-images/
  ├── vehicle_abc123/
  │   ├── 1234567890.jpg
  │   └── 1234567891.jpg
  └── vehicle_xyz789/
      └── 1234567892.jpg
```

### Table Storage - 3 Tabelas

**1. vehicles**
- Marca, modelo, ano
- Categoria, transmissão, combustível
- Valor da diária
- Status de disponibilidade
- URLs das imagens

**2. customers**
- Nome, email, telefone
- CPF, CNH
- Endereço
- Histórico

**3. rentals**
- ID do cliente e veículo
- Datas de início e fim
- Valor total
- Status do aluguel

## 📡 API Endpoints

### Veículos
```
GET    /api/vehicles              # Listar todos os veículos
GET    /api/vehicles?available=true&category=sedan  # Filtrar
POST   /api/vehicles              # Criar veículo
GET    /api/vehicles/[id]         # Buscar por ID
PUT    /api/vehicles/[id]         # Atualizar
DELETE /api/vehicles/[id]         # Deletar
POST   /api/vehicles/upload-image # Upload de imagem
```

### Clientes
```
GET    /api/customers             # Listar todos os clientes
POST   /api/customers             # Criar cliente
GET    /api/customers/[id]        # Buscar por ID
PUT    /api/customers/[id]        # Atualizar
DELETE /api/customers/[id]        # Deletar
```

### Aluguéis
```
GET    /api/rentals               # Listar todos os aluguéis
GET    /api/rentals?customerId=123&status=active  # Filtrar
POST   /api/rentals               # Criar aluguel
GET    /api/rentals/[id]          # Buscar por ID
PUT    /api/rentals/[id]          # Atualizar
DELETE /api/rentals/[id]          # Deletar
```

## 🧪 Exemplos de Uso

### Criar um Veículo
```bash
curl -X POST http://localhost:3000/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "brand": "Toyota",
    "model": "Corolla",
    "year": 2023,
    "licensePlate": "ABC-1234",
    "dailyRate": 150.00,
    "category": "sedan",
    "transmission": "automatic",
    "fuelType": "flex",
    "seats": 5,
    "available": true,
    "description": "Veículo em ótimo estado"
  }'
```

### Upload de Imagem
```bash
curl -X POST http://localhost:3000/api/vehicles/upload-image \
  -F "file=@/path/to/image.jpg" \
  -F "vehicleId=vehicle_123"
```

### Criar um Aluguel
```bash
curl -X POST http://localhost:3000/api/rentals \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "customer_123",
    "vehicleId": "vehicle_456",
    "startDate": "2025-10-10",
    "endDate": "2025-10-15",
    "totalAmount": 750.00,
    "status": "active"
  }'
```

## 🛠️ Scripts Disponíveis

```bash
pnpm dev           # Iniciar servidor de desenvolvimento
pnpm build         # Build para produção
pnpm start         # Iniciar servidor de produção
pnpm lint          # Verificar código com ESLint
pnpm run test:azure  # Testar conexão com Azure
```

## 📚 Documentação Adicional

- **QUICK_START.md** - Guia de início rápido
- **README_AZURE.md** - Documentação detalhada do Azure
- **AZURE_SETUP.md** - Configuração completa do Azure
- **CONFIGURACAO_COMPLETA.md** - Visão geral da configuração

## 🔐 Segurança

- ✅ Credenciais armazenadas em `.env.local` (não commitado)
- ✅ `.gitignore` configurado corretamente
- ✅ SAS Token com data de expiração (07/11/2025)
- ✅ Validação de dados com Zod
- ⚠️ **Importante**: Renovar o SAS Token antes da expiração

## 🎨 Páginas e Rotas

### Admin
- `/admin` - Dashboard administrativo
- `/admin/vehicles` - Gestão de veículos
- `/admin/customers` - Gestão de clientes
- `/admin/rentals` - Gestão de aluguéis
- `/admin/settings` - Configurações

### Cliente
- `/customer` - Área do cliente
- `/customer/my-rentals` - Meus aluguéis
- `/customer/profile` - Perfil

## 🐛 Troubleshooting

### Erro de Conexão Azure
```bash
# 1. Verifique as credenciais
cat .env.local

# 2. Teste a conexão
pnpm run test:azure

# 3. Reinicie o servidor
pnpm dev
```

### Container não encontrado
```bash
# Execute o script de inicialização
pnpm run test:azure
```

### SAS Token Expirado
1. Acesse o Azure Portal
2. Navegue até a Storage Account (stop1cn2)
3. Gere um novo SAS Token
4. Atualize `.env.local`

## 📊 Status do Projeto

- ✅ Backend API completo
- ✅ Frontend administrativo
- ✅ Frontend do cliente
- ✅ Integração com Azure Storage
- ✅ Upload de imagens
- ✅ CRUD completo
- ✅ Validação de formulários
- ✅ Design responsivo

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT.

## 👨‍💻 Autor

Desenvolvido com ❤️ usando Next.js 15 e Azure Storage

## 🆘 Suporte

Para problemas ou dúvidas:
1. Consulte a documentação em `docs/`
2. Execute `pnpm run test:azure` para diagnóstico
3. Verifique os logs do console
4. Revise o arquivo `.env.local`

---

**Versão**: 1.0.0  
**Última atualização**: Outubro 2025  
**Status**: ✅ Produção
