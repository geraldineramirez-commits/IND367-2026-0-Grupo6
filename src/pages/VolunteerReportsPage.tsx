import { useState, useEffect } from 'react';
import { Volunteer } from '../types';
import { Users, Download, Search, Mail, Phone } from 'lucide-react';
import ExcelJS from 'exceljs';

export default function VolunteerReportsPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/api/volunteers').then(res => res.json()).then(setVolunteers);
  }, []);

  const filteredVolunteers = volunteers.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.dni.includes(searchTerm)
  );

  const handleExportVolunteer = async (volunteer: Volunteer) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Perfil del Voluntario');

    // Header
    const titleCell = worksheet.getCell('A1');
    titleCell.value = `REPORTE INDIVIDUAL: ${volunteer.name.toUpperCase()}`;
    titleCell.font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.alignment = { horizontal: 'center' };
    worksheet.mergeCells('A1:D1');
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };

    // Data
    worksheet.addRow([]);
    worksheet.addRow(['INFORMACIÓN PERSONAL']);
    worksheet.getRow(3).font = { bold: true };
    
    worksheet.addRow(['Nombre Completo:', volunteer.name]);
    worksheet.addRow(['DNI:', volunteer.dni]);
    worksheet.addRow(['Email:', volunteer.email]);
    worksheet.addRow(['Teléfono:', volunteer.phone]);
    worksheet.addRow(['Departamento:', volunteer.department]);
    worksheet.addRow(['Fecha Registro:', volunteer.registration_date]);

    // Borders and formatting
    worksheet.getColumn(1).width = 20;
    worksheet.getColumn(2).width = 40;

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_Voluntario_${volunteer.name.replace(/\s+/g, '_')}.xlsx`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-voluntrack">Reporte del Voluntario</h1>
          <p className="text-slate-500">Consulta y descarga la ficha técnica individual de cada voluntario.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por nombre o DNI..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none w-full md:w-80"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Voluntario</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">DNI</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Contacto</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase">Departamento</th>
              <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {filteredVolunteers.map((v) => (
              <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50 transition-all">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-voluntrack/10 flex items-center justify-center text-voluntrack font-bold text-xs">
                      {v.name[0]}
                    </div>
                    <span className="text-sm font-bold text-slate-800">{v.name}</span>
                  </div>
                </td>
                <td className="p-4 text-sm text-slate-600 font-mono">{v.dni}</td>
                <td className="p-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Mail size={10} /> {v.email}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Phone size={10} /> {v.phone}
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase">
                    {v.department}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => handleExportVolunteer(v)}
                    className="inline-flex items-center gap-2 px-4 py-1.5 bg-voluntrack text-white rounded-lg text-xs font-bold hover:bg-voluntrack/90 transition-all"
                  >
                    <Download size={14} /> Exportar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
