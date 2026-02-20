import { useState, useEffect, ChangeEvent, useRef, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Volunteer, Activity } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Phone, 
  User, 
  Calendar, 
  MapPin, 
  ArrowLeft, 
  Award, 
  Clock,
  Briefcase,
  X,
  Info,
  CheckCircle2,
  Edit,
  Save,
  Camera,
  Upload
} from 'lucide-react';

interface VolunteerWithActivities extends Volunteer {
  activities: Activity[];
}

interface ActivityDetail extends Activity {
  volunteerStats?: {
    attendanceCount: number;
    totalHours: number;
  };
}

export default function VolunteerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [volunteer, setVolunteer] = useState<VolunteerWithActivities | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState<ActivityDetail | null>(null);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<Partial<Volunteer>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`/api/volunteers/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setVolunteer(data);
        setLoading(false);
      })
      .catch(() => {
        setVolunteer(null);
        setLoading(false);
      });
  }, [id]);

  const handleActivityClick = (activityId: number) => {
    setLoadingActivity(true);
    fetch(`/api/activities/${activityId}?volunteer_id=${id}`)
      .then(res => res.json())
      .then(data => {
        setSelectedActivity(data);
        setLoadingActivity(false);
      })
      .catch(() => setLoadingActivity(false));
  };

  const handleEditClick = () => {
    if (volunteer) {
      setEditFormData({
        name: volunteer.name,
        dni: volunteer.dni,
        email: volunteer.email,
        phone: volunteer.phone,
        registration_date: volunteer.registration_date,
        department: volunteer.department,
        activity_type: volunteer.activity_type,
        photo: volunteer.photo
      });
      setIsEditModalOpen(true);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setEditFormData({ ...editFormData, photo: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/volunteers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editFormData)
    });
    if (res.ok) {
      fetch(`/api/volunteers/${id}`)
        .then(res => res.json())
        .then(data => {
          setVolunteer(data);
          setIsEditModalOpen(false);
        });
    }
  };

  if (loading) return <div className="p-8 text-center">Cargando perfil...</div>;
  if (!volunteer) return <div className="p-8 text-center">Voluntario no encontrado</div>;

  const initials = (volunteer.name || '??').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 relative"
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-all"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-voluntrack">Perfil del Voluntario</h1>
          <nav className="text-sm text-slate-500 mt-1">
            Gestionar / Voluntario / <span className="text-voluntrack">{volunteer.name}</span>
          </nav>
        </div>
        <button 
          onClick={handleEditClick}
          className="flex items-center gap-2 px-6 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm"
        >
          <Edit size={18} className="text-voluntrack" />
          Editar Perfil
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Profile Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="h-32 bg-voluntrack"></div>
            <div className="px-6 pb-6">
              <div className="relative -mt-12 mb-4">
                <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-md">
                  {volunteer.photo ? (
                    <img 
                      src={volunteer.photo} 
                      alt={volunteer.name}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-slate-100 flex items-center justify-center text-3xl font-bold text-voluntrack">
                      {initials}
                    </div>
                  )}
                </div>
              </div>
              <h2 className="text-xl font-bold text-slate-800">{volunteer.name}</h2>
              <p className="text-sm text-slate-500 mb-4">{volunteer.department || 'Sin departamento'}</p>
              
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Mail size={16} className="text-slate-400" />
                  <span>{volunteer.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Phone size={16} className="text-slate-400" />
                  <span>{volunteer.phone || 'No registrado'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <User size={16} className="text-slate-400" />
                  <span>DNI: {volunteer.dni}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Calendar size={16} className="text-slate-400" />
                  <span>Registrado el {volunteer.registration_date}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Estadísticas</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl text-center">
                <div className="text-2xl font-bold text-voluntrack">{volunteer.activities.length}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Actividades</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl text-center">
                <div className="text-2xl font-bold text-emerald-600">48</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Horas</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Details & Activities */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Briefcase size={20} className="text-voluntrack" />
              Información de Voluntariado
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InfoItem label="Tipo de Actividad" value={volunteer.activity_type || 'Presencial'} />
              <InfoItem label="Sede Principal" value="Lima - San Miguel" />
              <InfoItem label="Estado" value="Activo" />
              <InfoItem label="Nivel" value="Senior" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Award size={20} className="text-voluntrack" />
              Actividades en las que participa
            </h3>
            <div className="space-y-4">
              {volunteer.activities.length > 0 ? (
                volunteer.activities.map(activity => (
                  <button 
                    key={activity.id} 
                    onClick={() => handleActivityClick(activity.id)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:bg-slate-100 hover:border-voluntrack/20 transition-all text-left group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-voluntrack/10 rounded-lg flex items-center justify-center text-voluntrack group-hover:bg-voluntrack group-hover:text-white transition-all">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <div className="font-bold text-slate-800 group-hover:text-voluntrack transition-colors">{activity.name}</div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <MapPin size={12} />
                          <span>{activity.location}</span>
                          <span className="mx-1">•</span>
                          <Clock size={12} />
                          <span>{activity.start_date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">Completado</span>
                      <Info size={16} className="text-slate-300 group-hover:text-voluntrack transition-colors" />
                    </div>
                  </button>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400">
                  Este voluntario aún no ha participado en actividades.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Activity Detail Modal */}
      <AnimatePresence>
        {selectedActivity && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-voluntrack text-white">
                <div className="flex items-center gap-3">
                  <Calendar size={24} />
                  <h3 className="font-bold text-lg">Detalle de Actividad</h3>
                </div>
                <button 
                  onClick={() => setSelectedActivity(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div>
                  <h4 className="text-2xl font-bold text-slate-800 mb-2">{selectedActivity.name}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{selectedActivity.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-6 py-6 border-y border-slate-100">
                  <InfoItem label="Responsable" value={selectedActivity.responsible || 'N/A'} />
                  <InfoItem label="Ubicación" value={selectedActivity.location} />
                  <InfoItem label="Fecha Inicio" value={selectedActivity.start_date} />
                  <InfoItem label="Fecha Fin" value={selectedActivity.end_date} />
                </div>

                <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-emerald-500 rounded-lg text-white">
                      <CheckCircle2 size={20} />
                    </div>
                    <h5 className="font-bold text-emerald-900">Participación del Voluntario</h5>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100">
                      <div className="text-2xl font-bold text-emerald-600">
                        {selectedActivity.volunteerStats?.attendanceCount || 0}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Asistencias</div>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-emerald-100">
                      <div className="text-2xl font-bold text-emerald-600">
                        {selectedActivity.volunteerStats?.totalHours || 0}h
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Horas Totales</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setSelectedActivity(null)}
                  className="px-6 py-2 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 transition-all"
                >
                  Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Volunteer Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-800 text-white">
                <div className="flex items-center gap-3">
                  <Edit size={24} />
                  <h3 className="font-bold text-lg">Editar Perfil</h3>
                </div>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleUpdateSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                {/* Photo Edit */}
                <div className="flex flex-col items-center space-y-4">
                  <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-slate-100 shadow-md">
                      {editFormData.photo ? (
                        <img src={editFormData.photo} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                          <Camera size={32} />
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload size={24} className="text-white" />
                    </div>
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <p className="text-xs font-bold text-slate-400 uppercase">Click para cambiar foto</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Nombre Completo</label>
                    <input 
                      type="text" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-voluntrack"
                      value={editFormData.name || ''}
                      onChange={e => setEditFormData({...editFormData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">DNI</label>
                    <input 
                      type="text" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-voluntrack"
                      value={editFormData.dni || ''}
                      onChange={e => setEditFormData({...editFormData, dni: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Email</label>
                    <input 
                      type="email" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-voluntrack"
                      value={editFormData.email || ''}
                      onChange={e => setEditFormData({...editFormData, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Teléfono</label>
                    <input 
                      type="text" 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-voluntrack"
                      value={editFormData.phone || ''}
                      onChange={e => setEditFormData({...editFormData, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Departamento</label>
                    <select 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-voluntrack"
                      value={editFormData.department || ''}
                      onChange={e => setEditFormData({...editFormData, department: e.target.value})}
                    >
                      <option value="STORE">Store</option>
                      <option value="PLANNING & BILLING">Planning & Billing</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Tipo de Actividad</label>
                    <select 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-voluntrack"
                      value={editFormData.activity_type || ''}
                      onChange={e => setEditFormData({...editFormData, activity_type: e.target.value})}
                    >
                      <option value="PRESENCIAL">Presencial</option>
                      <option value="VIRTUAL">Virtual</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-6 border-t border-slate-100">
                  <button 
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex items-center gap-2 px-8 py-2 bg-voluntrack text-white font-bold rounded-xl hover:bg-voluntrack/90 transition-all shadow-md"
                  >
                    <Save size={18} />
                    Guardar Cambios
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function InfoItem({ label, value }: { label: string, value: string }) {
  return (
    <div>
      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</div>
      <div className="text-slate-700 font-medium">{value}</div>
    </div>
  );
}
