import { Navigate } from 'react-router-dom'
import { useOnboarding } from '../hooks/useOnboarding'
import LoadingSpinner from './LoadingSpinner'

const OnboardingCheck = ({ children }) => {
  const { onboardingComplete, loading } = useOnboarding()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!onboardingComplete) {
    return <Navigate to="/onboarding" />
  }

  return children
}

export default OnboardingCheck