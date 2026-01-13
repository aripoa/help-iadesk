import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, ShieldCheck, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      
      {/* Navbar */}
      <nav className="border-b border-border/40 backdrop-blur-md fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold">D</span>
            </div>
            <span className="font-bold font-display text-xl tracking-tight">DeskAI</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/login">
              <Button>
                Sign In <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 animate-enter">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            AI-Powered Support Platform
          </div>
          
          <h1 className="text-5xl md:text-6xl font-display font-bold leading-[1.1] tracking-tight">
            Customer support, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">reimagined</span> for the future.
          </h1>
          
          <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
            Streamline tickets, automate responses, and delight customers with our intelligent service desk platform.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <a href="/api/login">
              <Button size="lg" className="text-lg px-8 py-6 shadow-xl shadow-primary/20">
                Get Started Free
              </Button>
            </a>
            <Button variant="outline" size="lg" className="text-lg px-8 py-6">
              View Demo
            </Button>
          </div>

          <div className="pt-8 flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>14-day free trial</span>
            </div>
          </div>
        </div>

        <div className="relative stagger-2 animate-enter hidden lg:block">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-accent/20 blur-3xl rounded-full opacity-50" />
          <div className="relative bg-background/60 backdrop-blur-xl border border-white/20 rounded-2xl p-4 shadow-2xl">
            {/* Using Unsplash image for dashboard preview */}
            {/* dashboard UI mockup abstract */}
            <img 
              src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80" 
              alt="Dashboard Preview" 
              className="rounded-xl shadow-inner border border-border/50 w-full"
            />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-background p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Instant AI Replies</h3>
              <p className="text-muted-foreground">
                Let AI draft responses based on your knowledge base, saving agents hours every week.
              </p>
            </div>
            
            <div className="bg-background p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Enterprise Security</h3>
              <p className="text-muted-foreground">
                Bank-grade encryption and compliance features to keep your customer data safe.
              </p>
            </div>
            
            <div className="bg-background p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Omnichannel Support</h3>
              <p className="text-muted-foreground">
                Manage email, chat, and web tickets from one unified, beautiful dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-white text-xs font-bold">D</span>
            </div>
            <span className="font-bold text-lg">DeskAI</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © 2024 DeskAI Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
