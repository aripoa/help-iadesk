import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTickets } from "@/hooks/use-tickets";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { 
  TrendingUp, 
  Users, 
  MessageSquare, 
  Clock,
  AlertCircle
} from "lucide-react";

export default function Dashboard() {
  const { data: tickets, isLoading } = useTickets();

  // Mock data for charts since we don't have historical aggregation endpoint yet
  const sentimentData = [
    { name: 'Mon', score: 65 },
    { name: 'Tue', score: 59 },
    { name: 'Wed', score: 80 },
    { name: 'Thu', score: 81 },
    { name: 'Fri', score: 56 },
    { name: 'Sat', score: 55 },
    { name: 'Sun', score: 40 },
  ];

  const ticketVolumeData = [
    { name: 'Mon', open: 4, closed: 2 },
    { name: 'Tue', open: 3, closed: 5 },
    { name: 'Wed', open: 2, closed: 3 },
    { name: 'Thu', open: 5, closed: 4 },
    { name: 'Fri', open: 6, closed: 6 },
    { name: 'Sat', open: 2, closed: 1 },
    { name: 'Sun', open: 1, closed: 0 },
  ];

  const stats = [
    { 
      label: "Open Tickets", 
      value: tickets?.filter(t => t.status === 'open').length || 0,
      icon: AlertCircle,
      trend: "+12%",
      color: "text-blue-500"
    },
    { 
      label: "Avg Response Time", 
      value: "2.4h", 
      icon: Clock,
      trend: "-18%",
      color: "text-amber-500"
    },
    { 
      label: "Customer Satisfaction", 
      value: "92%", 
      icon: TrendingUp,
      trend: "+4%",
      color: "text-green-500"
    },
    { 
      label: "Active Agents", 
      value: "8", 
      icon: Users,
      trend: "0%",
      color: "text-purple-500"
    },
  ];

  return (
    <PageLayout>
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Overview of support performance and ticket metrics.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <Card key={i} className="glass-panel border-border/50 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-2 rounded-lg bg-background border border-border/50 ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full bg-green-50 text-green-700`}>
                    {stat.trend}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-2xl font-bold">{stat.value}</h3>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="col-span-1 shadow-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Ticket Volume</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ticketVolumeData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `${value}`} 
                    />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="open" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="closed" fill="hsl(var(--muted))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-1 shadow-sm border-border/50">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Sentiment Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sentimentData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="score" 
                      stroke="hsl(var(--accent))" 
                      fillOpacity={1} 
                      fill="url(#colorScore)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
