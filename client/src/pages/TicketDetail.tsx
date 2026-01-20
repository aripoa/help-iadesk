import { useState } from "react";
import { useRoute } from "wouter";
import { PageLayout } from "@/components/layout/PageLayout";
import { useTicket, useUpdateTicket, useAnalyzeTicket } from "@/hooks/use-tickets";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { ArrowLeft, Loader2, Calendar, MessageSquare, Sparkles } from "lucide-react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function TicketDetail() {
  const [, params] = useRoute<{ id: string }>("/tickets/:id");
  const ticketId = params ? Number(params.id) : null;
  const { data: ticket, isLoading, error } = useTicket(ticketId || 0);
  const updateTicket = useUpdateTicket();
  const analyzeTicket = useAnalyzeTicket();
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = useState<{
    sentiment: number;
    summary: string;
    suggestedResponse: string;
    category: string;
  } | null>(null);

  const handleStatusChange = (newStatus: string) => {
    if (!ticketId) return;
    
    updateTicket.mutate(
      { id: ticketId, status: newStatus as any },
      {
        onSuccess: () => {
          toast({
            title: "Status atualizado",
            description: "O status do ticket foi atualizado com sucesso.",
          });
        },
        onError: (err) => {
          toast({
            title: "Erro ao atualizar",
            description: err.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleAnalyze = () => {
    if (!ticketId) return;
    
    analyzeTicket.mutate(ticketId, {
      onSuccess: (data) => {
        setAnalysisResult(data);
        toast({
          title: "Análise concluída",
          description: "O chamado foi analisado com sucesso pela IA.",
        });
      },
      onError: (err) => {
        toast({
          title: "Erro na análise",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PageLayout>
    );
  }

  if (error || !ticket) {
    return (
      <PageLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <p className="text-muted-foreground">Ticket não encontrado</p>
          <Link href="/tickets">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar para Tickets
            </Button>
          </Link>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <Link href="/tickets">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-display font-bold">{ticket.title}</h1>
              <span className="font-mono text-sm text-muted-foreground">#{ticket.id}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {format(new Date(ticket.createdAt), "dd/MM/yyyy 'às' HH:mm")}
              </div>
              {ticket.updatedAt && new Date(ticket.updatedAt).getTime() !== new Date(ticket.createdAt).getTime() && (
                <div className="flex items-center gap-1">
                  <span>Atualizado: {format(new Date(ticket.updatedAt), "dd/MM/yyyy 'às' HH:mm")}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={ticket.status as any} />
            <PriorityBadge priority={ticket.priority as any} />
            <Button
              onClick={handleAnalyze}
              disabled={analyzeTicket.isPending}
              className="gap-2"
            >
              {analyzeTicket.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analisando...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analisar com IA
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card>
              <CardHeader>
                <CardTitle>Descrição</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{ticket.description}</p>
              </CardContent>
            </Card>

            {/* Messages */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Mensagens ({ticket.messages?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ticket.messages && ticket.messages.length > 0 ? (
                  <div className="space-y-4">
                    {ticket.messages.map((message: any, index: number) => (
                      <div key={message.id || index}>
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm">
                                {message.isInternal ? "Nota Interna" : "Mensagem"}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {format(new Date(message.createdAt), "dd/MM/yyyy HH:mm")}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                              {message.content}
                            </p>
                          </div>
                        </div>
                        {index < ticket.messages.length - 1 && <Separator className="mt-4" />}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda.</p>
                )}
              </CardContent>
            </Card>

            {/* AI Analysis Results */}
            {analysisResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Análise com IA
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Categoria</label>
                    <p className="text-sm mt-1 font-medium">{analysisResult.category}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Resumo</label>
                    <p className="text-sm mt-1 text-muted-foreground whitespace-pre-wrap">
                      {analysisResult.summary}
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Instruções para Resolução
                    </label>
                    <div className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                      {analysisResult.suggestedResponse}
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Sentimento</label>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            analysisResult.sentiment >= 0
                              ? "bg-green-500"
                              : analysisResult.sentiment >= -50
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          }`}
                          style={{
                            width: `${Math.abs(analysisResult.sentiment)}%`,
                            marginLeft: analysisResult.sentiment < 0 ? "auto" : "0",
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground min-w-[40px] text-right">
                        {analysisResult.sentiment > 0 ? "+" : ""}
                        {analysisResult.sentiment}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Ticket Info */}
            <Card>
              <CardHeader>
                <CardTitle>Informações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <Select
                    value={ticket.status}
                    onValueChange={handleStatusChange}
                    disabled={updateTicket.isPending}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Aberto</SelectItem>
                      <SelectItem value="in_progress">Em Progresso</SelectItem>
                      <SelectItem value="resolved">Resolvido</SelectItem>
                      <SelectItem value="closed">Fechado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Prioridade</label>
                  <div className="mt-1">
                    <PriorityBadge priority={ticket.priority as any} />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Canal</label>
                  <p className="text-sm mt-1 capitalize">{ticket.channel}</p>
                </div>

                {ticket.tags && ticket.tags.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Tags</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {ticket.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs bg-secondary text-secondary-foreground rounded-md"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
