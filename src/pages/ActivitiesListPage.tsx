import { useState, useEffect } from 'react';
import { Activity, Volunteer } from '../types';
import { Plus, Search, MapPin, Users as UsersIcon, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ActivitiesListPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('Todas las sedes');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/activities').then(res => res.json()).then(setActivities);
  }, []);

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         activity.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = selectedLocation === 'Todas las sedes' || activity.location === selectedLocation;
    return matchesSearch && matchesLocation;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-voluntrack">Actividades</h1>
          <nav className="text-sm text-slate-500 mt-1">
            Gestionar / <span className="text-voluntrack">Actividades</span>
          </nav>
        </div>
        <button 
          onClick={() => navigate('/activities/new')}
          className="flex items-center gap-2 px-6 py-3 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-md"
        >
          <Plus size={20} />
          Crear actividad
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar actividad..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
        >
          <option>Todas las sedes</option>
          <option>Lima - San Miguel</option>
          <option>Lima - Miraflores</option>
          <option>Lima - Surco</option>
          <option>Lima - Centro</option>
          <option>Virtual</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredActivities.map(activity => (
          <div key={activity.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all group">
            <div className="h-32 bg-voluntrack/5 flex items-center justify-center text-voluntrack group-hover:bg-voluntrack/10 transition-all">
              <Calendar size={48} />
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">{activity.name}</h3>
                <p className="text-sm text-slate-500 line-clamp-2 mt-1">{activity.description}</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <MapPin size={14} className="text-slate-400" />
                  <span>{activity.location}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <UsersIcon size={14} className="text-slate-400" />
                  <span>{activity.volunteer_count} Voluntarios requeridos</span>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Inicio: {activity.start_date}</div>
                <button 
                  onClick={() => navigate('/tasks')}
                  className="text-xs font-bold text-voluntrack hover:underline"
                >
                  Ver tareas
                </button>
              </div>
            </div>
          </div>
        ))}
        {filteredActivities.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-xl border-2 border-dashed border-slate-200">
            <Calendar className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-500 font-medium">
              {searchTerm || selectedLocation !== 'Todas las sedes' 
                ? 'No se encontraron actividades que coincidan con la búsqueda.' 
                : 'No hay actividades registradas aún.'}
            </p>
            {!searchTerm && selectedLocation === 'Todas las sedes' && (
              <button 
                onClick={() => navigate('/activities/new')}
                className="mt-4 text-voluntrack font-bold hover:underline"
              >
                Crea tu primera actividad
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
