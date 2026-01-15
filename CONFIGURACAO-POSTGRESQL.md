# Configuração do PostgreSQL com Docker

Guia completo para instalar e configurar o PostgreSQL usando Docker.

---

## 📋 Pré-requisitos

- **Docker Desktop** instalado no Windows
  - Baixar: https://www.docker.com/products/docker-desktop/
  - Se não tiver Docker instalado, veja a seção "Instalação do Docker" abaixo

---

## 🚀 Método 1: Docker Compose (Recomendado)

Este é o método mais fácil e recomendado. O Docker Compose gerencia tudo automaticamente.

### Passo 1: Criar arquivo `docker-compose.yml`

Crie um arquivo `docker-compose.yml` na raiz do projeto com o seguinte conteúdo:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: help-desk-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: help_desk_ai
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Passo 2: Iniciar o contêiner

No PowerShell, na pasta do projeto, execute:

```powershell
docker-compose up -d
```

O parâmetro `-d` inicia o contêiner em modo "detached" (em segundo plano).

### Passo 3: Verificar se está rodando

```powershell
docker ps
```

Você deve ver o contêiner `help-desk-postgres` na lista.

### Passo 4: Configurar a variável DATABASE_URL

No arquivo `.env` (crie se não existir), adicione:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/help_desk_ai
```

### Passo 5: Aplicar as migrações do banco

```powershell
npm run db:push
```

---

## 🐳 Método 2: Docker Run (Comandos manuais)

Se preferir usar comandos Docker diretamente:

### Passo 1: Baixar a imagem do PostgreSQL

```powershell
docker pull postgres:16-alpine
```

### Passo 2: Criar e iniciar o contêiner

```powershell
docker run --name help-desk-postgres `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=help_desk_ai `
  -p 5432:5432 `
  -d `
  postgres:16-alpine
```

**Explicação dos parâmetros:**
- `--name help-desk-postgres`: Nome do contêiner
- `-e POSTGRES_USER=postgres`: Usuário do banco
- `-e POSTGRES_PASSWORD=postgres`: Senha do banco
- `-e POSTGRES_DB=help_desk_ai`: Nome do banco de dados
- `-p 5432:5432`: Mapeia a porta 5432 do contêiner para a porta 5432 do host
- `-d`: Executa em segundo plano
- `postgres:16-alpine`: Imagem do PostgreSQL

### Passo 3: Verificar se está rodando

```powershell
docker ps
```

### Passo 4: Configurar DATABASE_URL

No arquivo `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/help_desk_ai
```

### Passo 5: Aplicar as migrações

```powershell
npm run db:push
```

---

## 🔧 Comandos Úteis do Docker

### Ver logs do contêiner
```powershell
docker logs help-desk-postgres
```

### Ver logs em tempo real
```powershell
docker logs -f help-desk-postgres
```

### Parar o contêiner
```powershell
docker stop help-desk-postgres
```

### Iniciar o contêiner novamente
```powershell
docker start help-desk-postgres
```

### Reiniciar o contêiner
```powershell
docker restart help-desk-postgres
```

### Remover o contêiner (CUIDADO: apaga os dados)
```powershell
docker stop help-desk-postgres
docker rm help-desk-postgres
```

### Conectar ao banco via linha de comando
```powershell
docker exec -it help-desk-postgres psql -U postgres -d help_desk_ai
```

### Listar bancos de dados
```powershell
docker exec -it help-desk-postgres psql -U postgres -c "\l"
```

### Listar tabelas
```powershell
docker exec -it help-desk-postgres psql -U postgres -d help_desk_ai -c "\dt"
```

---

## 📝 Configuração com Docker Compose

### Comandos do Docker Compose

#### Iniciar os serviços
```powershell
docker-compose up -d
```

#### Parar os serviços
```powershell
docker-compose stop
```

#### Parar e remover os contêineres
```powershell
docker-compose down
```

#### Parar e remover contêineres + volumes (APAGA OS DADOS)
```powershell
docker-compose down -v
```

#### Ver logs
```powershell
docker-compose logs -f postgres
```

#### Reiniciar o serviço
```powershell
docker-compose restart postgres
```

---

## 🔒 Configuração Segura (Produção)

Para produção, use senhas mais seguras:

### Docker Compose com senha segura

Crie um arquivo `.env` na mesma pasta do `docker-compose.yml`:

**.env (para Docker Compose):**
```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=senha_super_segura_aqui
POSTGRES_DB=help_desk_ai
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: help-desk-postgres
    restart: unless-stopped
    env_file:
      - .env
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**Importante:** Adicione `.env` ao `.gitignore` para não commitar senhas!

---

## 🛠️ Instalação do Docker Desktop (se necessário)

### Passo 1: Baixar Docker Desktop
- Acesse: https://www.docker.com/products/docker-desktop/
- Clique em "Download for Windows"
- Baixe o instalador `.exe`

### Passo 2: Instalar
- Execute o instalador
- Marque "Use WSL 2 instead of Hyper-V" (recomendado no Windows 10/11)
- Siga o assistente de instalação
- Reinicie o computador quando solicitado

### Passo 3: Iniciar Docker Desktop
- Procure "Docker Desktop" no menu Iniciar
- Aguarde o Docker inicializar (ícone da baleia na bandeja do sistema)

### Passo 4: Verificar instalação
```powershell
docker --version
docker-compose --version
```

Ambos devem retornar números de versão.

---

## ✅ Checklist de Configuração

- [ ] Docker Desktop instalado e rodando
- [ ] Arquivo `docker-compose.yml` criado (ou comando docker run executado)
- [ ] Contêiner PostgreSQL rodando (`docker ps`)
- [ ] Arquivo `.env` configurado com `DATABASE_URL`
- [ ] Migrações aplicadas (`npm run db:push`)
- [ ] Banco de dados funcionando

---

## 🔍 Solução de Problemas

### Erro: "port is already allocated"
A porta 5432 já está em uso. Você pode:
1. Parar o serviço PostgreSQL local (se tiver instalado)
2. Ou mudar a porta no `docker-compose.yml`:
   ```yaml
   ports:
     - "5433:5432"  # Usa porta 5433 no host
   ```
   E atualizar o `.env`:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5433/help_desk_ai
   ```

### Erro: "Cannot connect to Docker daemon"
- Verifique se o Docker Desktop está rodando
- Reinicie o Docker Desktop
- Certifique-se de que o WSL 2 está instalado (Windows)

### Erro: "container name already exists"
Remova o contêiner existente:
```powershell
docker rm -f help-desk-postgres
```

### Erro de conexão com o banco
- Verifique se o contêiner está rodando: `docker ps`
- Verifique os logs: `docker logs help-desk-postgres`
- Verifique se a `DATABASE_URL` está correta no `.env`
- Certifique-se de que a porta está correta

### Verificar se o PostgreSQL está aceitando conexões
```powershell
docker exec -it help-desk-postgres psql -U postgres -c "SELECT version();"
```

---

## 📚 Referências

- **PostgreSQL Docker Hub:** https://hub.docker.com/_/postgres
- **Docker Documentation:** https://docs.docker.com/
- **Docker Compose Documentation:** https://docs.docker.com/compose/

---

## 🎯 Próximos Passos

Após configurar o PostgreSQL:

1. Configure as outras variáveis de ambiente no `.env` (veja README.md)
2. Execute `npm run db:push` para criar as tabelas
3. Inicie o projeto com `npm run dev`
