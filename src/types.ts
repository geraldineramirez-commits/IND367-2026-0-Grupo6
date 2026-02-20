export interface Volunteer {
  id: number;
  name: string;
  dni: string;
  email: string;
  phone: string;
  registration_date: string;
  department: string;
  activity_type: string;
  photo?: string;
}

export interface Activity {
  id: number;
  name: string;
  description: string;
  responsible: string;
  location: string;
  volunteer_count: number;
  start_date: string;
  end_date: string;
}

export interface Attendance {
  id: number;
  volunteer_id: number;
  activity_id: number;
  date: string;
  status: 'P' | 'A' | 'T' | 'NA';
}

export interface Task {
  id: number;
  volunteer_id: number;
  activity_id: number;
  role: string;
  assigned_task: string;
  schedule: string;
  status: 'Asignado' | 'Pendiente' | 'Sin tarea';
}
