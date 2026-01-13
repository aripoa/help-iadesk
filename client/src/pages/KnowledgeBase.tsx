import { useState } from "react";
import { PageLayout } from "@/components/layout/PageLayout";
import { useKnowledgeDocs, useCreateKnowledgeDoc } from "@/hooks/use-knowledge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BookOpen, Plus, Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertKnowledgeDocSchema, type InsertKnowledgeDoc } from "@shared/schema";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

export default function KnowledgeBase() {
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { data: docs, isLoading } = useKnowledgeDocs(search);
  const createDoc = useCreateKnowledgeDoc();
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<InsertKnowledgeDoc>({
    resolver: zodResolver(insertKnowledgeDocSchema),
    defaultValues: {
      title: "",
      content: "",
      tags: [],
      authorId: user?.id || "unknown",
      isPublished: true,
    }
  });

  const onSubmit = (data: InsertKnowledgeDoc) => {
    createDoc.mutate(data, {
      onSuccess: () => {
        setIsCreateOpen(false);
        form.reset();
        toast({ title: "Article created" });
      },
      onError: (err) => {
        toast({
          title: "Failed to create article",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  return (
    <PageLayout>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Knowledge Base</h1>
            <p className="text-muted-foreground mt-1">Self-service documentation and guides.</p>
          </div>
          
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Write Article
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>New Knowledge Base Article</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="How to..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content (Markdown supported)</FormLabel>
                        <FormControl>
                          <Textarea className="min-h-[200px] font-mono text-sm" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-3 pt-4">
                    <Button variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createDoc.isPending}>
                      Publish Article
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Hero Search */}
        <div className="relative w-full max-w-2xl mx-auto mb-8">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-muted-foreground" />
          </div>
          <Input 
            className="pl-12 py-6 text-lg rounded-2xl shadow-lg border-primary/10 focus-visible:ring-primary/20 bg-background" 
            placeholder="Search for answers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
            ))
          ) : docs?.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>No articles found.</p>
            </div>
          ) : (
            docs?.map((doc) => (
              <Card key={doc.id} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg line-clamp-2">{doc.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                    {doc.content}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {doc.tags?.slice(0, 3).map((tag, i) => (
                      <span key={i} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-secondary text-secondary-foreground">
                        <Tag className="w-3 h-3" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageLayout>
  );
}
