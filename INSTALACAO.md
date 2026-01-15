# Guia de Instalação - Help Desk AI

## ⚠️ PROBLEMA ATUAL

O Node.js não está instalado no seu sistema. Você precisa instalá-lo primeiro para continuar.

---

## 📥 Passo 1: Instalar o Node.js

### Opção A: Download Direto (Recomendado)

1. **Acesse o site oficial:**
   - Abra seu navegador e vá para: **https://nodejs.org/**
   
2. **Baixe a versão LTS:**
   - Clique no botão verde grande "LTS" (Long Term Support)
   - Isso baixará um arquivo `.msi` (ex: `node-v20.x.x-x64.msi`)

3. **Execute o instalador:**
   - Clique duas vezes no arquivo baixado
   - Clique em "Next" nas telas iniciais
   - **IMPORTANTE:** Na tela de "Custom Setup", certifique-se de que a opção **"Add to PATH"** está marcada
   - Continue clicando em "Next" e depois em "Install"
   - Aguarde a instalação concluir

4. **Finalize:**
   - Clique em "Finish" quando a instalação terminar

### Opção B: Usando Chocolatey (se você já tem Chocolatey instalado)

```powershell
choco install nodejs-lts
```

---

## ✅ Passo 2: Verificar a Instalação

1. **Feche completamente o PowerShell/Terminal atual**
   - Isso é importante para recarregar as variáveis de ambiente

2. **Abra um NOVO PowerShell/Terminal**

3. **Execute os comandos:**
   ```powershell
   node --version
   npm --version
   ```

4. **Resultado esperado:**
   ```
   v20.x.x
   10.x.x
   ```
   (Os números podem ser diferentes, mas devem aparecer versões)

---

## 🚀 Passo 3: Após Instalar o Node.js

Depois que o Node.js estiver instalado e funcionando, volte para o projeto e execute:

```powershell
# Navegue até a pasta do projeto (se ainda não estiver)
cd C:\Users\aripoa.ferreira\Downloads\Help-Desk-AI\Help-Desk-AI

# Instale as dependências do projeto
npm install
```

---

## ❓ Solução de Problemas

### "npm ainda não é reconhecido após a instalação"

**Solução:**
1. Feche TODAS as janelas do PowerShell/Terminal
2. Reinicie o computador (ou pelo menos reinicie o PowerShell como Administrador)
3. Tente novamente

### "Como verificar se o Node.js foi instalado corretamente?"

Execute no PowerShell:
```powershell
Get-Command node
Get-Command npm
```

Se retornar caminhos, está instalado. Se não retornar nada, não está no PATH.

### "Posso usar outra ferramenta além do Node.js?"

Não. Este projeto requer Node.js e npm. Eles são essenciais para funcionar.

---

## 📋 Checklist

- [ ] Node.js baixado do site oficial
- [ ] Node.js instalado com sucesso
- [ ] PowerShell/Terminal fechado e reaberto
- [ ] `node --version` funciona
- [ ] `npm --version` funciona
- [ ] Pronto para executar `npm install` no projeto

---

## 🔗 Links Úteis

- **Node.js Official:** https://nodejs.org/
- **Documentação Node.js:** https://nodejs.org/docs/
- **npm Documentation:** https://docs.npmjs.com/

---

**Após completar a instalação do Node.js, volte para o README.md principal para continuar com a configuração do projeto!**
