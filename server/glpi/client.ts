/**
 * Cliente para integração com a API do GLPI
 */

interface GLPISessionResponse {
  session_token: string;
}

interface GLPITicket {
  id: number;
  name: string;
  content: string;
  status: number;
  priority: number;
  urgency: number;
  impact: number;
  date: string;
  date_creation: string;
  date_mod: string;
  closedate?: string;
  solvedate?: string;
  users_id_recipient: number;
  entities_id: number;
  itilcategories_id?: number;
  type?: number;
  [key: string]: any;
}

interface GLPIFollowup {
  id: number;
  tickets_id: number;
  itemtype: string;
  items_id: number;
  date: string;
  date_creation: string;
  date_mod: string;
  content: string;
  is_private: number;
  users_id: number;
  users_id_editor: number;
  [key: string]: any;
}

class GLPIClient {
  private apiUrl: string;
  private appToken: string;
  private authToken: string;
  private sessionToken: string | null = null;
  private sessionExpiry: number | null = null;
  private readonly SESSION_DURATION = 3600000; // 1 hora em milissegundos

  constructor() {
    this.apiUrl = process.env.GLPI_API_URL || "";
    this.appToken = process.env.GLPI_APP_TOKEN || "";
    this.authToken = process.env.GLPI_AUTH_TOKEN || "";

    if (!this.apiUrl || !this.appToken || !this.authToken) {
      console.warn("GLPI credentials not fully configured. Check .env file.");
    }

    // Remove trailing slash if present
    this.apiUrl = this.apiUrl.replace(/\/$/, "");
  }

