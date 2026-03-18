import { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  Alert, ActivityIndicator, ScrollView,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { type Lang } from '../../i18n'

type Props = {
  lang: Lang
  onLogout: () => void
  onBack: () => void
}

export default function ProfileScreen({ lang, onLogout, onBack }: Props) {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [bookingCount, setBookingCount] = useState(0)
  const isRTL = lang === 'ar'

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Charge le profil
      const { data: p } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      setProfile({ ...p, email: user.email })

      // Compte les réservations
      const { count } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('traveler_id', user.id)
      setBookingCount(count ?? 0)
      setLoading(false)
    }
    load()
  }, [])

  const handleLogout = () => {
    Alert.alert(
      lang === 'ar' ? 'تسجيل الخروج' : lang === 'en' ? 'Log out' : 'Se déconnecter',
      lang === 'ar' ? 'هل أنت متأكد؟' : lang === 'en' ? 'Are you sure?' : 'Tu es sûr ?',
      [
        {
          text: lang === 'en' ? 'Cancel' : 'Annuler',
          style: 'cancel'
        },
        {
          text: lang === 'en' ? 'Log out' : 'Déconnexion',
          style: 'destructive',
          onPress: async () => {
            await supabase.auth.signOut()
            onLogout()
          }
        }
      ]
    )
  }

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color="#C85A1A" size="large" />
    </View>
  )

  return (
    <ScrollView style={styles.container}>

      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.avatar}>
          <Text style={styles.avatarTxt}>
            {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <Text style={styles.name}>{profile?.full_name ?? '—'}</Text>
        <Text style={styles.email}>{profile?.email ?? '—'}</Text>
        <View style={styles.rolePill}>
          <Text style={styles.roleTxt}>
            {profile?.role === 'agency' ? '🏢 Agence' : '🎒 Voyageur'}
          </Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>{bookingCount}</Text>
          <Text style={styles.statLbl}>
            {lang === 'ar' ? 'حجوزات' : lang === 'en' ? 'Bookings' : 'Réservations'}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statVal}>
            {profile?.language?.toUpperCase() ?? 'FR'}
          </Text>
          <Text style={styles.statLbl}>
            {lang === 'ar' ? 'اللغة' : lang === 'en' ? 'Language' : 'Langue'}
          </Text>
        </View>
      </View>

      {/* Info rows */}
      <View style={styles.section}>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>👤</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>
              {lang === 'ar' ? 'الاسم' : lang === 'en' ? 'Name' : 'Nom'}
            </Text>
            <Text style={styles.infoValue}>{profile?.full_name ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📧</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{profile?.email ?? '—'}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📞</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>
              {lang === 'ar' ? 'الهاتف' : lang === 'en' ? 'Phone' : 'Téléphone'}
            </Text>
            <Text style={styles.infoValue}>
              {profile?.phone ?? (lang === 'en' ? 'Not set' : 'Non renseigné')}
            </Text>
          </View>
        </View>

      </View>

      {/* Logout button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutTxt}>
          🚪 {lang === 'ar' ? 'تسجيل الخروج' : lang === 'en' ? 'Log out' : 'Se déconnecter'}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#F8F9FA' },
  center:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header:     { backgroundColor: '#0A2342', paddingTop: 16,
                paddingBottom: 28, alignItems: 'center', paddingHorizontal: 20 },
  backBtn:    { position: 'absolute', top: 16, left: 20, zIndex: 10,
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center',
                justifyContent: 'center' },
  backArrow:  { fontSize: 24, color: '#fff', fontWeight: '600' },
  avatar:     { width: 72, height: 72, borderRadius: 36,
                backgroundColor: '#C85A1A', alignItems: 'center',
                justifyContent: 'center', marginBottom: 12 },
  avatarTxt:  { fontSize: 32, fontWeight: '700', color: '#fff' },
  name:       { fontSize: 20, fontWeight: '700', color: '#fff', marginBottom: 4 },
  email:      { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 10 },
  rolePill:   { backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14,
                paddingVertical: 5, borderRadius: 20 },
  roleTxt:    { color: '#fff', fontSize: 12, fontWeight: '500' },
  statsRow:   { flexDirection: 'row', gap: 12, padding: 16 },
  statCard:   { flex: 1, backgroundColor: '#fff', borderRadius: 14,
                padding: 16, alignItems: 'center', elevation: 1,
                shadowColor: '#000', shadowOpacity: 0.05,
                shadowOffset: { width: 0, height: 1 }, shadowRadius: 4 },
  statVal:    { fontSize: 24, fontWeight: '700', color: '#0A2342', marginBottom: 4 },
  statLbl:    { fontSize: 12, color: '#888' },
  section:    { backgroundColor: '#fff', borderRadius: 16, margin: 16,
                marginTop: 0, padding: 4, elevation: 1,
                shadowColor: '#000', shadowOpacity: 0.05,
                shadowOffset: { width: 0, height: 1 }, shadowRadius: 4 },
  infoRow:    { flexDirection: 'row', alignItems: 'center', gap: 12,
                padding: 14, borderBottomWidth: 0.5,
                borderBottomColor: '#F3F4F6' },
  infoIcon:   { fontSize: 20, width: 28, textAlign: 'center' },
  infoLabel:  { fontSize: 11, color: '#888', marginBottom: 2 },
  infoValue:  { fontSize: 14, color: '#111', fontWeight: '500' },
  logoutBtn:  { margin: 16, backgroundColor: '#FEE2E2', borderRadius: 14,
                paddingVertical: 15, alignItems: 'center' },
  logoutTxt:  { color: '#DC2626', fontSize: 15, fontWeight: '700' },
})