import { Bell, Search, Upload, Menu } from "lucide-react";

export function AppHeader({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md md:px-6">
      <button type="button" onClick={onToggleSidebar}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface hover:text-foreground">
        <Menu className="h-4 w-4" />
      </button>

      <div className="relative ml-2 hidden max-w-xl flex-1 md:flex">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input type="search" placeholder="Buscar afiliados, gerentes, países…"
          className="h-10 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20" />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button type="button"
          className="hidden items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary md:inline-flex">
          <Upload className="h-3.5 w-3.5" /> Importar CSV
        </button>
        <button type="button" aria-label="Notificações"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary shadow-glow" />
        </button>
        <div className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary text-xs font-bold text-primary-foreground">SA</div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-xs font-semibold">Admin</span>
            <span className="text-[10px] text-muted-foreground">admin@seguro.app</span>
          </div>
        </div>
      </div>
    </header>
  );
}
