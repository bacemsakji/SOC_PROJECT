import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { DoctorDashboard } from './pages/DoctorDashboard';
import { PatientsPage } from './pages/PatientsPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { EmergenciesPage } from './pages/EmergenciesPage';
import { PatientPortalPage } from './pages/PatientPortalPage';
import { ArchitecturePage } from './pages/ArchitecturePage';

const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<Protected><AdminDashboard /></Protected>} />
          <Route path="/doctor" element={<Protected><DoctorDashboard /></Protected>} />
          <Route path="/patients" element={<Protected><PatientsPage /></Protected>} />
          <Route path="/appointments" element={<Protected><AppointmentsPage /></Protected>} />
          <Route path="/monitoring" element={<Protected><MonitoringPage /></Protected>} />
          <Route path="/emergencies" element={<Protected><EmergenciesPage /></Protected>} />
          <Route path="/portal" element={<Protected><PatientPortalPage /></Protected>} />
          <Route path="/architecture" element={<Protected><ArchitecturePage /></Protected>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
