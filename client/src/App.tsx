import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Tickets from "@/pages/Tickets";
import TicketDetail from "@/pages/TicketDetail";
import KnowledgeBase from "@/pages/KnowledgeBase";
import Settings from "@/pages/Settings";
import Landing from "@/pages/Landing";
import { Loader2 } from "lucide-react";
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://741245e6b6b12a76f0e177e45a06edeb@o4510739836960768.ingest.us.sentry.io/4510739845349376",
  // Setting this option to true will send default PII data to Sentry.
  // For example, automatic IP address collection on events
  sendDefaultPii: true
});

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Landing />;
  }

  return (
    <Switch>

      <Route path="/" component={Dashboard} />
      <Route path="/tickets/:id" component={TicketDetail} />
      <Route path="/tickets" component={Tickets} />
      <Route path="/knowledge" component={KnowledgeBase} />
      <Route path="/settings" component={Settings} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />

        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
