import { useState, useRef, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, X, Upload } from 'lucide-react';

export default function VolunteerFormPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    dni: '',
    email: '',
    phone: '',
    registration_date: new Date().toISOString().split('T')[0],
    department: '',
    activity_type: '',
    photo: ''
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData({ ...formData, photo: base64String });
        setPreviewUrl(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setFormData({ ...formData, photo: '' });
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const res = await fetch('/api/volunteers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      navigate('/volunteers');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-voluntrack">Registrar voluntario</h1>
        <nav className="text-sm text-slate-500 mt-1">
          Gestionar / <span className="text-voluntrack">Voluntario</span> / Registrar voluntario
        </nav>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Photo Upload Section */}
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 space-y-4">
            <div className="relative">
              {previewUrl ? (
                <div className="relative">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-32 h-32 rounded-2xl object-cover shadow-md border-2 border-white"
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-32 h-32 rounded-2xl bg-slate-200 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-300 transition-all border-2 border-white shadow-inner"
                >
                  <Camera size={32} />
                  <span className="text-[10px] font-bold mt-2 uppercase">Subir Foto</span>
                </div>
              )}
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-slate-700">Foto del voluntario (Opcional)</p>
              <p className="text-xs text-slate-400 mt-1">Formatos permitidos: JPG, PNG. Máx 2MB.</p>
            </div>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            {!previewUrl && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
              >
                <Upload size={16} />
                Seleccionar archivo
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Nombre y apellidos del voluntario</label>
            <input
              type="text"
              placeholder="Ingresar el nombre y apellidos del voluntario"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">DNI / Documento Nacional de Identidad</label>
              <input
                type="text"
                placeholder="Ingresar el número de DNI"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.dni}
                onChange={e => setFormData({...formData, dni: e.target.value})}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Correo electrónico</label>
              <input
                type="email"
                placeholder="voluntario@ejemplo.com"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Número de teléfono</label>
              <input
                type="text"
                placeholder="+51 900 000 000"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Fecha de registro</label>
              <input
                type="date"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.registration_date}
                onChange={e => setFormData({...formData, registration_date: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Departamento / Área</label>
              <select 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.department}
                onChange={e => setFormData({...formData, department: e.target.value})}
              >
                <option value="">Seleccionar departamento</option>
                <option value="STORE">Store</option>
                <option value="PLANNING & BILLING">Planning & Billing</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Tipo de actividad</label>
              <select 
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none transition-all"
                value={formData.activity_type}
                onChange={e => setFormData({...formData, activity_type: e.target.value})}
              >
                <option value="">Seleccionar actividad</option>
                <option value="PRESENCIAL">Presencial</option>
                <option value="VIRTUAL">Virtual</option>
              </select>
            </div>
          </div>

          <div className="flex justify-between pt-4">
            <button
              type="submit"
              className="px-8 py-3 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-md"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => navigate('/volunteers')}
              className="px-8 py-3 border border-voluntrack text-voluntrack rounded-lg font-bold hover:bg-voluntrack/5 transition-all"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <div className="text-center text-[10px] text-slate-400 mt-8">
        © 2024 VolunTrack. Todos los derechos reservados.
      </div>
    </div>
  );
}
