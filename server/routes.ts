import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getGLPIClient } from "./glpi/client";
import { mapGLPITicketsToTickets, mapGLPITicketToTicket, mapGLPIFollowupsToMessages } from "./glpi/mapper";

const getOpenAI = () => {
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!apiKey || apiKey === "sk-dummy-key-for-development") {
    return null;
  }
  return new OpenAI({
    apiKey,
    baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  });
};

const getGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GEMINL_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Integrations
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Tickets
  app.get(api.tickets.list.path, async (req, res) => {
    try {
      // Busca tickets do GLPI
      const glpiClient = getGLPIClient();
      
      // Extrai parâmetros de paginação da query string
      const queryParams = req.query as any;
      const range = queryParams?.range as string | undefined;
      const order = queryParams?.order as string | undefined;
      
      const glpiTickets = await glpiClient.getTickets(range, order);
      
      // Mapeia para o formato do sistema
      let tickets = mapGLPITicketsToTickets(glpiTickets);
      
      // Aplica filtros se fornecidos
      const filters = req.query as any;
      if (filters?.status) {
        tickets = tickets.filter(t => t.status === filters.status);
      }
      if (filters?.priority) {
        tickets = tickets.filter(t => t.priority === filters.priority);
      }
      if (filters?.assignedToId) {
        tickets = tickets.filter(t => t.assignedToId === filters.assignedToId);
      }
      
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching tickets from GLPI:", error);
      // Em caso de erro, retorna array vazio ou pode retornar erro
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch tickets from GLPI" 
      });
    }
  });

  app.post(api.tickets.create.path, async (req, res) => {
    try {
      const input = api.tickets.create.input.parse(req.body);
      const ticket = await storage.createTicket(input);
      res.status(201).json(ticket);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.tickets.get.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      
      // Busca ticket do GLPI
      const glpiClient = getGLPIClient();
      const glpiTicket = await glpiClient.getTicket(id);
      
      // Mapeia para o formato do sistema
      const ticket = mapGLPITicketToTicket(glpiTicket);
      
      // Busca followups do GLPI
      const glpiFollowups = await glpiClient.getTicketFollowups(id);
      const followupMessages = mapGLPIFollowupsToMessages(glpiFollowups);
      
      // Busca mensagens do banco local (se houver) e combina com followups
      const localMessages = await storage.getTicketMessages(id).catch(() => []);
      
      // Combina followups do GLPI com mensagens locais, ordenando por data
      const allMessages = [...followupMessages, ...localMessages].sort((a, b) => {
        const dateA = a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt);
        const dateB = b.createdAt instanceof Date ? b.createdAt : new Date(b.createdAt);
        return dateA.getTime() - dateB.getTime();
      });
      
      res.json({ ...ticket, messages: allMessages });
    } catch (error) {
      console.error(`Error fetching ticket ${req.params.id} from GLPI:`, error);
      if (error instanceof Error) {
        // Verifica se é erro 404 pelo status code ou mensagem
        const statusCode = (error as any).statusCode;
        if (statusCode === 404 || error.message.includes("404") || error.message.includes("not found")) {
          return res.status(404).json({ message: "Ticket not found" });
        }
        return res.status(statusCode || 500).json({ 
          message: error.message || "Failed to fetch ticket from GLPI" 
        });
      }
      res.status(500).json({ 
        message: "Failed to fetch ticket from GLPI" 
      });
    }
  });

  app.patch(api.tickets.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const updates = api.tickets.update.input.parse(req.body);
    const ticket = await storage.updateTicket(id, updates);
    res.json(ticket);
  });

  // Total de tickets (último ID)
  app.get(api.tickets.total.path, async (req, res) => {
    try {
      const glpiClient = getGLPIClient();
      const lastTicketId = await glpiClient.getLastTicketId();
      res.json({ total: lastTicketId });
    } catch (error) {
      console.error("Error fetching total tickets from GLPI:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch total tickets from GLPI" 
      });
    }
  });

  // AI Analysis for Ticket using Gemini
  app.post(api.tickets.analyze.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      
      // Busca ticket do GLPI
      const glpiClient = getGLPIClient();
      const glpiTicket = await glpiClient.getTicket(id);
      const ticket = mapGLPITicketToTicket(glpiTicket);
      
      // Busca followups do GLPI (acompanhamentos)
      const glpiFollowups = await glpiClient.getTicketFollowups(id);
      const followupMessages = mapGLPIFollowupsToMessages(glpiFollowups);
      
      // Busca mensagens locais se houver
      const localMessages = await storage.getTicketMessages(id).catch(() => []);
      
      // Combina todas as mensagens
      const allMessages = [...followupMessages, ...localMessages];
      
      // Prepara o conteúdo para análise
      const messagesText = allMessages.map((m, idx) => 
        `[${new Date(m.createdAt).toLocaleString('pt-BR')}] ${m.isInternal ? '(Nota Interna)' : '(Mensagem)'}: ${m.content}`
      ).join('\n\n');
      
      const ticketContent = `
Título: ${ticket.title}
ID: #${ticket.id}
Status: ${ticket.status}
Prioridade: ${ticket.priority}
Descrição:
${ticket.description}

${allMessages.length > 0 ? `Acompanhamentos e Mensagens:\n${messagesText}` : 'Nenhum acompanhamento ainda.'}
      `.trim();
      
      // Analisa usando Gemini
      const geminiClient = getGemini();
      if (!geminiClient) {
        return res.status(503).json({ message: "Gemini API key not configured" });
      }
      
      // Usa o modelo Gemini 2.0 Flash (o mais recente disponível)
      // Se não funcionar, pode tentar "gemini-1.5-flash"
      const model = geminiClient.getGenerativeModel({ model: "gemini-2.0-flash" });
      
      const prompt = `Você é um assistente especializado em análise de chamados de suporte técnico. Analise o seguinte chamado e forneça uma resposta em JSON com os seguintes campos:

{
  "sentiment": número de -100 a 100 representando o sentimento do cliente (negativo para frustrado, positivo para satisfeito),
  "summary": resumo breve do problema em português,
  "category": categoria do chamado (ex: "Hardware", "Software", "Rede", "Acesso", "Email", "Sistema", "Outros"),
  "instructions": instruções passo a passo detalhadas para resolver o chamado, em português, formatadas como uma lista numerada ou com bullets

IMPORTANTE: Retorne APENAS o JSON, sem texto adicional antes ou depois.

Chamado para análise:
${ticketContent}`;

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      
      // Tenta extrair JSON da resposta (pode vir com markdown code blocks)
      let jsonText = responseText.trim();
      if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      }
      
      const analysis = JSON.parse(jsonText);
      
      // Update sentiment in DB if possible
      try {
        await storage.updateTicket(id, { sentimentScore: analysis.sentiment });
      } catch (err) {
        // Ignora erro se o ticket não existir no banco local (é apenas do GLPI)
        console.warn("Could not update sentiment in local DB:", err);
      }

      res.json({
        sentiment: analysis.sentiment ?? 0,
        summary: analysis.summary || "Análise não disponível",
        suggestedResponse: analysis.instructions || "Instruções não disponíveis",
        category: analysis.category || "Outros"
      });
    } catch (error) {
      console.error("AI Analysis failed:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Analysis failed" 
      });
    }
  });

  // Knowledge Base
  app.get(api.knowledgeBase.list.path, async (req, res) => {
    const docs = await storage.getKnowledgeDocs(req.query.search as string);
    res.json(docs);
  });

  app.post(api.knowledgeBase.create.path, async (req, res) => {
    const input = api.knowledgeBase.create.input.parse(req.body);
    const doc = await storage.createKnowledgeDoc(input);
    res.status(201).json(doc);
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
  const tickets = await storage.getTickets();
  if (tickets.length === 0) {
    // Add seed data
    await storage.createTicket({
      title: "Cannot access VPN",
      description: "I am getting a connection error when trying to connect to the VPN.",
      customerId: "user_123",
      status: "open",
      priority: "high",
      channel: "web"
    });
    await storage.createTicket({
      title: "Password Reset Request",
      description: "Need to reset my password for the email portal.",
      customerId: "user_456",
      status: "in_progress",
      priority: "medium",
      channel: "email"
    });
    
    await storage.createKnowledgeDoc({
      title: "VPN Troubleshooting Guide",
      content: "1. Check internet connection. 2. Restart VPN client. 3. Check credentials.",
      authorId: "admin",
      tags: ["vpn", "network"],
      isPublished: true
    });
  }
}

// Call seed (simplified for now, ideally in index.ts or proper migration)
setTimeout(seedDatabase, 1000);
