import { useState, useEffect } from 'react';
import { Volunteer, Activity } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function TasksPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filter states
  const [selectedTask, setSelectedTask] = useState('all');
  const [isFiltered, setIsFiltered] = useState(false);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showConfirmStep, setShowConfirmStep] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [taskToDelete, setTaskToDelete] = useState('');

  const [taskOptions, setTaskOptions] = useState([
    "Registro de ingreso",
    "Entrega de materiales",
    "Guía de participantes",
    "Control de asistencia",
    "Sin tarea asignada"
  ]);

  useEffect(() => {
    fetchAllVolunteers();
  }, []);

  const fetchAllVolunteers = () => {
    setLoading(true);
    fetch('/api/volunteers')
      .then(res => res.json())
      .then(data => {
        const volunteersWithTasks = data.map((v: any, idx: number) => ({
          ...v,
          assigned_task: v.assigned_task || taskOptions[idx % taskOptions.length]
        }));
        setVolunteers(volunteersWithTasks);
        setLoading(false);
      });
  };

  const handleAccept = () => {
    setIsFiltered(selectedTask !== 'all');
  };

  const handleCreateTask = () => {
    if (newTaskName && newTaskName.trim()) {
      const trimmedTask = newTaskName.trim();
      if (!taskOptions.includes(trimmedTask)) {
        setTaskOptions([...taskOptions, trimmedTask]);
        setNewTaskName('');
        setShowCreateModal(false);
      } else {
        alert("Esta tarea ya existe.");
      }
    }
  };

  const handleDeleteTask = () => {
    if (taskToDelete) {
      // 1. Remove from options
      const updatedOptions = taskOptions.filter(t => t !== taskToDelete);
      setTaskOptions(updatedOptions);
      
      // 2. Update volunteers who had this task
      const updatedVolunteers = volunteers.map(v => 
        (v as any).assigned_task === taskToDelete 
          ? { ...v, assigned_task: "Sin tarea asignada" } 
          : v
      );
      setVolunteers(updatedVolunteers);

      // 3. Reset filter if needed
      if (selectedTask === taskToDelete) setSelectedTask('all');
      
      // 4. Close modal
      setTaskToDelete('');
      setShowConfirmStep(false);
      setShowDeleteModal(false);
    }
  };

  const filteredVolunteers = isFiltered 
    ? volunteers.filter(v => (v as any).assigned_task === selectedTask)
    : volunteers;

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Asignado': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'Pendiente': return 'bg-amber-50 text-amber-600 border-amber-200';
      case 'Sin tarea': return 'bg-rose-50 text-rose-600 border-rose-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 relative">
      <div>
        <h1 className="text-3xl font-bold text-voluntrack">Definir tareas</h1>
        <nav className="text-sm text-slate-500 mt-1">
          Track / <span className="text-voluntrack">Actividades</span> / Definir tareas
        </nav>
      </div>

      {/* Simplified Filter */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-end gap-4 max-w-2xl">
        <div className="flex-1 space-y-2">
          <label className="text-sm font-semibold text-slate-700">Tareas asignadas</label>
          <select 
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none bg-slate-50"
          >
            <option value="all">Todas las tareas asignadas</option>
            {taskOptions.map(task => (
              <option key={task} value={task}>{task}</option>
            ))}
          </select>
        </div>
        <button 
          onClick={handleAccept}
          disabled={loading}
          className="px-8 py-2 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-sm disabled:opacity-50 min-w-[120px]"
        >
          {loading ? 'Cargando...' : 'Aceptar'}
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">#</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Voluntario</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Rol</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Tarea asignada</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Horario asignado</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredVolunteers.map((v, idx) => {
                const status = idx === 1 ? 'Pendiente' : idx === 4 ? 'Sin tarea' : 'Asignado';
                const currentTask = (v as any).assigned_task || "Sin tarea asignada";
                
                return (
                  <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50 transition-all">
                    <td className="p-4 text-sm text-slate-500">{idx + 1}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white",
                          idx % 3 === 0 ? "bg-blue-500" : idx % 3 === 1 ? "bg-pink-500" : "bg-orange-500"
                        )}>
                          {v.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-800">{v.name}</div>
                          <div className="text-[10px] text-slate-400 uppercase">{v.dni}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <select className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm outline-none">
                        <option>Apoyo</option>
                        <option>Logística</option>
                        <option>Asistente</option>
                        <option>Coordinador</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <select 
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm outline-none"
                        value={currentTask}
                        onChange={(e) => {
                          const updatedVolunteers = volunteers.map(vol => 
                            vol.id === v.id ? { ...vol, assigned_task: e.target.value } : vol
                          );
                          setVolunteers(updatedVolunteers);
                        }}
                      >
                        {taskOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <input 
                          type="time" 
                          className="w-24 p-1 border border-slate-200 rounded text-[10px] outline-none focus:ring-1 focus:ring-voluntrack"
                          defaultValue="17:00"
                        />
                        <span className="text-slate-400 text-[10px]">-</span>
                        <input 
                          type="time" 
                          className="w-24 p-1 border border-slate-200 rounded text-[10px] outline-none focus:ring-1 focus:ring-voluntrack"
                          defaultValue="20:00"
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      <div className={cn(
                        "px-4 py-2 rounded-lg text-xs font-bold text-center border",
                        getStatusStyle(status)
                      )}>
                        {status}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredVolunteers.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500">
                    {isFiltered 
                      ? 'No se encontraron voluntarios con esta tarea asignada.' 
                      : 'No hay voluntarios registrados aún.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 flex items-center justify-between border-t border-slate-100">
          <div className="text-xs text-slate-500">
            Mostrando {filteredVolunteers.length} voluntarios
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <button className="p-1 rounded hover:bg-slate-100 text-slate-400"><ChevronLeft size={16} /></button>
              <button className="w-8 h-8 rounded bg-voluntrack text-white text-xs font-bold">1</button>
              <button className="w-8 h-8 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold">2</button>
              <button className="w-8 h-8 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold">3</button>
              <span className="px-2 text-slate-400">...</span>
              <button className="w-8 h-8 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold">15</button>
              <button className="p-1 rounded hover:bg-slate-100 text-slate-400"><ChevronRight size={16} /></button>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-all shadow-sm"
              >
                Crear tarea
              </button>
              <button 
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 bg-rose-500 text-white rounded-lg text-xs font-bold hover:bg-rose-600 transition-all shadow-sm"
              >
                Eliminar tarea
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
            <h2 className="text-xl font-bold text-slate-800">Crear nueva tarea</h2>
            <input 
              type="text" 
              placeholder="Nombre de la tarea"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
              value={newTaskName}
              onChange={(e) => setNewTaskName(e.target.value)}
              autoFocus
            />
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setShowCreateModal(false)}
                className="flex-1 py-2 border border-slate-200 rounded-lg font-bold text-slate-600 hover:bg-slate-50 transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={handleCreateTask}
                className="flex-1 py-2 bg-emerald-500 text-white rounded-lg font-bold hover:bg-emerald-600 transition-all"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Task Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
            <h2 className="text-xl font-bold text-slate-800">
              {showConfirmStep ? '¿Confirmar eliminación?' : 'Eliminar tarea'}
            </h2>
            
            {!showConfirmStep ? (
              <>
                <p className="text-sm text-slate-500">Seleccione la tarea que desea eliminar del catálogo:</p>
                <select 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-rose-500"
                  value={taskToDelete}
                  onChange={(e) => setTaskToDelete(e.target.value)}
                >
                  <option value="">Seleccionar tarea...</option>
                  {taskOptions.map(task => (
                    <option key={task} value={task}>{task}</option>
                  ))}
                </select>
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => {
                      setShowDeleteModal(false);
                      setTaskToDelete('');
                    }}
                    className="flex-1 py-2 border border-slate-200 rounded-lg font-bold text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={() => setShowConfirmStep(true)}
                    disabled={!taskToDelete}
                    className="flex-1 py-2 bg-rose-500 text-white rounded-lg font-bold hover:bg-rose-600 transition-all disabled:opacity-50"
                  >
                    Siguiente
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  Estás a punto de eliminar la tarea <span className="font-bold text-rose-600">"{taskToDelete}"</span>. 
                  Los voluntarios que tengan esta tarea pasarán a tener "Sin tarea asignada".
                </p>
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowConfirmStep(false)}
                    className="flex-1 py-2 border border-slate-200 rounded-lg font-bold text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    Atrás
                  </button>
                  <button 
                    onClick={handleDeleteTask}
                    className="flex-1 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition-all shadow-md"
                  >
                    Confirmar y Eliminar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
