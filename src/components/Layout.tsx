import { ReactNode, useState } from "react";
import { NavLink } from "react-router-dom";
import { 
  ClipboardCheck, 
  LayoutDashboard, 
  FileText, 
  Calendar, 
  Users, 
  LogOut,
  Menu
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "motion/react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SidebarItemProps {
  to: string;
  icon: ReactNode;
  label: string;
  isCollapsed: boolean;
}

const SidebarItem = ({ to, icon, label, isCollapsed }: SidebarItemProps) => {
  return (
    <NavLink
      to={to}
      title={isCollapsed ? label : ""}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-3 px-6 py-3 text-sm font-medium transition-all hover:bg-slate-100 relative group",
          isActive ? "text-voluntrack border-r-4 border-voluntrack bg-voluntrack/5" : "text-slate-600",
          isCollapsed && "px-0 justify-center"
        )
      }
    >
      <div className={cn("transition-all", isCollapsed ? "scale-110" : "")}>
        {icon}
      </div>
      {!isCollapsed && (
        <motion.span
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          className="whitespace-nowrap"
        >
          {label}
        </motion.span>
      )}
      {isCollapsed && (
        <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap">
          {label}
        </div>
      )}
    </NavLink>
  );
};

export default function Layout({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <motion.aside 
        animate={{ width: isCollapsed ? 80 : 256 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="bg-white border-r border-slate-200 flex flex-col relative z-20"
      >
        <div className={cn(
          "p-6 flex items-center gap-3 border-b border-slate-100 bg-voluntrack text-white transition-all",
          isCollapsed ? "justify-center px-0" : "px-6"
        )}>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors shrink-0"
            title={isCollapsed ? "Expandir" : "Colapsar"}
          >
            <Menu size={24} />
          </button>
          {!isCollapsed && (
            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl font-bold whitespace-nowrap"
            >
              VolunTrack
            </motion.h1>
          )}
        </div>

        <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
          <SidebarItem to="/dashboard" icon={<LayoutDashboard size={20} />} label="Dashboard" isCollapsed={isCollapsed} />

          <div className={cn(
            "px-6 py-2 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider transition-all",
            isCollapsed ? "text-center px-0 opacity-0" : "px-6"
          )}>
            Gestionar
          </div>
          <SidebarItem to="/activities" icon={<Calendar size={20} />} label="Actividades" isCollapsed={isCollapsed} />
          <SidebarItem to="/volunteers" icon={<Users size={20} />} label="Voluntario" isCollapsed={isCollapsed} />

          <div className={cn(
            "px-6 py-2 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider transition-all",
            isCollapsed ? "text-center px-0 opacity-0" : "px-6"
          )}>
            Track
          </div>
          <SidebarItem to="/attendance" icon={<ClipboardCheck size={20} />} label="Registro de Asistencia" isCollapsed={isCollapsed} />

          <div className={cn(
            "px-6 py-2 mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider transition-all",
            isCollapsed ? "text-center px-0 opacity-0" : "px-6"
          )}>
            Analizar
          </div>
          <SidebarItem to="/reports/activities" icon={<FileText size={20} />} label="Reporte por Actividad" isCollapsed={isCollapsed} />
          <SidebarItem to="/reports/volunteers" icon={<Users size={20} />} label="Reporte del Voluntario" isCollapsed={isCollapsed} />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className={cn(
            "flex items-center gap-3 px-6 py-3 text-sm font-medium text-slate-600 w-full hover:bg-slate-100 rounded-lg transition-all",
            isCollapsed && "px-0 justify-center"
          )}>
            <LogOut size={20} className="shrink-0" />
            {!isCollapsed && <span className="whitespace-nowrap">Cerrar sesión</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
