import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword' // ADD THIS IMPORT
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Performance from './pages/Performance'
import WeeklyView from './pages/WeeklyView'
import ManageHabits from './pages/ManageHabits'
import ProtectedRoute from './components/ProtectedRoute'
import OnboardingCheck from './components/OnboardingCheck'
import { useAuth } from './contexts/AuthContext'

function App() {
  const { user } = useAuth()

  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route 
          path="/" 
          element={
            user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          } 
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        {/* ADD THIS ROUTE - No ProtectedRoute needed as it uses token from email */}
        <Route path="/reset-password" element={<ResetPassword />} />
        
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <Onboarding />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <OnboardingCheck>
                <Dashboard />
              </OnboardingCheck>
            </ProtectedRoute>
          }
        />
        <Route
          path="/performance"
          element={
            <ProtectedRoute>
              <OnboardingCheck>
                <Performance />
              </OnboardingCheck>
            </ProtectedRoute>
          }
        />
        <Route
          path="/weekly"
          element={
            <ProtectedRoute>
              <OnboardingCheck>
                <WeeklyView />
              </OnboardingCheck>
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage-habits"
          element={
            <ProtectedRoute>
              <OnboardingCheck>
                <ManageHabits />
              </OnboardingCheck>
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  )
}

export default App