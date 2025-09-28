import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AppProvider } from './contexts/AppContext'
import { NotificationProvider } from './contexts/NotificationContext'
import { ActivityProvider } from './contexts/ActivityContext'
import { UIProvider } from './contexts/UIContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout/Layout'
import Dashboard from './pages'
import EmployeeManagement from './pages/EmployeeManagement'
import BenefitPackageManagement from './pages/BenefitPackageManagement'
import BenefitUsageManagement from './pages/BenefitUsageManagement'
import Reports from './pages/Reports'
import Settings from './pages/Settings.tsx'
import SearchManagement from './pages/SearchManagement'
import Login from './pages/Login'
import Register from './pages/Register'
import './App.css'

function App() {
  return (
    <UIProvider>
      <AuthProvider>
        <AppProvider>
          <NotificationProvider>
            <ActivityProvider>
              <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="employees" element={<EmployeeManagement />} />
              <Route path="benefit-packages" element={<BenefitPackageManagement />} />
              <Route path="benefit-usage" element={<BenefitUsageManagement />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<Settings />} />
              <Route path="search" element={<SearchManagement />} />
            </Route>
          </Routes>
        </ActivityProvider>
        </NotificationProvider>
      </AppProvider>
    </AuthProvider>
    </UIProvider>
  )
}

export default App