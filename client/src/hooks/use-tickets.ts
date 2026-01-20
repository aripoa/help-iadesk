import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertTicket, type InsertTicketMessage, type Ticket } from "@shared/schema";

// Helper for typed API fetch
async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...options, credentials: "include" });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || res.statusText);
  }
  return res.json();
}

// === QUERIES ===

export function useTickets(filters?: { 
  status?: string; 
  priority?: string; 
  assignedToId?: string;
  range?: string;
  order?: string;
}) {
  const params = new URLSearchParams();
  
  if (filters?.status) params.set("status", filters.status);
  if (filters?.priority) params.set("priority", filters.priority);
  if (filters?.assignedToId) params.set("assignedToId", filters.assignedToId);
  if (filters?.range) params.set("range", filters.range);
  if (filters?.order) params.set("order", filters.order);
  
  const url = params.toString() 
    ? `${api.tickets.list.path}?${params.toString()}`
    : api.tickets.list.path;

  return useQuery({
    queryKey: [api.tickets.list.path, filters],
    queryFn: () => fetchApi<Ticket[]>(url),
  });
}

export function useTicket(id: number) {
  return useQuery({
    queryKey: [api.tickets.get.path, id],
    queryFn: () => {
      const url = buildUrl(api.tickets.get.path, { id });
      return fetchApi<Ticket & { messages: any[] }>(url);
    },
    enabled: !!id,
  });
}

export function useTotalTickets() {
  return useQuery({
    queryKey: [api.tickets.total.path],
    queryFn: () => fetchApi<{ total: number }>(api.tickets.total.path),
    retry: 2,
    staleTime: 30000, // Cache por 30 segundos
  });
}

// === MUTATIONS ===

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertTicket) => {
      const validated = api.tickets.create.input.parse(data);
      return fetchApi<Ticket>(api.tickets.create.path, {
        method: api.tickets.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.tickets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.tickets.total.path] });
    },
  });
}

export function useUpdateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertTicket>) => {
      const validated = api.tickets.update.input.parse(updates);
      const url = buildUrl(api.tickets.update.path, { id });
      return fetchApi<Ticket>(url, {
        method: api.tickets.update.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.tickets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.tickets.get.path, variables.id] });
    },
  });
}

export function useAnalyzeTicket() {
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.tickets.analyze.path, { id });
      return fetchApi<{ sentiment: number; summary: string; suggestedResponse: string; category: string }>(url, {
        method: api.tickets.analyze.method,
      });
    },
  });
}
