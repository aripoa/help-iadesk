import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";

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
    const filters = req.query as any;
    const tickets = await storage.getTickets(filters);
    res.json(tickets);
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
    const id = Number(req.params.id);
    const ticket = await storage.getTicket(id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    
    const messages = await storage.getTicketMessages(id);
    res.json({ ...ticket, messages });
  });

  app.patch(api.tickets.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const updates = api.tickets.update.input.parse(req.body);
    const ticket = await storage.updateTicket(id, updates);
    res.json(ticket);
  });

  // AI Analysis for Ticket
  app.post(api.tickets.analyze.path, async (req, res) => {
    const id = Number(req.params.id);
    const ticket = await storage.getTicket(id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    
    const messages = await storage.getTicketMessages(id);
    
    try {
      // Analyze using OpenAI
      const openaiClient = getOpenAI();
      if (!openaiClient) {
        return res.status(503).json({ message: "OpenAI API key not configured" });
      }
      const response = await openaiClient.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          { role: "system", content: "Analyze the ticket and provide sentiment score (-100 to 100), a brief summary, and a suggested response for the agent. Return JSON." },
          { role: "user", content: `Title: ${ticket.title}\nDescription: ${ticket.description}\nMessages: ${messages.map(m => m.content).join("\n")}` }
        ],
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(response.choices[0].message.content || "{}");
      
      // Update sentiment in DB
      if (analysis.sentiment) {
        await storage.updateTicket(id, { sentimentScore: analysis.sentiment });
      }

      res.json({
        sentiment: analysis.sentiment || 0,
        summary: analysis.summary || "No summary available",
        suggestedResponse: analysis.suggestedResponse || "No suggestion available"
      });
    } catch (error) {
      console.error("AI Analysis failed:", error);
      res.status(500).json({ message: "Analysis failed" });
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
