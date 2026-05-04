import { useState } from "react";
// Removido o Outlet já que você está usando renderização condicional no App.jsx
import { AppSidebar } from "../components/AppSidebar";
import { AppHeader } from "../components/AppHeader";

// Adicionamos as props children, activeTab e onTabChange
export default function Layout({ children, activeTab, onTabChange }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Passamos o estado da aba para a Sidebar */}
      <AppSidebar 
        collapsed={collapsed} 
        activeTab={activeTab} 
        onTabChange={onTabChange} 
      />
      
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader onToggleSidebar={() => setCollapsed((c) => !c)} />
        
        {/* Trocamos <Outlet /> por {children} */}
        <main className="flex-1 px-4 py-6 md:px-8 overflow-y-auto">
          {children} 
        </main>
      </div>
    </div>
  );
}