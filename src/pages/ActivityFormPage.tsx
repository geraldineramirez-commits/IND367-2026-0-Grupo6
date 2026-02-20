import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ActivityFormPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    responsible: '',
    location: '',
    volunteer_count: 3,
    start_date: '2020-05-06',
    end_date: '2020-05-06'
  });

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const res = await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      navigate('/activities');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-voluntrack">Crear actividad</h1>
        <nav className="text-sm text-slate-500 mt-1">
          Gestionar / <span className="text-voluntrack">Actividades</span> / Crear actividad
        </nav>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Nombre de actividad</label>
            <input
              type="text"
              placeholder="Ingresar el nombre de la actividad"
              className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Descripción de la actividad</label>
            <textarea
              placeholder="Ingresar una pequeña descripción de la actividad"
              className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all h-32 resize-none"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Responsable de actividad</label>
            <input
              type="text"
              placeholder="Ingresar la organización o persona responsable"
              className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
              value={formData.responsible}
              onChange={e => setFormData({...formData, responsible: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Sede</label>
              <input
                type="text"
                placeholder="Ingresar la sede"
                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Cantidad de voluntarios</label>
              <input
                type="number"
                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.volunteer_count}
                onChange={e => setFormData({...formData, volunteer_count: parseInt(e.target.value)})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Fecha de inicio</label>
              <input
                type="date"
                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.start_date}
                onChange={e => setFormData({...formData, start_date: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Fecha de fin</label>
              <input
                type="date"
                className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.end_date}
                onChange={e => setFormData({...formData, end_date: e.target.value})}
              />
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              type="button"
              onClick={() => navigate('/activities')}
              className="px-8 py-3 border border-voluntrack text-voluntrack rounded-lg font-bold hover:bg-voluntrack/5 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-8 py-3 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-md"
            >
              Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