  /**
   * Inicializa uma sessão com o GLPI
   */
  private async initSession(): Promise<string> {
    // Verifica se já existe uma sessão válida
    if (this.sessionToken && this.sessionExpiry && Date.now() < this.sessionExpiry) {
      console.log("[GLPI] ✅ Usando sessão existente (válida até", new Date(this.sessionExpiry).toLocaleTimeString(), ")");
      return this.sessionToken;
    }

    const url = `${this.apiUrl}/initSession/`;
    console.log("[GLPI] 🔐 Iniciando nova sessão...");
    console.log("[GLPI] 📍 URL:", url);
    const startTime = Date.now();

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "App-Token": this.appToken,
          "Authorization": this.authToken,
          "Content-Type": "application/json",
        },
      });

      const duration = Date.now() - startTime;

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[GLPI] ❌ Erro ao iniciar sessão: ${response.status} ${response.statusText} - ${errorText}`);
        throw new Error(`GLPI initSession failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data: GLPISessionResponse = await response.json();
      this.sessionToken = data.session_token;
      this.sessionExpiry = Date.now() + this.SESSION_DURATION;

      console.log(`[GLPI] ✅ Sessão criada com sucesso (${duration}ms) - Token: ${this.sessionToken.substring(0, 20)}...`);
      return this.sessionToken;
    } catch (error) {
      console.error("[GLPI] ❌ Erro ao inicializar sessão GLPI:", error);
      throw error;
    }
  }

  /**
   * Faz uma requisição autenticada ao GLPI
   */
  private async authenticatedRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const sessionToken = await this.initSession();
    const url = `${this.apiUrl}${endpoint}`;
    const method = options.method || "GET";

    const headers = {
      "App-Token": this.appToken,
      "Session-Token": sessionToken,
      "Content-Type": "application/json",
      ...options.headers,
    };

    // Log da requisição
    console.log(`[GLPI] 📤 ${method} ${endpoint}`);
    console.log(`[GLPI] 📍 URL completa: ${url}`);
    if (options.body) {
      console.log(`[GLPI] 📦 Body:`, typeof options.body === 'string' ? options.body.substring(0, 200) : options.body);
    }

    const startTime = Date.now();

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const duration = Date.now() - startTime;

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[GLPI] ❌ Erro na requisição: ${method} ${endpoint}`);
        console.error(`[GLPI] 📊 Status: ${response.status} ${response.statusText}`);
        console.error(`[GLPI] ⏱️  Duração: ${duration}ms`);
        console.error(`[GLPI] 📄 Resposta: ${errorText.substring(0, 500)}`);
        
        const error = new Error(`GLPI API request failed: ${response.status} ${response.statusText} - ${errorText}`);
        // Adiciona status code ao erro para facilitar tratamento
        (error as any).statusCode = response.status;
        throw error;
      }

      const data = await response.json();
      const dataLength = JSON.stringify(data).length;
      const isArray = Array.isArray(data);
      
      console.log(`[GLPI] ✅ Sucesso: ${method} ${endpoint}`);
      console.log(`[GLPI] 📊 Status: ${response.status} ${response.statusText}`);
      console.log(`[GLPI] ⏱️  Duração: ${duration}ms`);
      console.log(`[GLPI] 📦 Resposta: ${isArray ? `Array com ${data.length} itens` : 'Objeto'} (${dataLength} bytes)`);
      
      return data;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`[GLPI] ❌ Erro na requisição GLPI para ${endpoint}:`, error);
      console.error(`[GLPI] ⏱️  Duração: ${duration}ms`);
      throw error;
    }
  }

  /**
   * Busca todos os tickets do GLPI
   * @param range - Intervalo de paginação no formato "inicio-fim" (ex: "1-20")
   * @param order - Ordenação: "ASC" ou "DESC"
   */
  async getTickets(range?: string, order?: string): Promise<GLPITicket[]> {
    try {
      let endpoint = "/Ticket/";
      const queryParams: string[] = [];
      
      if (range) {
        queryParams.push(`range=${range}`);
      }
      
      if (order) {
        queryParams.push(`order=${order}`);
      }
      
      if (queryParams.length > 0) {
        endpoint += `?${queryParams.join("&")}`;
      }
      
      console.log(`[GLPI] 🎫 Buscando tickets - range: ${range || 'não especificado'}, order: ${order || 'não especificado'}`);
      const tickets = await this.authenticatedRequest<GLPITicket[]>(endpoint);
      console.log(`[GLPI] 🎫 Tickets encontrados: ${tickets.length}`);
      return tickets;
    } catch (error) {
      console.error("[GLPI] ❌ Erro ao buscar tickets do GLPI:", error);
      throw error;
    }
  }

  /**
   * Busca o ID do último ticket (maior ID = total de tickets)
   * Faz uma requisição com range=0-0&order=DESC para obter apenas o último ticket
   */
  async getLastTicketId(): Promise<number> {
    try {
      console.log("[GLPI] 🔢 Buscando ID do último ticket (total de tickets)...");
      const tickets = await this.authenticatedRequest<GLPITicket[]>("/Ticket/?range=0-0&order=DESC");
      if (tickets && tickets.length > 0) {
        const lastId = tickets[0].id;
        console.log(`[GLPI] 🔢 ID do último ticket encontrado: ${lastId} (total de tickets: ${lastId})`);
        return lastId;
      }
      console.log("[GLPI] ⚠️  Nenhum ticket encontrado, retornando 0");
      return 0;
    } catch (error) {
      console.error("[GLPI] ❌ Erro ao buscar ID do último ticket do GLPI:", error);
      throw error;
    }
  }

  /**
   * Busca um ticket específico por ID
   */
  async getTicket(id: number): Promise<GLPITicket> {
    try {
      console.log(`[GLPI] 🎫 Buscando ticket #${id}...`);
      const ticket = await this.authenticatedRequest<GLPITicket>(`/Ticket/${id}`);
      console.log(`[GLPI] 🎫 Ticket #${id} encontrado: "${ticket.name || 'Sem título'}"`);
      return ticket;
    } catch (error) {
      console.error(`[GLPI] ❌ Erro ao buscar ticket ${id} do GLPI:`, error);
      throw error;
    }
  }

  /**
   * Busca os followups de um ticket específico
   */
  async getTicketFollowups(id: number): Promise<GLPIFollowup[]> {
    try {
      console.log(`[GLPI] 💬 Buscando followups do ticket #${id}...`);
      const followups = await this.authenticatedRequest<GLPIFollowup[]>(`/Ticket/${id}/TicketFollowup`);
      const followupsCount = followups?.length || 0;
      console.log(`[GLPI] 💬 Followups encontrados: ${followupsCount} para o ticket #${id}`);
      return followups || [];
    } catch (error) {
      console.warn(`[GLPI] ⚠️  Erro ao buscar followups do ticket ${id} (pode não ter followups):`, error);
      // Retorna array vazio em caso de erro (followups podem não existir)
      return [];
    }
  }

  /**
   * Encerra a sessão atual
   */
  async killSession(): Promise<void> {
    if (!this.sessionToken) {
      return;
    }

    try {
      await this.authenticatedRequest("/killSession/", {
        method: "GET",
      });
      this.sessionToken = null;
      this.sessionExpiry = null;
    } catch (error) {
      console.error("Error killing GLPI session:", error);
      // Não lança erro, apenas limpa o estado local
      this.sessionToken = null;
      this.sessionExpiry = null;
    }
  }
}

// Singleton instance
let glpiClientInstance: GLPIClient | null = null;

export function getGLPIClient(): GLPIClient {
  if (!glpiClientInstance) {
    glpiClientInstance = new GLPIClient();
  }
  return glpiClientInstance;
}

export type { GLPITicket, GLPIFollowup };
