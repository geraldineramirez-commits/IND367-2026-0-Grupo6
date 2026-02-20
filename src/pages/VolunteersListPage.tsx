import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Volunteer } from '../types';
import { Plus, Search, Mail, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VolunteersListPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('Todos los departamentos');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/volunteers').then(res => res.json()).then(setVolunteers);
  }, []);

  const filteredVolunteers = volunteers.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         v.dni.includes(searchTerm);
    const matchesDept = selectedDept === 'Todos los departamentos' || v.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-voluntrack">Voluntarios</h1>
          <nav className="text-sm text-slate-500 mt-1">
            Gestionar / <span className="text-voluntrack">Voluntario</span>
          </nav>
        </div>
        <button 
          onClick={() => navigate('/volunteers/new')}
          className="flex items-center gap-2 px-6 py-3 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-md"
        >
          <Plus size={20} />
          Registrar voluntario
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar voluntario por nombre o DNI..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
        >
          <option>Todos los departamentos</option>
          <option value="STORE">Store</option>
          <option value="ADMIN">Admin</option>
          <option value="PLANNING & BILLING">Planning & Billing</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Voluntario</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Contacto</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Departamento</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Fecha Registro</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredVolunteers.map((v, idx) => (
              <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50 transition-all">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white overflow-hidden",
                      !v.photo && (idx % 3 === 0 ? "bg-blue-500" : idx % 3 === 1 ? "bg-pink-500" : "bg-orange-500")
                    )}>
                      {v.photo ? (
                        <img src={v.photo} alt={v.name} className="w-full h-full object-cover" />
                      ) : (
                        v.name.split(' ').map(n => n[0]).join('').substring(0, 2)
                      )}
                    </div>
                    <div>
                      <Link 
                        to={`/volunteers/${v.id}`}
                        className="text-sm font-bold text-slate-800 hover:text-voluntrack transition-colors"
                      >
                        {v.name}
                      </Link>
                      <div className="text-[10px] text-slate-400 uppercase">{v.dni}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Mail size={12} className="text-slate-400" />
                    <span>{v.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Phone size={12} className="text-slate-400" />
                    <span>{v.phone}</span>
                  </div>
                </td>
                <td className="p-4">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase">
                    {v.department || 'N/A'}
                  </span>
                </td>
                <td className="p-4 text-sm text-slate-500">
                  {v.registration_date}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link 
                      to={`/volunteers/${v.id}`}
                      className="px-3 py-1 text-xs font-bold text-voluntrack hover:bg-voluntrack/5 rounded transition-all"
                    >
                      Ver Perfil
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {filteredVolunteers.length === 0 && (
              <tr>
                <td colSpan={5} className="p-20 text-center text-slate-500 font-medium">
                  {searchTerm || selectedDept !== 'Todos los departamentos' 
                    ? 'No se encontraron voluntarios que coincidan con la búsqueda.' 
                    : 'No hay voluntarios registrados aún.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
