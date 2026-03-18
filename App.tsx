import { useState, useEffect } from 'react'
import { View, ActivityIndicator } from 'react-native'
import { supabase } from './src/lib/supabase'
import OnboardingScreen   from './src/screens/auth/OnboardingScreen'
import LoginScreen        from './src/screens/auth/LoginScreen'
import RegisterScreen     from './src/screens/auth/RegisterScreen'
import HomeScreen         from './src/screens/traveler/HomeScreen'
import TripDetailScreen   from './src/screens/traveler/TripDetailScreen'
import ProfileScreen      from './src/screens/traveler/ProfileScreen'
import AgencyDashboard    from './src/screens/agency/AgencyDashboard'
import AddTripScreen      from './src/screens/agency/AddTripScreen'
import { type Lang }       from './src/i18n'

type Screen =
  | 'loading' | 'onboarding' | 'login' | 'register'
  | 'home' | 'tripDetail' | 'profile'
  | 'agencyDashboard' | 'addTrip'

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading')
  const [lang, setLang] = useState<Lang>('fr')
  const [role, setRole] = useState<'traveler'|'agency'>('traveler')
  const [userName, setUserName] = useState('')
  const [selectedTripId, setSelectedTripId] = useState('')

  const goHomeForRole = (r: 'traveler'|'agency') =>
    setScreen(r === 'agency' ? 'agencyDashboard' : 'home')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        supabase.from('profiles').select('full_name,role,language')
          .eq('id', session.user.id).single()
          .then(({ data }) => {
            const r = (data?.role ?? 'traveler') as 'traveler'|'agency'
            setUserName(data?.full_name ?? '')
            setRole(r)
            setLang((data?.language ?? 'fr') as Lang)
            goHomeForRole(r)
          })
      } else {
        setScreen('onboarding')
      }
    })
  }, [])

  const handleLoginSuccess = async () => {
    const { data } = await supabase.auth.getUser()
    if (data.user) {
      const { data: p } = await supabase.from('profiles')
        .select('full_name,role').eq('id', data.user.id).single()
      setUserName(p?.full_name ?? '')
      const r = (p?.role ?? 'traveler') as 'traveler'|'agency'
      setRole(r)
      goHomeForRole(r)
    }
  }

  if (screen === 'loading') return (
    <View style={{ flex:1, backgroundColor:'#0A2342',
                   alignItems:'center', justifyContent:'center' }}>
      <ActivityIndicator size="large" color="#C85A1A" />
    </View>
  )

  if (screen === 'onboarding') return (
    <OnboardingScreen onDone={(r,l) => { setRole(r); setLang(l); setScreen('login') }} />
  )
  if (screen === 'login') return (
    <LoginScreen lang={lang} onLoginSuccess={handleLoginSuccess}
      onGoRegister={() => setScreen('register')} />
  )
  if (screen === 'register') return (
    <RegisterScreen lang={lang} role={role}
      onRegisterSuccess={() => setScreen('login')}
      onGoLogin={() => setScreen('login')} />
  )
  if (screen === 'tripDetail' && selectedTripId) return (
    <TripDetailScreen tripId={selectedTripId} lang={lang}
      onBack={() => setScreen('home')} />
  )
  if (screen === 'agencyDashboard') return (
    <AgencyDashboard lang={lang}
      onAddTrip={() => setScreen('addTrip')}
      onLogout={() => setScreen('onboarding')} />
  )
  if (screen === 'addTrip') return (
    <AddTripScreen lang={lang}
      onBack={() => setScreen('agencyDashboard')}
      onSuccess={() => setScreen('agencyDashboard')} />
  )
  if (screen === 'profile') return (
    <ProfileScreen lang={lang}
      onBack={() => setScreen('home')}
      onLogout={() => setScreen('onboarding')} />
  )
  return (
    <HomeScreen lang={lang} userName={userName}
      onTripPress={(id) => { setSelectedTripId(id); setScreen('tripDetail') }}
      onProfilePress={() => setScreen('profile')} />
  )
}