import { useState, useEffect } from 'react';
import { Activity, Volunteer, Attendance } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ExcelJS from 'exceljs';

export default function AttendancePage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([]);
  const [selectedSede, setSelectedSede] = useState<string>('Lima - San Miguel');
  const [selectedActivity, setSelectedActivity] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('Febrero');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [loading, setLoading] = useState(false);
  const [isFiltered, setIsFiltered] = useState(false);

  const [attendanceGrid, setAttendanceGrid] = useState<Record<string, string>>({});
  const [displayDays, setDisplayDays] = useState<{ date: string, label: string, dayName: string }[]>([]);

  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const years = ['2020', '2021', '2022', '2023', '2024', '2025', '2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033', '2034', '2035'];

  const getDayName = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const calculateDays = () => {
    let daysList: { date: string, label: string, dayName: string }[] = [];
    
    if (selectedActivity) {
      const activity = activities.find(a => a.id.toString() === selectedActivity);
      if (activity && activity.start_date && activity.end_date) {
        const start = new Date(activity.start_date);
        const end = new Date(activity.end_date);
        let current = new Date(start);
        
        // Safety check to avoid infinite loops or too many columns
        let count = 0;
        while (current <= end && count < 62) { // Max 2 months
          const dateStr = current.toISOString().split('T')[0];
          daysList.push({
            date: dateStr,
            label: current.getDate().toString(),
            dayName: getDayName(current)
          });
          current.setDate(current.getDate() + 1);
          count++;
        }
      }
    } else {
      // Default to selected month/year
      const monthIndex = months.indexOf(selectedMonth);
      const yearNum = parseInt(selectedYear);
      const date = new Date(yearNum, monthIndex, 1);
      while (date.getMonth() === monthIndex) {
        const dateStr = date.toISOString().split('T')[0];
        daysList.push({
          date: dateStr,
          label: date.getDate().toString(),
          dayName: getDayName(date)
        });
        date.setDate(date.getDate() + 1);
      }
    }
    setDisplayDays(daysList);
  };

  useEffect(() => {
    fetch('/api/activities').then(res => res.json()).then(setActivities);
    fetchAllVolunteers();
  }, []);

  useEffect(() => {
    calculateDays();
  }, [selectedActivity, selectedMonth, selectedYear, activities]);

  const fetchAllVolunteers = () => {
    setLoading(true);
    fetch('/api/volunteers')
      .then(res => res.json())
      .then(data => {
        setVolunteers(data);
        setLoading(false);
      });
  };

  const handleAccept = async () => {
    setLoading(true);
    setIsFiltered(true);
    
    try {
      let url = '/api/volunteers';
      if (selectedActivity && selectedActivity !== '') {
        url = `/api/activities/${selectedActivity}/volunteers`;
      }
      
      const res = await fetch(url);
      const data = await res.json();
      
      // Further filter by Sede if needed
      const filtered = data.filter((v: any) => {
        if (selectedActivity) {
          const activity = activities.find(a => a.id.toString() === selectedActivity);
          if (activity && activity.location !== selectedSede) return false;
        }
        return true;
      });

      setVolunteers(filtered);
      
      // Fetch existing attendance for this activity if selected
      if (selectedActivity) {
        const attRes = await fetch(`/api/attendance?activity_id=${selectedActivity}`);
        const attData = await attRes.json();
        const newGrid: Record<string, string> = {};
        attData.forEach((att: Attendance) => {
          newGrid[`${att.volunteer_id}-${att.date}`] = att.status;
        });
        setAttendanceGrid(newGrid);
      } else {
        setAttendanceGrid({});
      }

    } catch (error) {
      console.error('Error filtering volunteers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'P': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'A': return 'bg-rose-50 text-rose-600 border-rose-200';
      case 'T': return 'bg-amber-50 text-amber-600 border-amber-200';
      default: return 'bg-slate-50 text-slate-400 border-slate-200';
    }
  };

  const handleStatusChange = (volunteerId: number, date: string, newStatus: string) => {
    setAttendanceGrid(prev => ({
      ...prev,
      [`${volunteerId}-${date}`]: newStatus
    }));
  };

  const handleSave = async () => {
    if (!selectedActivity) {
      alert('Por favor seleccione una actividad para guardar la asistencia.');
      return;
    }

    setLoading(true);
    try {
      const promises = Object.entries(attendanceGrid).map(([key, status]) => {
        const [volunteerId, date] = key.split('-');
        return fetch('/api/attendance', { 
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            volunteer_id: parseInt(volunteerId),
            activity_id: parseInt(selectedActivity),
            date,
            status
          })
        });
      });
      
      // Wait for all saves
      // Note: In a real app, you'd want a bulk save endpoint
      await Promise.all(promises);
      alert('Asistencia guardada exitosamente.');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error al guardar la asistencia.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Asistencia');

    // Add Title
    const titleCell = worksheet.getCell('A1');
    titleCell.value = `REPORTE DE ASISTENCIA - ${selectedMonth.toUpperCase()} ${selectedYear}`;
    titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.mergeCells(`A1:${String.fromCharCode(65 + 3 + displayDays.length)}1`);
    titleCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E293B' } // slate-800
    };

    // Add Headers
    const headerRow = worksheet.addRow(['#', 'Voluntario', 'DNI', 'Área', ...displayDays.map(d => `Día ${d.label}`)]);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF475569' } // slate-600
      };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // Add Data
    volunteers.forEach((v, idx) => {
      const rowData = [
        idx + 1,
        v.name,
        v.dni,
        v.department || 'STORE'
      ];
      displayDays.forEach(day => {
        rowData.push(attendanceGrid[`${v.id}-${day.date}`] || '-');
      });
      
      const row = worksheet.addRow(rowData);
      row.eachCell((cell, colNumber) => {
        cell.alignment = { vertical: 'middle', horizontal: colNumber <= 4 ? 'left' : 'center' };
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };

        // Conditional coloring for status
        if (colNumber > 4) {
          const status = cell.value;
          if (status === 'P') {
            cell.font = { color: { argb: 'FF059669' }, bold: true }; // emerald-600
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } }; // emerald-50
          } else if (status === 'A') {
            cell.font = { color: { argb: 'FFE11D48' }, bold: true }; // rose-600
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1F2' } }; // rose-50
          } else if (status === 'T') {
            cell.font = { color: { argb: 'FFD97706' }, bold: true }; // amber-600
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } }; // amber-50
          }
        }
      });
    });

    // Set column widths
    worksheet.getColumn(1).width = 5;  // #
    worksheet.getColumn(2).width = 35; // Voluntario
    worksheet.getColumn(3).width = 15; // DNI
    worksheet.getColumn(4).width = 15; // Área
    for (let i = 5; i <= 4 + displayDays.length; i++) {
      worksheet.getColumn(i).width = 6;
    }

    // Generate and download
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Asistencia_${selectedMonth}_${selectedYear}.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-voluntrack">Asistencia</h1>
        <nav className="text-sm text-slate-500 mt-1">
          Track / <span className="text-voluntrack">Asistencia</span> / Registro de Asistencia
        </nav>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <label className="text-sm font-semibold text-slate-700">Actividad</label>
          <select 
            value={selectedActivity}
            onChange={(e) => setSelectedActivity(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none bg-slate-50"
          >
            <option value="">Todas las actividades</option>
            {activities.map(activity => (
              <option key={activity.id} value={activity.id}>{activity.name}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 space-y-2">
          <label className="text-sm font-semibold text-slate-700">Sede</label>
          <select 
            value={selectedSede}
            onChange={(e) => setSelectedSede(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none bg-slate-50"
          >
            <option>Lima - San Miguel</option>
            <option>Lima - Miraflores</option>
            <option>Lima - Surco</option>
            <option>Lima - Centro</option>
            <option>Virtual</option>
          </select>
        </div>
        {!selectedActivity && (
          <>
            <div className="flex-1 space-y-2">
              <label className="text-sm font-semibold text-slate-700">Mes</label>
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none bg-slate-50"
              >
                {months.map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-sm font-semibold text-slate-700">Año</label>
              <select 
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-voluntrack outline-none bg-slate-50"
              >
                {years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </>
        )}
        <button 
          onClick={handleAccept}
          disabled={loading}
          className="px-8 py-2 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-sm disabled:opacity-50"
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
                <th className="p-4 text-xs font-bold text-slate-500 uppercase">Área</th>
                {displayDays.map((day) => (
                  <th key={day.date} className="p-2 text-center border-l border-slate-100 min-w-[45px]">
                    <div className="text-[10px] font-bold text-slate-400">{day.label}</div>
                    <div className="text-[10px] text-slate-500">{day.dayName}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {volunteers.map((v, idx) => (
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
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase">
                      {v.department || 'STORE'}
                    </span>
                  </td>
                  {displayDays.map((day) => {
                    const status = attendanceGrid[`${v.id}-${day.date}`] || '';
                    return (
                      <td key={day.date} className="p-1 text-center border-l border-slate-100">
                        <select
                          value={status}
                          onChange={(e) => handleStatusChange(v.id, day.date, e.target.value)}
                          className={cn(
                            "w-8 h-8 mx-auto rounded flex items-center justify-center text-[10px] font-bold outline-none border appearance-none text-center cursor-pointer transition-all",
                            getStatusColor(status)
                          )}
                        >
                          <option value="">-</option>
                          <option value="P">P</option>
                          <option value="A">A</option>
                          <option value="T">T</option>
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 flex items-center justify-between border-t border-slate-100">
          <div className="text-xs text-slate-500">Mostrando {volunteers.length} voluntarios</div>
          <div className="flex items-center gap-1">
            <button className="p-1 rounded hover:bg-slate-100 text-slate-400"><ChevronLeft size={16} /></button>
            <button className="w-8 h-8 rounded bg-voluntrack text-white text-xs font-bold">1</button>
            <button className="w-8 h-8 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold">2</button>
            <button className="w-8 h-8 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold">3</button>
            <span className="px-2 text-slate-400">...</span>
            <button className="w-8 h-8 rounded hover:bg-slate-100 text-slate-600 text-xs font-bold">15</button>
            <button className="p-1 rounded hover:bg-slate-100 text-slate-400"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-sm font-bold text-slate-700 mb-4">Leyenda de estatus</h3>
        <div className="flex gap-8">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-emerald-500"></div>
            <span className="text-xs font-medium text-slate-600"><span className="font-bold">P</span> Presente</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-rose-500"></div>
            <span className="text-xs font-medium text-slate-600"><span className="font-bold">A</span> Ausente</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-amber-500"></div>
            <span className="text-xs font-medium text-slate-600"><span className="font-bold">T</span> Tardanza</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={handleSave}
          disabled={loading}
          className="px-8 py-2 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-sm disabled:opacity-50"
        >
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
        <button 
          onClick={handleExport}
          className="px-8 py-2 bg-voluntrack text-white rounded-lg font-bold hover:bg-voluntrack/90 transition-all shadow-sm"
        >
          Exportar
        </button>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
