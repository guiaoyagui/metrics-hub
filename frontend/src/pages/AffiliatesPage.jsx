import { useState } from "react";
import { Plus, User, Phone, Tag, Trash2, Search, UserCheck } from "lucide-react";
import { cn } from "../utils/cn";

export default function AffiliatesPage({ onSelectAffiliate }) {
  // Lista inicial (você pode começar com um array vazio [])
  const [affiliates, setAffiliates] = useState([
    { id: 101, name: "Lucas Mendes", whatsapp: "(34) 99200-1122", type: "Cassino", status: "Ativo", balance: 150.00 },
    { id: 102, name: "Beatriz Oliveira", whatsapp: "(11) 98888-7766", type: "Esporte", status: "Ativo", balance: 0 },
  ]);

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Gestão de <span className="text-primary">Afiliados</span></h1>
          <p className="text-xs text-muted-foreground mt-1">Gerencie os dados e acompanhe a performance individual dos seus parceiros.</p>
        </div>

        <button className="flex items-center gap-2 bg-primary px-6 py-3 rounded-xl text-white font-bold text-sm hover:scale-105 transition-all shadow-[0_0_20px_rgba(248,113,113,0.3)]">
          <Plus className="h-4 w-4" />
          ADICIONAR AFILIADO
        </button>
      </header>

      <div className="rounded-2xl border border-white/5 bg-[#0d1117] p-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Parceiros Cadastrados</h3>
          <div className="relative">
            <Search className="h-4 w-4 text-white/20 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Buscar afiliado..." 
              className="bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-xs text-white outline-none focus:border-primary/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-separate border-spacing-y-2">
            <thead className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
              <tr>
                <th className="pb-4 px-4">Nome / ID</th>
                <th className="pb-4 px-4 text-center">Tipo</th>
                <th className="pb-4 px-4 text-center">WhatsApp</th>
                <th className="pb-4 px-4 text-right">Saldo</th>
                <th className="pb-4 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {affiliates.map((af) => (
                <tr 
                  key={af.id} 
                  onClick={() => onSelectAffiliate(af)}
                  className="bg-transparent hover:bg-white/[0.03] transition-colors group cursor-pointer"
                >
                  <td className="py-4 px-4 rounded-l-xl border-y border-l border-white/5 font-semibold text-white">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px]">
                            {af.name.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                            <span>{af.name}</span>
                            <span className="text-[10px] text-white/20">ID: {af.id}</span>
                        </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center border-y border-white/5 text-white/60">{af.type}</td>
                  <td className="py-4 px-4 text-center border-y border-white/5 text-white/60">{af.whatsapp}</td>
                  <td className="py-4 px-4 text-right border-y border-white/5 text-emerald-400 font-bold">
                    ${af.balance.toFixed(2)}
                  </td>
                  <td className="py-4 px-4 text-right rounded-r-xl border-y border-r border-white/5">
                    <button className="text-white/20 hover:text-white transition-colors text-[10px] font-bold">VER DETALHES</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}