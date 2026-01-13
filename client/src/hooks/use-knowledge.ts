import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertKnowledgeDoc, type KnowledgeDoc } from "@shared/schema";

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...options, credentials: "include" });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || res.statusText);
  }
  return res.json();
}

export function useKnowledgeDocs(search?: string) {
  const url = search 
    ? `${api.knowledgeBase.list.path}?search=${encodeURIComponent(search)}`
    : api.knowledgeBase.list.path;

  return useQuery({
    queryKey: [api.knowledgeBase.list.path, search],
    queryFn: () => fetchApi<KnowledgeDoc[]>(url),
  });
}

export function useCreateKnowledgeDoc() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertKnowledgeDoc) => {
      const validated = api.knowledgeBase.create.input.parse(data);
      return fetchApi<KnowledgeDoc>(api.knowledgeBase.create.path, {
        method: api.knowledgeBase.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.knowledgeBase.list.path] }),
  });
}
