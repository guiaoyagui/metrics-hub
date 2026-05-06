import { Sparkles } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#0a0a0a]">
      {/* Ícone com Brilho */}
      <div className="relative">
        <div className="absolute inset-0 blur-2xl bg-primary/40 animate-pulse"></div>
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow animate-bounce">
          <Sparkles className="h-10 w-10 text-primary-foreground" />
        </div>
      </div>

      {/* Texto de Carregamento */}
      <div className="mt-8 flex flex-col items-center">
        <h2 className="text-xl font-bold tracking-tighter text-white uppercase italic">
          Bet<span className="text-primary">Winner</span>
        </h2>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]"></div>
          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]"></div>
          <div className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary"></div>
        </div>
        <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.3em] text-muted-foreground animate-pulse">
          Sincronizando Dados Seguro Cloud
        </p>
      </div>
    </div>
  );
}