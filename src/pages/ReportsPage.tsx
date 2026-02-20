import { useState, useEffect, ReactNode } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { motion } from 'motion/react';
import { 
  FileText, 
  Download, 
  Users, 
  Calendar, 
  CheckCircle,
  TrendingUp
} from 'lucide-react';

interface SummaryData {
  volunteerCount: number;
  activityCount: number;
  attendanceCount: number;
  volunteersByDept: { department: string; count: number }[];
  attendanceByActivity: { name: string; count: number }[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function ReportsPage() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports/summary')
      .then(res => res.json())
      .then(data => {
        setSummary(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center">Cargando reportes...</div>;
  if (!summary) return <div className="p-8 text-center text-slate-500">No se pudo cargar la información de reportes.</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-voluntrack">Reportes y Estadísticas</h1>
          <nav className="text-sm text-slate-500 mt-1">
            Analizar / <span className="text-voluntrack">Reporte</span>
          </nav>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-md">
          <Download size={20} />
          Exportar PDF
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          icon={<Users className="text-blue-500" />} 
          label="Total Voluntarios" 
          value={summary.volunteerCount} 
          trend="+12% este mes"
        />
        <StatCard 
          icon={<Calendar className="text-emerald-500" />} 
          label="Actividades Realizadas" 
          value={summary.activityCount} 
          trend="+5 nuevas"
        />
        <StatCard 
          icon={<CheckCircle className="text-amber-500" />} 
          label="Asistencias Registradas" 
          value={summary.attendanceCount} 
          trend="85% de efectividad"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Volunteers by Department */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-voluntrack" />
            Voluntarios por Departamento
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.volunteersByDept}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  nameKey="department"
                >
                  {summary.volunteersByDept.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance by Activity */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-voluntrack" />
            Asistencia por Actividad
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.attendanceByActivity}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Detailed Table Placeholder */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-800">Resumen Detallado</h3>
          <button className="text-sm text-voluntrack font-bold hover:underline">Ver todo</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="pb-4">Indicador</th>
                <th className="pb-4">Valor Actual</th>
                <th className="pb-4">Meta</th>
                <th className="pb-4">Progreso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <ReportRow label="Retención de Voluntarios" value="78%" goal="85%" progress={78} />
              <ReportRow label="Horas Promedio por Voluntario" value="12.5h" goal="15h" progress={83} />
              <ReportRow label="Satisfacción en Actividades" value="4.8/5" goal="4.5/5" progress={100} />
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, label, value, trend }: { icon: ReactNode, label: string, value: number | string, trend: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-slate-50 rounded-xl">
          {icon}
        </div>
        <div className="text-sm font-bold text-slate-500 uppercase tracking-wider">{label}</div>
      </div>
      <div className="flex items-end justify-between">
        <div className="text-3xl font-bold text-slate-800">{value}</div>
        <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">{trend}</div>
      </div>
    </div>
  );
}

function ReportRow({ label, value, goal, progress }: { label: string, value: string, goal: string, progress: number }) {
  return (
    <tr className="group">
      <td className="py-4 text-sm font-medium text-slate-700">{label}</td>
      <td className="py-4 text-sm text-slate-600">{value}</td>
      <td className="py-4 text-sm text-slate-600">{goal}</td>
      <td className="py-4">
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-voluntrack h-full transition-all duration-1000" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </td>
    </tr>
  );
}
