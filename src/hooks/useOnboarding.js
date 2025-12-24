import { useState, useEffect } from 'react'
import { supabase } from '../config/supabase'

export const useOnboarding = () => {
  const [onboardingComplete, setOnboardingComplete] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkOnboardingStatus()
  }, [])

  const checkOnboardingStatus = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        setOnboardingComplete(false)
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('user_preferences')
        .select('onboarding_completed')
        .eq('user_id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking onboarding:', error)
      }

      setOnboardingComplete(data?.onboarding_completed || false)
    } catch (error) {
      console.error('Error:', error)
      setOnboardingComplete(false)
    } finally {
      setLoading(false)
    }
  }

  return { onboardingComplete, loading, refresh: checkOnboardingStatus }
}