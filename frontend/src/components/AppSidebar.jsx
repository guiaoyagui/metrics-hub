import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, UserCog, LifeBuoy, LogOut, Sparkles } from "lucide-react";
import { cn } from "../utils/cn";

const items = [
  { id: "overview", title: "Visão Geral", url: "/", icon: LayoutDashboard, end: true },
  { id: "affiliates", title: "Afiliados", url: "/afiliados", icon: Users, end: false },
  { id: "managers", title: "Gerentes", url: "/gerentes", icon: UserCog, end: false },
];

// 1ª ALTERAÇÃO: Trocamos onTabChange por onNavigate aqui
export function AppSidebar({ collapsed = false, onNavigate }) {
  return (
    <aside className={cn(
      "flex h-screen sticky top-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width]",
      collapsed ? "w-16" : "w-60",
    )}>
      {/* Header / Logo */}
      <div className="flex items-center gap-2 border-b border-sidebar-border px-3 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary shadow-glow">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-bold tracking-tight">Bet</span>
            <span className="text-sm font-bold tracking-tight text-gradient-primary">Winner</span>
          </div>
        )}
      </div>

      <nav className="flex-1 px-2 py-3">
        {!collapsed && (
          <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Menu</p>
        )}
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.title}>
              <NavLink 
                to={item.url} 
                end={item.end}
                // 2ª ALTERAÇÃO: Trocamos o nome da função que é chamada no clique
                onClick={() => onNavigate && onNavigate(item.id)}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-gradient-primary text-primary-foreground shadow-glow"
                    : "text-sidebar-foreground hover:bg-sidebar-accent",
                )}>
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.title}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        {!collapsed && (
          <p className="mt-6 px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Suporte</p>
        )}
        <ul className="space-y-1">
          <li>
            <button type="button" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent">
              <LifeBuoy className="h-4 w-4" />
              {!collapsed && <span>Ajuda</span>}
            </button>
          </li>
        </ul>
      </nav>

      {/* Footer / User Profile */}
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">
            SA
          </div>
          {!collapsed && (
            <div className="flex flex-1 items-center justify-between">
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold">Admin User</span>
                <span className="text-[11px] text-muted-foreground">Sair do sistema</span>
              </div>
              <button type="button" aria-label="Sair"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}