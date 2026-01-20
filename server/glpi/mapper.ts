/**
 * Funções para mapear dados do GLPI para o formato do sistema
 */
import { type Ticket } from "@shared/schema";
import { type GLPITicket, type GLPIFollowup } from "./client";

/**
 * Mapeia o status numérico do GLPI para o formato do sistema
 * Status do GLPI: 1=Novo, 2=Em andamento, 3=Resolvido, 4=Fechado, 5=Cancelado, 6=Fechado
 */
function mapGLPIStatus(glpiStatus: number): "open" | "in_progress" | "resolved" | "closed" {
  switch (glpiStatus) {
    case 1:
      return "open";
    case 2:
      return "in_progress";
    case 3:
      return "resolved";
    case 4:
    case 5:
    case 6:
      return "closed";
    default:
      return "open";
  }
}

/**
 * Mapeia a prioridade do GLPI para o formato do sistema
 * Priority do GLPI: 1=Baixa, 2=Média, 3=Alta, 4=Muito Alta, 5=Crítica
 */
function mapGLPIPriority(glpiPriority: number): "low" | "medium" | "high" | "critical" {
  switch (glpiPriority) {
    case 1:
      return "low";
    case 2:
      return "medium";
    case 3:
      return "high";
    case 4:
    case 5:
      return "critical";
    default:
      return "medium";
  }
}

/**
 * Decodifica entidades HTML no conteúdo
 */
function decodeHtmlEntities(text: string): string {
  if (!text) return "";
  
  // Decodifica entidades HTML comuns
  return text
    .replace(/&#60;/g, "<")
    .replace(/&#62;/g, ">")
    .replace(/&#38;/g, "&")
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

/**
 * Extrai texto puro do HTML (simplificado)
 */
function extractTextFromHtml(html: string): string {
  if (!html) return "";
  
  const decoded = decodeHtmlEntities(html);
  // Remove tags HTML básicas
  return decoded
    .replace(/<[^>]*>/g, "")
    .replace(/\n\s*\n/g, "\n")
    .trim();
}

/**
 * Converte um ticket do GLPI para o formato do sistema
 */
export function mapGLPITicketToTicket(glpiTicket: GLPITicket): Ticket {
  // Usa date_creation se disponível, senão usa date
  const createdAt = glpiTicket.date_creation 
    ? new Date(glpiTicket.date_creation)
    : new Date(glpiTicket.date);

  // Usa date_mod para updatedAt
  const updatedAt = glpiTicket.date_mod 
    ? new Date(glpiTicket.date_mod)
    : createdAt;

  // Extrai texto do conteúdo HTML
  const description = extractTextFromHtml(glpiTicket.content || "");

  return {
    id: glpiTicket.id,
    title: glpiTicket.name || `Ticket #${glpiTicket.id}`,
    description: description || "Sem descrição",
    status: mapGLPIStatus(glpiTicket.status),
    priority: mapGLPIPriority(glpiTicket.priority),
    channel: "web", // GLPI não fornece canal diretamente, assumimos web
    customerId: `glpi_user_${glpiTicket.users_id_recipient}`,
    assignedToId: glpiTicket.users_id_recipient ? `glpi_user_${glpiTicket.users_id_recipient}` : undefined,
    sentimentScore: 0, // Não disponível no GLPI
    tags: glpiTicket.itilcategories_id ? [`category_${glpiTicket.itilcategories_id}`] : undefined,
    createdAt,
    updatedAt,
  };
}

/**
 * Converte múltiplos tickets do GLPI
 */
export function mapGLPITicketsToTickets(glpiTickets: GLPITicket[]): Ticket[] {
  return glpiTickets.map(mapGLPITicketToTicket);
}

/**
 * Converte um followup do GLPI para o formato de mensagem do sistema
 */
export function mapGLPIFollowupToMessage(glpiFollowup: GLPIFollowup): {
  id: number;
  ticketId: number;
  senderId: string;
  content: string;
  isInternal: boolean;
  createdAt: Date;
} {
  const createdAt = glpiFollowup.date_creation 
    ? new Date(glpiFollowup.date_creation)
    : new Date(glpiFollowup.date);

  // Extrai texto do conteúdo HTML
  const content = extractTextFromHtml(glpiFollowup.content || "");

  // is_private = 1 significa que é interno/privado
  const isInternal = glpiFollowup.is_private === 1;

  return {
    id: glpiFollowup.id,
    ticketId: glpiFollowup.tickets_id,
    senderId: `glpi_user_${glpiFollowup.users_id}`,
    content: content || "Sem conteúdo",
    isInternal,
    createdAt,
  };
}

/**
 * Converte múltiplos followups do GLPI
 */
export function mapGLPIFollowupsToMessages(glpiFollowups: GLPIFollowup[]) {
  return glpiFollowups.map(mapGLPIFollowupToMessage);
}
