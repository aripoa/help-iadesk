# Help Desk AI

Sistema de Service Desk com IA integrada.

> ⚠️ **Não tem Node.js instalado?** Veja o guia completo em [INSTALACAO.md](./INSTALACAO.md)

## Pré-requisitos

- **Node.js** (versão 18 ou superior) - [Baixar Node.js](https://nodejs.org/)
- **PostgreSQL** (banco de dados)
  - 🐳 **Recomendado:** Use Docker - Veja o guia em [CONFIGURACAO-POSTGRESQL-DOCKER.md](./CONFIGURACAO-POSTGRESQL-DOCKER.md)
  - Ou instale PostgreSQL localmente
- **npm** (vem junto com o Node.js)

### Instalação do Node.js no Windows

1. **Baixe o Node.js:**
   - Acesse: https://nodejs.org/
   - Baixe a versão LTS (Long Term Support) recomendada
   - Escolha o instalador Windows (.msi)

2. **Execute o instalador:**
   - Clique duas vezes no arquivo .msi baixado
   - Siga o assistente de instalação
   - **IMPORTANTE:** Marque a opção "Add to PATH" (adicionar ao PATH)
   - Clique em "Install" e aguarde a conclusão

3. **Verifique a instalação:**
   - Feche e reabra o PowerShell/Terminal
   - Execute os comandos:
     ```powershell
     node --version
     npm --version
     ```
   - Ambos devem retornar números de versão

**Nota:** Se os comandos não funcionarem após a instalação, você precisará fechar e reabrir o PowerShell/Terminal para que as alterações no PATH tenham efeito.

## Configuração Inicial

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
# Banco de Dados (OBRIGATÓRIO)
DATABASE_URL=postgresql://usuario:senha@localhost:5432/nome_do_banco

# Segurança (OBRIGATÓRIO)
SESSION_SECRET=sua-chave-secreta-aqui-gerar-uma-string-aleatoria-longa

# Porta do Servidor (Opcional - padrão: 5000)
PORT=5000

# Ambiente (Opcional - padrão: development)
NODE_ENV=development

# OpenAI API (Opcional - para funcionalidades de IA)
AI_INTEGRATIONS_OPENAI_API_KEY=sua-chave-api-openai
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
```

**Importante:**
- `DATABASE_URL`: String de conexão do PostgreSQL. Formato: `postgresql://usuario:senha@host:porta/database`
- `SESSION_SECRET`: Gere uma string aleatória segura (ex: use `openssl rand -base64 32` no terminal)

### 3. Configurar o Banco de Dados

> 🐳 **Recomendado: PostgreSQL com Docker** - Veja o guia completo em [CONFIGURACAO-POSTGRESQL-DOCKER.md](./CONFIGURACAO-POSTGRESQL-DOCKER.md)

#### Opção A: Usando Docker (Recomendado)

1. **Instale o Docker Desktop** (se ainda não tiver):
   - Baixe: https://www.docker.com/products/docker-desktop/
   - Veja instruções detalhadas em [CONFIGURACAO-POSTGRESQL-DOCKER.md](./CONFIGURACAO-POSTGRESQL-DOCKER.md)

2. **Inicie o PostgreSQL com Docker Compose:**
   ```powershell
   docker-compose up -d
   ```

3. **Configure a `DATABASE_URL` no arquivo `.env`:**
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/help_desk_ai
   ```

#### Opção B: Usando PostgreSQL Local (Instalação tradicional)

1. Instale o PostgreSQL se ainda não tiver
2. Crie um banco de dados:
   ```sql
   CREATE DATABASE help_desk_ai;
   ```
3. Configure a `DATABASE_URL` no arquivo `.env`

#### Opção C: Usando PostgreSQL Online (Cloud)

Você pode usar serviços como:
- [Supabase](https://supabase.com) (gratuito)
- [Neon](https://neon.tech) (gratuito)
- [Railway](https://railway.app) (tem plano gratuito)
- [ElephantSQL](https://www.elephantsql.com) (tem plano gratuito)

Copie a string de conexão fornecida pelo serviço para a variável `DATABASE_URL`.

### 4. Executar Migrações do Banco de Dados

Após configurar o banco de dados, execute as migrações:

```bash
npm run db:push
```

Este comando criará todas as tabelas necessárias no banco de dados.

## Como Iniciar o Projeto

### Modo Desenvolvimento (Development)

**No Windows (PowerShell):**
```powershell
$env:NODE_ENV="development"; npm run dev
```

**No Windows (CMD):**
```cmd
set NODE_ENV=development && npm run dev
```

**No Linux/Mac:**
```bash
npm run dev
```

O servidor estará disponível em: `http://localhost:5000` (ou na porta especificada na variável PORT)

### Modo Produção

1. Construir o projeto:
   ```bash
   npm run build
   ```

2. Iniciar o servidor:
   ```bash
   npm start
   ```

## Estrutura do Projeto

```
Help-Desk-AI/
├── client/          # Frontend (React + TypeScript + Vite)
├── server/          # Backend (Express + TypeScript)
├── shared/          # Código compartilhado entre client e server
├── script/          # Scripts de build
└── package.json     # Dependências e scripts
```

## Scripts Disponíveis

- `npm run dev` - Inicia o servidor em modo desenvolvimento
- `npm run build` - Constrói o projeto para produção
- `npm start` - Inicia o servidor em modo produção (após build)
- `npm run check` - Verifica erros de TypeScript
- `npm run db:push` - Aplica migrações do banco de dados

## Solução de Problemas

### Erro: "DATABASE_URL must be set"
- Certifique-se de que o arquivo `.env` existe e contém a variável `DATABASE_URL`

### Erro: "NODE_ENV is not recognized"
- No Windows, use os comandos específicos mencionados acima ou instale `cross-env`:
  ```bash
  npm install --save-dev cross-env
  ```
  E modifique o script no `package.json` para usar `cross-env`

### Erro de conexão com o banco de dados
- Verifique se o PostgreSQL está rodando
- Confirme que a string de conexão `DATABASE_URL` está correta
- Teste a conexão usando uma ferramenta como `psql` ou DBeaver

### Porta já em uso
- Altere a porta no arquivo `.env` (variável `PORT`)
- Ou feche o processo que está usando a porta 5000

## Desenvolvimento

O projeto usa:
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Backend**: Express, TypeScript, Drizzle ORM
- **Banco de Dados**: PostgreSQL
- **Autenticação**: Passport.js (com integração Replit opcional)
