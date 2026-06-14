import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import RequireRole from './components/RequireRole'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import AdminDashboard from './pages/admin/AdminDashboard'
import StoreManagement from './pages/admin/StoreManagement'
import UserDetail from './pages/admin/UserDetail'
import UserManagement from './pages/admin/UserManagement'
import LoginPage from './pages/auth/LoginPage'
import PasswordUpdatePage from './pages/auth/PasswordUpdatePage'
import SignupPage from './pages/auth/SignupPage'
import NotFoundPage from './pages/NotFoundPage'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import UserProfile from './pages/profile/UserProfile'
import StoreDetail from './pages/stores/StoreDetail'
import StoreList from './pages/stores/StoreList'
import { getHomeRoute } from './utils/helpers'

const theme = createTheme({
  palette: {
    primary: { main: '#1565c0' },
    secondary: { main: '#00838f' },
  },
})

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={getHomeRoute(user.role)} replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/password" element={<PasswordUpdatePage />} />
        <Route path="/stores" element={<StoreList />} />
        <Route path="/stores/:id" element={<StoreDetail />} />

        <Route
          path="/admin"
          element={
            <RequireRole roles={['admin']}>
              <AdminDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireRole roles={['admin']}>
              <UserManagement />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users/:id"
          element={
            <RequireRole roles={['admin']}>
              <UserDetail />
            </RequireRole>
          }
        />
        <Route
          path="/admin/stores"
          element={
            <RequireRole roles={['admin']}>
              <StoreManagement />
            </RequireRole>
          }
        />
        <Route
          path="/owner"
          element={
            <RequireRole roles={['owner']}>
              <OwnerDashboard />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
