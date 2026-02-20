import { useState, useEffect } from 'react';
import { Activity } from '../types';
import { FileText, Download, Search } from 'lucide-react';
import ExcelJS from 'exceljs';

export default function ActivityReportsPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/activities').then(res => res.json()).then(setActivities);
  }, []);

  const handleExportActivity = async (activity: Activity) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/activities/${activity.id}/volunteers`);
      const volunteers = await res.json();

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Reporte de Actividad');

      // Title
      const titleCell = worksheet.getCell('A1');
      titleCell.value = `REPORTE DE ACTIVIDAD: ${activity.name.toUpperCase()}`;
      titleCell.font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
      titleCell.alignment = { horizontal: 'center' };
      worksheet.mergeCells('A1:E1');
      titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };

      // Info
      worksheet.addRow(['Responsable:', activity.responsible]);
      worksheet.addRow(['Ubicación:', activity.location]);
      worksheet.addRow(['Fecha:', `${activity.start_date} - ${activity.end_date}`]);
      worksheet.addRow([]);

      // Headers
      const headerRow = worksheet.addRow(['#', 'Nombre del Voluntario', 'DNI', 'Departamento', 'Estado']);
      headerRow.eachCell(cell => {
        cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF475569' } };
        cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });

      // Data
      volunteers.forEach((v: any, idx: number) => {
        const row = worksheet.addRow([idx + 1, v.name, v.dni, v.department, 'Activo']);
        row.eachCell(cell => {
          cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        });
      });

      worksheet.getColumn(2).width = 40;
      worksheet.getColumn(3).width = 15;
      worksheet.getColumn(4).width = 20;

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Reporte_Actividad_${activity.name.replace(/\s+/g, '_')}.xlsx`;
      a.click();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-voluntrack">Reporte por Actividad</h1>
        <p className="text-slate-500">Genera reportes detallados de voluntarios por cada actividad.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map(activity => (
          <div key={activity.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-voluntrack/10 rounded-lg text-voluntrack">
                <FileText size={24} />
              </div>
              <button 
                onClick={() => handleExportActivity(activity)}
                className="p-2 text-slate-400 hover:text-voluntrack transition-colors"
                title="Descargar Excel"
              >
                <Download size={20} />
              </button>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">{activity.name}</h3>
            <p className="text-sm text-slate-500 mb-4 line-clamp-2">{activity.description}</p>
            <div className="space-y-2 border-t border-slate-100 pt-4">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Responsable:</span>
                <span className="font-medium text-slate-700">{activity.responsible}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Voluntarios:</span>
                <span className="font-medium text-slate-700">{activity.volunteer_count}</span>
              </div>
            </div>
            <button 
              onClick={() => handleExportActivity(activity)}
              className="w-full mt-6 py-2 bg-slate-50 text-slate-600 rounded-lg text-sm font-bold hover:bg-voluntrack hover:text-white transition-all border border-slate-200"
            >
              Generar Reporte Excel
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
