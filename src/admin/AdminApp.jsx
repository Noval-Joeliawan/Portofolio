import { Routes, Route, Navigate } from 'react-router-dom'
import Background from '../components/Background'
import { AuthProvider } from './hooks/useAuth'
import { ToastProvider } from './components/Toast'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminLayout } from './components/AdminLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProfileManager from './pages/ProfileManager'
import ProjectsManager from './pages/ProjectsManager'
import CertificatesManager from './pages/CertificatesManager'
import SkillsManager from './pages/SkillsManager'
import SiteSettings from './pages/SiteSettings'

// Sub-aplikasi admin. Dipasang di route /admin/* oleh App.jsx.
export default function AdminApp() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Background />
        <Routes>
          <Route path="login" element={<Login />} />
          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="profile" element={<ProfileManager />} />
            <Route path="projects" element={<ProjectsManager />} />
            <Route path="certificates" element={<CertificatesManager />} />
            <Route path="skills" element={<SkillsManager />} />
            <Route path="settings" element={<SiteSettings />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}
