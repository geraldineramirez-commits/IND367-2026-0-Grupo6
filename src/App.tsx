import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import AttendancePage from './pages/AttendancePage';
import TasksPage from './pages/TasksPage';
import VolunteerFormPage from './pages/VolunteerFormPage';
import ActivityFormPage from './pages/ActivityFormPage';
import DashboardPage from './pages/DashboardPage';
import ActivitiesListPage from './pages/ActivitiesListPage';
import VolunteersListPage from './pages/VolunteersListPage';
import VolunteerProfilePage from './pages/VolunteerProfilePage';
import ReportsPage from './pages/ReportsPage';
import ActivityReportsPage from './pages/ActivityReportsPage';
import VolunteerReportsPage from './pages/VolunteerReportsPage';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/activities" element={<ActivitiesListPage />} />
          <Route path="/activities/new" element={<ActivityFormPage />} />
          <Route path="/volunteers" element={<VolunteersListPage />} />
          <Route path="/volunteers/new" element={<VolunteerFormPage />} />
          <Route path="/volunteers/:id" element={<VolunteerProfilePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/reports/activities" element={<ActivityReportsPage />} />
          <Route path="/reports/volunteers" element={<VolunteerReportsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}
