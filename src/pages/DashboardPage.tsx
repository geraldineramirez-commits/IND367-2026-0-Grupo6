import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Volunteer, Activity } from '../types';
import { Users, Calendar, CheckCircle, Clock } from 'lucide-react';

export default function DashboardPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [stats, setStats] = useState({
    volunteers: 0,
    activities: 0,
    attendanceRate: '85%',
    pendingTasks: 12
  });

  useEffect(() => {
    fetch('/api/volunteers').then(res => res.json()).then(data => {
      setStats(s => ({...s, volunteers: data.length}));
      setVolunteers(data.slice(0, 5)); // Show first 5 for dashboard
    });
    fetch('/api/activities').then(res => res.json()).then(data => setStats(s => ({...s, activities: data.length})));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-voluntrack">Dashboard</h1>
        <p className="text-slate-500">Bienvenido de nuevo, aquí tienes un resumen de hoy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Users className="text-blue-500" />} label="Total Voluntarios" value={stats.volunteers} />
        <StatCard icon={<Calendar className="text-purple-500" />} label="Actividades Activas" value={stats.activities} />
        <StatCard icon={<CheckCircle className="text-emerald-500" />} label="Tasa de Asistencia" value={stats.attendanceRate} />
        <StatCard icon={<Clock className="text-amber-500" />} label="Tareas Pendientes" value={stats.pendingTasks} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Actividades Recientes</h3>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-voluntrack/10 rounded-full flex items-center justify-center text-voluntrack">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">Taller de Sostenibilidad</div>
                    <div className="text-xs text-slate-500">Lima - San Miguel • 12 Voluntarios</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Activo</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Próximos Voluntarios</h3>
          <div className="space-y-4">
            {volunteers.length > 0 ? volunteers.map(v => (
              <Link 
                key={v.id} 
                to={`/volunteers/${v.id}`}
                className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-all group"
              >
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold group-hover:scale-110 transition-transform overflow-hidden">
                  {v.photo ? (
                    <img src={v.photo} alt={v.name} className="w-full h-full object-cover" />
                  ) : (
                    v.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-slate-800">{v.name}</div>
                  <div className="text-xs text-slate-500">Registrado el {v.registration_date}</div>
                </div>
                <div className="text-voluntrack font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                  Ver Perfil →
                </div>
              </Link>
            )) : (
              <div className="text-center py-8 text-slate-400">No hay voluntarios registrados.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: any, label: string, value: string | number }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
      <div className="p-3 bg-slate-50 rounded-lg">
        {icon}
      </div>
      <div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</div>
        <div className="text-2xl font-bold text-slate-800">{value}</div>
      </div>
    </div>
  );
}
