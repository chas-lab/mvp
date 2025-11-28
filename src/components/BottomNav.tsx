import { Home, FileText, Bot, Users, Settings } from "lucide-react";
import { NavLink } from "./NavLink";
import { cn } from "@/lib/utils";

const BottomNav = () => {
  const navItems = [
    { to: "/", icon: Home, label: "Inicio" },
    { to: "/medical", icon: FileText, label: "Historial" },
    { to: "/ai", icon: Bot, label: "IA" },
    { to: "/family", icon: Users, label: "Familia" },
    { to: "/settings", icon: Settings, label: "Ajustes" },
  ];

  return (
    <>
      {/* Invisible shield so the map cannot capture scroll near the nav */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 h-24 z-[60]" />

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-[70]">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-around">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="flex flex-col items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                activeClassName="text-primary"
              >
                <item.icon className="w-6 h-6" />
                <span className="text-xs font-medium">{item.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
};

export default BottomNav;

