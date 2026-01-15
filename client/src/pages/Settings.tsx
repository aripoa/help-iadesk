import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield,
  Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Configurações salvas",
      description: "Suas configurações foram atualizadas com sucesso.",
    });
  };

  return (
    <PageLayout>
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground mt-2">Gerencie suas preferências e configurações da conta.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Perfil */}
          <Card className="lg:col-span-2 shadow-sm border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Perfil</CardTitle>
                  <CardDescription>Informações pessoais e preferências</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">Nome</Label>
                <Input 
                  id="firstName" 
                  defaultValue={user?.firstName || ""} 
                  placeholder="Seu nome"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  defaultValue={user?.email || ""} 
                  placeholder="seu@email.com"
                  disabled
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Função</Label>
                <Input 
                  id="role" 
                  defaultValue={user?.role || "User"} 
                  placeholder="Sua função"
                  disabled
                />
              </div>
              <Button onClick={handleSave} className="w-full md:w-auto">
                <Save className="w-4 h-4 mr-2" />
                Salvar alterações
              </Button>
            </CardContent>
          </Card>

          {/* Notificações */}
          <Card className="shadow-sm border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Bell className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Notificações</CardTitle>
                  <CardDescription>Preferências de notificação</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center justify-between cursor-pointer">
                  <span>Notificações por email</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </Label>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label className="flex items-center justify-between cursor-pointer">
                  <span>Novos tickets</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </Label>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center justify-between cursor-pointer">
                  <span>Atualizações de status</span>
                  <input type="checkbox" defaultChecked className="rounded" />
                </Label>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center justify-between cursor-pointer">
                  <span>Mensagens diretas</span>
                  <input type="checkbox" className="rounded" />
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Segurança */}
          <Card className="lg:col-span-3 shadow-sm border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>Segurança</CardTitle>
                  <CardDescription>Configurações de segurança e privacidade</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Senha atual</Label>
                  <Input 
                    id="currentPassword" 
                    type="password"
                    placeholder="••••••••"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Nova senha</Label>
                  <Input 
                    id="newPassword" 
                    type="password"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <Button onClick={handleSave} variant="outline" className="w-full md:w-auto">
                <Save className="w-4 h-4 mr-2" />
                Atualizar senha
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
