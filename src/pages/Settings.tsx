import { ArrowLeft, ChevronRight, Moon, Bell, Globe, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import BottomNav from "@/components/BottomNav";

const Settings = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/")}
              className="rounded-full"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">Configuración</h1>
          </div>
        </header>

        {/* Account Section */}
        <section className="px-6 py-6">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
            Cuenta
          </h2>
          <Card className="divide-y divide-border">
            <button className="w-full px-4 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
              <span className="text-foreground">Editar perfil</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-full px-4 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
              <span className="text-foreground">Mis mascotas</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          </Card>
        </section>

        {/* Preferences Section */}
        <section className="px-6 pb-6">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
            Preferencias
          </h2>
          <Card className="divide-y divide-border">
            <div className="px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-muted-foreground" />
                <span className="text-foreground">Modo oscuro</span>
              </div>
              <Switch />
            </div>
            <div className="px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="text-foreground">Notificaciones</span>
              </div>
              <Switch defaultChecked />
            </div>
            <button className="w-full px-4 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-muted-foreground" />
                <span className="text-foreground">Idioma</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Español</span>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </button>
          </Card>
        </section>

        {/* Support Section */}
        <section className="px-6 pb-6">
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
            Soporte
          </h2>
          <Card className="divide-y divide-border">
            <button className="w-full px-4 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
              <span className="text-foreground">Centro de ayuda</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <button className="w-full px-4 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
              <span className="text-foreground">Términos y privacidad</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          </Card>
        </section>

        {/* Logout */}
        <section className="px-6 pb-6">
          <Button variant="outline" className="w-full gap-2">
            <LogOut className="w-5 h-5" />
            Cerrar sesión
          </Button>
        </section>
      </div>

      <BottomNav />
    </div>
  );
};

export default Settings;
