import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// ================= PUBLIC PAGES =================
import LandingPage from './pages/public/LandingPage';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';
import NotFound from './pages/public/NotFound';

// ================= STUDENT PAGES =================
import StudentDashboard from './pages/student/StudentDashboard';
import EventList from './pages/student/EventList';
import EventDetails from './pages/student/EventDetail';
import MyTickets from './pages/student/MyTickets';
import Schedule from './pages/student/Schedule';
import Profile from './pages/student/Profile';

// ================= VOLUNTEER PAGES =================
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard'; 
// 👇 Fix 1: Iska naam change karke VolunteerManageEvents kar diya
import VolunteerManageEvents from './pages/volunteer/ManageEvents'; 
import VolunteerSchedule from './pages/volunteer/VolunteerSchedule';
import VolunteerReports from './pages/volunteer/VolunteerReports';
import VolunteerProfile from './pages/volunteer/VolunteerProfile'; 
import VolunteerAttendance from './pages/volunteer/VolunteerAttendance';

// ================= ADMIN PAGES =================
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminManageEvents from './pages/admin/ManageEvents';
import ManageUsers from './pages/admin/ManageUsers';
import AddStudent from './pages/admin/AddStudent';
import CreateEvent from './pages/admin/CreateEvent';
import AdminAttendance from './pages/admin/AdminAttendance';
import AdminSchedule from './pages/admin/AdminSchedule';
import AdminReports from './pages/admin/AdminReports';
import AdminProfile from './pages/admin/AdminProfile';

// ================= TEACHER PAGES =================
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherApprovals from './pages/teacher/TeacherApprovals';
import TeacherManageEvents from './pages/teacher/ManageEvents'; 
import TeacherSchedule from './pages/teacher/TeacherSchedule';
import TeacherProfile from "./pages/teacher/TeacherProfile";
import TeacherAttendance from "./pages/teacher/TeacherAttendance";
import ProtectedRoute from './components/common/ProtectedRoute';

export default function App() {
  React.useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.replace('#', '?'));
      const accessToken = params.get('access_token');
      const type = params.get('type');

      if (type === 'recovery' && accessToken) {
        localStorage.setItem('token', accessToken);
        // Clear the URL hash fragment
        window.history.replaceState(null, '', window.location.pathname);
        window.location.href = '/reset-password';
      }
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT', 'VOLUNTEER', 'EVENT_HEAD']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/events" element={<ProtectedRoute allowedRoles={['STUDENT', 'VOLUNTEER', 'EVENT_HEAD']}><EventList /></ProtectedRoute>} />
        <Route path="/student/events/:id" element={<ProtectedRoute allowedRoles={['STUDENT', 'VOLUNTEER', 'EVENT_HEAD']}><EventDetails /></ProtectedRoute>} />
        <Route path="/student/tickets" element={<ProtectedRoute allowedRoles={['STUDENT', 'VOLUNTEER', 'EVENT_HEAD']}><MyTickets /></ProtectedRoute>} />
        <Route path="/student/schedule" element={<ProtectedRoute allowedRoles={['STUDENT', 'VOLUNTEER', 'EVENT_HEAD']}><Schedule /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['STUDENT', 'VOLUNTEER', 'EVENT_HEAD']}><Profile /></ProtectedRoute>} />

        {/* Volunteer Routes */}
        <Route path="/volunteer/dashboard" element={<ProtectedRoute allowedRoles={['VOLUNTEER', 'EVENT_HEAD']}><VolunteerDashboard /></ProtectedRoute>} />  
        <Route path="/volunteer/manage-events" element={<ProtectedRoute allowedRoles={['VOLUNTEER', 'EVENT_HEAD']}><VolunteerManageEvents /></ProtectedRoute>} />
        <Route path="/volunteer/schedule" element={<ProtectedRoute allowedRoles={['VOLUNTEER', 'EVENT_HEAD']}><VolunteerSchedule /></ProtectedRoute>} />
        <Route path="/volunteer/reports" element={<ProtectedRoute allowedRoles={['VOLUNTEER', 'EVENT_HEAD']}><VolunteerReports /></ProtectedRoute>} />
        <Route path="/volunteer/profile" element={<ProtectedRoute allowedRoles={['VOLUNTEER', 'EVENT_HEAD']}><VolunteerProfile /></ProtectedRoute>} />
        <Route path="/volunteer/attendance" element={<ProtectedRoute allowedRoles={['VOLUNTEER', 'EVENT_HEAD']}><VolunteerAttendance /></ProtectedRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/manage-events" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminManageEvents /></ProtectedRoute>} />
        <Route path="/admin/manage-users" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/add-student" element={<ProtectedRoute allowedRoles={['ADMIN']}><AddStudent /></ProtectedRoute>} />
        <Route path="/admin/create-event" element={<ProtectedRoute allowedRoles={['ADMIN']}><CreateEvent /></ProtectedRoute>} />
        <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAttendance /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminSchedule /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminProfile /></ProtectedRoute>} />

        {/* Teacher Routes */}
        <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/approvals" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherApprovals /></ProtectedRoute>} />
        <Route path="/teacher/manage-events" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherManageEvents /></ProtectedRoute>} />
        <Route path="/teacher/schedule" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherSchedule /></ProtectedRoute>} />
        <Route path="/teacher/profile" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherProfile /></ProtectedRoute>} />
        <Route path="/teacher/attendance" element={<ProtectedRoute allowedRoles={['TEACHER']}><TeacherAttendance /></ProtectedRoute>} />

        {/* Wildcard 404 Route */}
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}