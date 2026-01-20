import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { useTickets, useCreateTicket, useTotalTickets } from "@/hooks/use-tickets";
import { Link } from "wouter";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { Plus, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTicketSchema, type InsertTicket } from "@shared/schema";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const ITEMS_PER_PAGE = 20;

export default function Tickets() {
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");
  
  // Calcula o range baseado na página atual
  const startRange = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endRange = currentPage * ITEMS_PER_PAGE;
  const range = `${startRange}-${endRange}`;
  
  const { data: tickets, isLoading } = useTickets({ range, order });
  const { data: totalData, isLoading: isLoadingTotal } = useTotalTickets();
  const totalTickets = totalData?.total ?? 0;
  const totalPages = totalTickets > 0 ? Math.ceil(totalTickets / ITEMS_PER_PAGE) : 0;
  
  // Se não temos o total ainda, mas retornamos exatamente ITEMS_PER_PAGE tickets,
  // provavelmente há mais páginas disponíveis
  const hasMorePages = totalPages > 0 
    ? currentPage < totalPages 
    : (tickets?.length ?? 0) >= ITEMS_PER_PAGE;
  
  const createTicket = useCreateTicket();
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<InsertTicket>({
    resolver: zodResolver(insertTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      status: "open",
      channel: "web",
      customerId: user?.id || "unknown", // Fallback for demo
    }
  });

  const onSubmit = (data: InsertTicket) => {
    createTicket.mutate(data, {
      onSuccess: () => {
        setIsCreateOpen(false);
        form.reset();
        toast({
          title: "Ticket created",
          description: "We'll get back to you shortly.",
        });
      },
      onError: (err) => {
        toast({
          title: "Failed to create ticket",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const filteredTickets = tickets?.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase()) || 
    t.description.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  // Debug: verificar valores
  // console.log('Tickets:', tickets?.length, 'Total:', totalTickets, 'Loading:', isLoading, 'LoadingTotal:', isLoadingTotal);

  return (
    <PageLayout>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Tickets</h1>
            <p className="text-muted-foreground mt-1">Manage and track support requests</p>
          </div>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                New Ticket
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Ticket</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input placeholder="Brief summary of the issue" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Detailed explanation..." 
                            className="min-h-[120px]" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createTicket.isPending}>
                      {createTicket.isPending ? "Creating..." : "Submit Ticket"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters Bar */}
        <div className="flex gap-4 p-1 bg-secondary/50 rounded-xl w-full sm:w-auto self-start">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search tickets..." 
              className="pl-9 bg-background border-none shadow-sm h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="bg-background border-none shadow-sm h-10 w-10">
            <Filter className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>

        {/* Tickets Table */}
        <div className="bg-background rounded-xl border border-border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow>
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="w-[120px]">Status</TableHead>
                <TableHead className="w-[120px]">Priority</TableHead>
                <TableHead className="w-[150px] text-right">Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Loading Skeletons
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><div className="h-4 w-8 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-48 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-6 w-20 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-6 w-16 bg-muted rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-muted rounded ml-auto animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : filteredTickets?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    No tickets found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredTickets?.map((ticket) => (
                  <TableRow 
                    key={ticket.id} 
                    className="group cursor-pointer hover:bg-muted/30 transition-colors"
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{ticket.id}
                    </TableCell>
                    <TableCell>
                      <Link href={`/tickets/${ticket.id}`} className="block w-full font-medium text-foreground group-hover:text-primary transition-colors">
                        {ticket.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={ticket.status as any} />
                    </TableCell>
                    <TableCell>
                      <PriorityBadge priority={ticket.priority as any} />
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between gap-4 px-4 py-3 bg-secondary/50 border border-border rounded-xl shadow-sm w-full">
          <div className="text-sm text-muted-foreground">
            {isLoadingTotal ? (
              "Carregando total..."
            ) : totalTickets > 0 ? (
              `Mostrando ${startRange}-${Math.min(endRange, totalTickets)} de ${totalTickets} tickets`
            ) : tickets && tickets.length > 0 ? (
              `Mostrando ${tickets.length} tickets`
            ) : (
              "Nenhum ticket encontrado"
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCurrentPage(prev => Math.max(1, prev - 1));
              }}
              disabled={currentPage === 1 || isLoading}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </Button>
            <div className="text-sm text-muted-foreground px-2 min-w-[100px] text-center">
              {isLoadingTotal ? (
                "Carregando..."
              ) : totalTickets > 0 ? (
                `Página ${currentPage} de ${totalPages}`
              ) : (
                `Página ${currentPage}`
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCurrentPage(prev => prev + 1);
              }}
              disabled={isLoading || !hasMorePages}
              className="gap-1"
            >
              Próxima
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
