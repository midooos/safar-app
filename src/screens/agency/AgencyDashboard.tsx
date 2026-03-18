import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert, StatusBar,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { type Lang } from '../../i18n'
import { type Trip, CATEGORIES, CATEGORY_COLORS } from '../../types'

type Booking = {
  id: string
  num_people: number
  total_price: number
  status: string
  payment_method: string
  payment_status: string
  created_at: string
  trip: { title_fr: string }
  traveler: { full_name: string; phone: string }
}

type Props = {
  lang: Lang
  onAddTrip: () => void
  onLogout: () => void
}

export default function AgencyDashboard({ lang, onAddTrip, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState<'trips'|'bookings'|'profile'>('trips')
  const [agency, setAgency] = useState<any>(null)
  const [trips, setTrips] = useState<Trip[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const isRTL = lang === 'ar'

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: ag } = await supabase
      .from('agencies').select('*')
      .eq('owner_id', user.id).single()
    setAgency(ag)

    if (!ag) { setLoading(false); setRefreshing(false); return }

    const { data: tr } = await supabase
      .from('trips').select('*')
      .eq('agency_id', ag.id)
      .order('created_at', { ascending: false })
    setTrips((tr ?? []) as Trip[])

    const { data: bk } = await supabase
      .from('bookings')
      .select(`*, trip:trips(title_fr), traveler:profiles(full_name, phone)`)
      .eq('agency_id', ag.id)
      .order('created_at', { ascending: false })
    setBookings((bk ?? []) as Booking[])
    setLoading(false)
    setRefreshing(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const toggleTripActive = async (trip: Trip) => {
    await supabase.from('trips')
      .update({ is_active: !trip.is_active }).eq('id', trip.id)
    loadData()
  }

  const updateBookingStatus = async (id: string, status: string) => {
    await supabase.from('bookings').update({ status }).eq('id', id)
    loadData()
  }

  const totalRevenue = bookings
    .filter(b => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.total_price ?? 0), 0)
  const pendingCount = bookings.filter(b => b.status === 'pending').length

  const statusColor: Record<string,string> = {
    pending:   '#D97706',
    confirmed: '#16A34A',
    cancelled: '#DC2626',
    completed: '#2563EB',
  }
  const statusLabel: Record<string,string> = {
    pending:   lang === 'ar' ? 'قيد الانتظار' : lang === 'en' ? 'Pending'   : 'En attente',
    confirmed: lang === 'ar' ? 'مؤكد'        : lang === 'en' ? 'Confirmed' : 'Confirmée',
    cancelled: lang === 'ar' ? 'ملغى'        : lang === 'en' ? 'Cancelled' : 'Annulée',
    completed: lang === 'ar' ? 'مكتمل'       : lang === 'en' ? 'Completed' : 'Terminée',
  }

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#C85A1A" />
    </View>
  )

  
  if (!agency) return (
    <View style={styles.center}>
      <Text style={{ fontSize: 48, marginBottom: 12 }}>🏢</Text>
      <Text style={styles.noAgencyTitle}>
        {lang === 'ar' ? 'أنشئ وكالتك' : lang === 'en' ? 'Create your agency' : 'Créez votre agence'}
      </Text>
      <Text style={styles.noAgencyDesc}>
        {lang === 'ar'
          ? 'تواصل معنا على info@safar.tn لتفعيل حسابك كوكالة'
          : lang === 'en'
          ? 'Contact us at info@safar.tn to activate your agency account'
          : 'Contactez-nous sur info@safar.tn pour activer votre compte agence'}
      </Text>
    </View>
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />

      {/* Header with stats */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerLabel}>🏢 Dashboard</Text>
            <Text style={styles.headerName}>{agency.name}</Text>
          </View>
          <TouchableOpacity onPress={() => Alert.alert(
            lang === 'ar' ? 'تسجيل الخروج' : lang === 'en' ? 'Logout' : 'Déconnexion',
            '',
            [
              { text: lang === 'en' ? 'Cancel' : 'Annuler', style: 'cancel' },
              { text: lang === 'en' ? 'Logout' : 'Se déconnecter',
                style: 'destructive',
                onPress: async () => {
                  await supabase.auth.signOut()
                  onLogout()
                }
              }
            ]
          )}>
            <Text style={{ fontSize: 20 }}>🚪</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{trips.length}</Text>
            <Text style={styles.statLbl}>{lang === 'ar' ? 'رحلات' : lang === 'en' ? 'Trips' : 'Voyages'}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{bookings.length}</Text>
            <Text style={styles.statLbl}>{lang === 'ar' ? 'حجوزات' : lang === 'en' ? 'Bookings' : 'Réserv.'}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{pendingCount}</Text>
            <Text style={styles.statLbl}>{lang === 'ar' ? 'قيد الانتظار' : lang === 'en' ? 'Pending' : 'En attente'}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{Math.round(totalRevenue)}</Text>
            <Text style={styles.statLbl}>TND</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {(['trips', 'bookings', 'profile'] as const).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabTxt, activeTab === tab && styles.tabTxtActive]}>
              {tab === 'trips'    ? (lang === 'ar' ? '✈️ رحلات'    : lang === 'en' ? '✈️ Trips'    : '✈️ Voyages')   : ''}
              {tab === 'bookings' ? (lang === 'ar' ? '📅 حجوزات'   : lang === 'en' ? '📅 Bookings' : '📅 Réserv.')   : ''}
              {tab === 'profile'  ? (lang === 'ar' ? '👤 الملف'     : lang === 'en' ? '👤 Profile'  : '👤 Profil')    : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* TRIPS TAB */}
      {activeTab === 'trips' && (
        <>
          <FlatList
            data={trips}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); loadData() }}
              tintColor="#C85A1A" />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={{ fontSize: 40, marginBottom: 8 }}>✈️</Text>
                <Text style={styles.emptyTxt}>
                  {lang === 'ar' ? 'لا توجد رحلات بعد' : lang === 'en' ? 'No trips yet' : 'Aucun voyage encore'}
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const colors = CATEGORY_COLORS[item.category] ?? { bg: '#F3F4F6', text: '#374151' }
              const catEmoji = CATEGORIES.find(c => c.key === item.category)?.emoji
              return (
                <View style={styles.tripCard}>
                  <View style={styles.tripCardHeader}>
                    <View style={[styles.catDot, { backgroundColor: colors.bg }]}>
                      <Text style={{ fontSize: 16 }}>{catEmoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.tripTitle} numberOfLines={1}>{item.title_fr}</Text>
                      <Text style={styles.tripMeta}>
                        📍 {item.destination} · {item.duration_days}j · {item.price} TND
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[styles.activeToggle,
                        { backgroundColor: item.is_active ? '#DCFCE7' : '#FEE2E2' }]}
                      onPress={() => toggleTripActive(item)}
                    >
                      <Text style={{ fontSize: 11,
                        color: item.is_active ? '#16A34A' : '#DC2626', fontWeight: '600' }}>
                        {item.is_active
                          ? (lang === 'en' ? 'Active' : 'Actif')
                          : (lang === 'en' ? 'Paused' : 'Pausé')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.tripCardFooter}>
                    <Text style={styles.tripViews}>👁 {item.views} vues</Text>
                    <Text style={styles.tripSeats}>👥 {item.max_seats} places</Text>
                  </View>
                </View>
              )
            }}
          />
          <TouchableOpacity style={styles.fab} onPress={onAddTrip}>
            <Text style={styles.fabTxt}>+ {lang === 'ar' ? 'إضافة رحلة' : lang === 'en' ? 'Add trip' : 'Ajouter un voyage'}</Text>
          </TouchableOpacity>
        </>
      )}

      {/* BOOKINGS TAB */}
      {activeTab === 'bookings' && (
        <FlatList
          data={bookings}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadData() }}
            tintColor="#C85A1A" />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={{ fontSize: 40, marginBottom: 8 }}>📅</Text>
              <Text style={styles.emptyTxt}>
                {lang === 'ar' ? 'لا حجوزات بعد' : lang === 'en' ? 'No bookings yet' : 'Aucune réservation'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.bookingCard}>
              <View style={styles.bookingTop}>
                <View style={[styles.statusDot, { backgroundColor: statusColor[item.status] ?? '#888' }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bookingName}>{item.traveler?.full_name ?? '—'}</Text>
                  <Text style={styles.bookingMeta}>
                    {item.trip?.title_fr} · {item.num_people} pers. · {item.payment_method}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.bookingPrice}>{item.total_price} TND</Text>
                  <View style={[styles.statusPill, { backgroundColor: statusColor[item.status] + '22' }]}>
                    <Text style={[styles.statusTxt, { color: statusColor[item.status] }]}>
                      {statusLabel[item.status]}
                    </Text>
                  </View>
                </View>
              </View>
              {item.status === 'pending' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={() => updateBookingStatus(item.id, 'confirmed')}
                  >
                    <Text style={styles.confirmTxt}>
                      ✅ {lang === 'en' ? 'Confirm' : 'Confirmer'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => Alert.alert(
                      lang === 'en' ? 'Cancel booking?' : 'Annuler la réservation ?',
                      '',
                      [
                        { text: lang === 'en' ? 'No' : 'Non', style: 'cancel' },
                        { text: lang === 'en' ? 'Yes' : 'Oui',
                          onPress: () => updateBookingStatus(item.id, 'cancelled') }
                      ]
                    )}
                  >
                    <Text style={styles.cancelTxt}>
                      ❌ {lang === 'en' ? 'Cancel' : 'Annuler'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        />
      )}

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <View style={styles.profileTab}>
          <View style={styles.profileCard}>
            <Text style={styles.profileAvatar}>🏢</Text>
            <Text style={styles.profileName}>{agency.name}</Text>
            <Text style={styles.profileCity}>📍 {agency.city}</Text>
            <View style={styles.profileStats}>
              <View style={styles.profileStat}>
                <Text style={styles.profileStatVal}>⭐ {agency.rating}</Text>
                <Text style={styles.profileStatLbl}>{agency.total_reviews} avis</Text>
              </View>
              <View style={styles.profileStat}>
                <Text style={styles.profileStatVal}>
                  {agency.is_verified ? '✅' : '⏳'}
                </Text>
                <Text style={styles.profileStatLbl}>
                  {agency.is_verified
                    ? (lang === 'en' ? 'Verified' : 'Vérifié')
                    : (lang === 'en' ? 'Pending'  : 'En attente')}
                </Text>
              </View>
              <View style={styles.profileStat}>
                <Text style={styles.profileStatVal}>
                  {agency.plan === 'pro' ? '⭐ Pro' : agency.plan === 'premium' ? '🔥 Premium' : 'Free'}
                </Text>
                <Text style={styles.profileStatLbl}>Plan</Text>
              </View>
            </View>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.infoRow}>📧 {agency.email ?? '—'}</Text>
            <Text style={styles.infoRow}>📞 {agency.phone ?? '—'}</Text>
            <Text style={styles.infoRow}>🪪 {agency.license_number ?? '—'}</Text>
          </View>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#F8F9FA' },
  center:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  header:           { backgroundColor: '#0A2342', paddingTop: 52,
                      paddingHorizontal: 20, paddingBottom: 20 },
  headerTop:        { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'flex-start', marginBottom: 16 },
  headerLabel:      { fontSize: 12, color: 'rgba(255,255,255,0.45)', marginBottom: 2 },
  headerName:       { fontSize: 20, fontWeight: '700', color: '#fff' },
  statsGrid:        { display: 'flex', flexDirection: 'row', gap: 8 },
  statCard:         { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)',
                      borderRadius: 10, padding: 10, alignItems: 'center' },
  statVal:          { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 2 },
  statLbl:          { fontSize: 10, color: 'rgba(255,255,255,0.45)', textAlign: 'center' },
  tabRow:           { flexDirection: 'row', backgroundColor: '#fff',
                      borderBottomWidth: 0.5, borderBottomColor: '#E5E7EB' },
  tabBtn:           { flex: 1, paddingVertical: 14, alignItems: 'center',
                      borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabBtnActive:     { borderBottomColor: '#0A2342' },
  tabTxt:           { fontSize: 12, color: '#888' },
  tabTxtActive:     { color: '#0A2342', fontWeight: '600' },
  list:             { padding: 16, gap: 12, paddingBottom: 100 },
  empty:            { alignItems: 'center', paddingTop: 60 },
  emptyTxt:         { color: '#888', fontSize: 14 },
  tripCard:         { backgroundColor: '#fff', borderRadius: 14, padding: 14,
                      elevation: 1, shadowColor: '#000', shadowOpacity: 0.05,
                      shadowOffset: { width: 0, height: 1 }, shadowRadius: 4 },
  tripCardHeader:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  catDot:           { width: 36, height: 36, borderRadius: 10,
                      alignItems: 'center', justifyContent: 'center' },
  tripTitle:        { fontSize: 14, fontWeight: '600', color: '#111', marginBottom: 2 },
  tripMeta:         { fontSize: 12, color: '#888' },
  activeToggle:     { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  tripCardFooter:   { flexDirection: 'row', gap: 12,
                      borderTopWidth: 0.5, borderTopColor: '#F3F4F6', paddingTop: 8 },
  tripViews:        { fontSize: 12, color: '#888' },
  tripSeats:        { fontSize: 12, color: '#888' },
  fab:              { position: 'absolute', bottom: 28, left: 20, right: 20,
                      backgroundColor: '#C85A1A', borderRadius: 14,
                      paddingVertical: 15, alignItems: 'center',
                      elevation: 4, shadowColor: '#C85A1A', shadowOpacity: 0.3,
                      shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 },
  fabTxt:           { color: '#fff', fontSize: 15, fontWeight: '700' },
  bookingCard:      { backgroundColor: '#fff', borderRadius: 14, padding: 14,
                      elevation: 1, shadowColor: '#000', shadowOpacity: 0.05,
                      shadowOffset: { width: 0, height: 1 }, shadowRadius: 4 },
  bookingTop:       { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  statusDot:        { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  bookingName:      { fontSize: 14, fontWeight: '600', color: '#111', marginBottom: 2 },
  bookingMeta:      { fontSize: 12, color: '#888' },
  bookingPrice:     { fontSize: 15, fontWeight: '700', color: '#C85A1A', marginBottom: 4 },
  statusPill:       { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
  statusTxt:        { fontSize: 11, fontWeight: '600' },
  actionRow:        { flexDirection: 'row', gap: 8, marginTop: 10,
                      borderTopWidth: 0.5, borderTopColor: '#F3F4F6', paddingTop: 10 },
  confirmBtn:       { flex: 1, backgroundColor: '#DCFCE7', borderRadius: 10,
                      paddingVertical: 9, alignItems: 'center' },
  confirmTxt:       { color: '#16A34A', fontWeight: '600', fontSize: 13 },
  cancelBtn:        { flex: 1, backgroundColor: '#FEE2E2', borderRadius: 10,
                      paddingVertical: 9, alignItems: 'center' },
  cancelTxt:        { color: '#DC2626', fontWeight: '600', fontSize: 13 },
  profileTab:       { flex: 1, padding: 16 },
  profileCard:      { backgroundColor: '#fff', borderRadius: 16, padding: 20,
                      alignItems: 'center', marginBottom: 14, elevation: 1 },
  profileAvatar:    { fontSize: 48, marginBottom: 8 },
  profileName:      { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 4 },
  profileCity:      { fontSize: 13, color: '#888', marginBottom: 14 },
  profileStats:     { flexDirection: 'row', gap: 16 },
  profileStat:      { alignItems: 'center' },
  profileStatVal:   { fontSize: 16, fontWeight: '700', color: '#111' },
  profileStatLbl:   { fontSize: 11, color: '#888', marginTop: 2 },
  profileInfo:      { backgroundColor: '#fff', borderRadius: 14, padding: 16, gap: 10 },
  infoRow:          { fontSize: 14, color: '#555' },
  noAgencyTitle:    { fontSize: 20, fontWeight: '700', color: '#111',
                      marginBottom: 8, textAlign: 'center' },
  noAgencyDesc:     { fontSize: 13, color: '#888', textAlign: 'center', lineHeight: 20 },
})