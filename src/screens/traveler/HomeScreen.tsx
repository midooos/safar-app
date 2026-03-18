import { useState, useEffect, useCallback } from 'react'
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, Image, ActivityIndicator,
  ScrollView, RefreshControl, StatusBar,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { translations, type Lang } from '../../i18n'
import { type Trip, CATEGORIES, CATEGORY_COLORS } from '../../types'

type Props = {
  lang: Lang
  userName?: string
  onTripPress: (tripId: string) => void 
  onProfilePress: () => void  
}

export default function HomeScreen({ lang, userName, onTripPress, onProfilePress }: Props) {
  const t = translations[lang]
  const isRTL = lang === 'ar'
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const fetchTrips = useCallback(async () => {
    let query = supabase
      .from('trips')
      .select(`*, agency:agencies(name, city, rating, is_verified)`)
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false })

    if (activeCategory !== 'all') {
      query = query.eq('category', activeCategory)
    }
    if (search.trim()) {
      query = query.or(
        `title_fr.ilike.%${search}%,title_en.ilike.%${search}%,destination.ilike.%${search}%`
      )
    }

    const { data, error } = await query
    if (!error && data) setTrips(data as Trip[])
    setLoading(false)
    setRefreshing(false)
  }, [activeCategory, search])

  useEffect(() => { fetchTrips() }, [fetchTrips])

  const getTitle = (trip: Trip) => {
    if (lang === 'ar' && trip.title_ar) return trip.title_ar
    if (lang === 'en' && trip.title_en) return trip.title_en
    return trip.title_fr
  }

  const getCatLabel = (cat: typeof CATEGORIES[number]) => {
    if (lang === 'ar') return cat.emoji + ' ' + cat.label_ar
    if (lang === 'en') return cat.emoji + ' ' + cat.label_en
    return cat.emoji + ' ' + cat.label_fr
  }

  const renderTripCard = ({ item }: { item: Trip }) => {
    const colors = CATEGORY_COLORS[item.category] ?? { bg: '#F3F4F6', text: '#374151' }
    return (
      <TouchableOpacity
  style={styles.card}
  activeOpacity={0.85}
  onPress={() => onTripPress(item.id)}   // ← ajoute onPress
>
        {item.images?.[0] ? (
          <Image source={{ uri: item.images[0] }} style={styles.cardImg} />
        ) : (
          <View style={[styles.cardImg, styles.cardImgPlaceholder]}>
            <Text style={{ fontSize: 36 }}>
              {CATEGORIES.find(c => c.key === item.category)?.emoji ?? '✈️'}
            </Text>
          </View>
        )}
        {item.is_featured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredTxt}>⭐ Populaire</Text>
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={[styles.cardTitle, isRTL && styles.rtl]} numberOfLines={1}>
            {getTitle(item)}
          </Text>
          <Text style={[styles.cardMeta, isRTL && styles.rtl]}>
            📍 {item.destination} · {item.duration_days}j
            {item.agency ? ' · ' + item.agency.name : ''}
          </Text>
          <View style={styles.cardFooter}>
            <Text style={styles.cardPrice}>{item.price} TND</Text>
            <View style={[styles.catBadge, { backgroundColor: colors.bg }]}>
              <Text style={[styles.catBadgeTxt, { color: colors.text }]}>
                {CATEGORIES.find(c => c.key === item.category)?.emoji} {item.category}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  const greeting = lang === 'ar' ? 'مرحباً 👋' : lang === 'en' ? 'Hello 👋' : 'Bonjour 👋'

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A2342" />

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between',
                        alignItems: 'flex-start' }}>
          <View>
            <Text style={[styles.greeting, isRTL && styles.rtl]}>{greeting}</Text>
            <Text style={[styles.headerName, isRTL && styles.rtl]}>
              {userName || 'Voyageur'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.profileBtn}
            onPress={onProfilePress}
          >
            <Text style={styles.profileBtnTxt}>
              {userName?.[0]?.toUpperCase() ?? '👤'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.searchRow}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, isRTL && { textAlign: 'right' }]}
            placeholder={lang === 'ar' ? 'البحث عن رحلة...' : lang === 'en' ? 'Search a trip...' : 'Rechercher un voyage...'}
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Trip list with sticky categories header */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#C85A1A" />
        </View>
      ) : (
        <FlatList
          data={trips}
          renderItem={renderTripCard}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchTrips() }}
              tintColor="#C85A1A"
            />
          }
          ListHeaderComponent={
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.catsScroll}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.catBtn, activeCategory === cat.key && styles.catBtnActive]}
                  onPress={() => setActiveCategory(cat.key)}
                >
                  <Text style={[styles.catTxt, activeCategory === cat.key && styles.catTxtActive]}>
                    {getCatLabel(cat)}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>🔍</Text>
              <Text style={{ color: '#888', textAlign: 'center' }}>
                {lang === 'ar' ? 'لا توجد رحلات' : lang === 'en' ? 'No trips found' : 'Aucun voyage trouvé'}
              </Text>
            </View>
          }
          stickyHeaderIndices={[0]}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#F8F9FA' },
  header:           { backgroundColor: '#0A2342', paddingTop: 52,
                      paddingHorizontal: 20, paddingBottom: 20 },
  greeting:         { fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 2 },
  headerName:       { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 14 },
  profileBtn:       { width: 40, height: 40, borderRadius: 20,
                      backgroundColor: '#C85A1A', alignItems: 'center',
                      justifyContent: 'center' },
  profileBtnTxt:    { color: '#fff', fontSize: 16, fontWeight: '700' },
  searchRow:        { flexDirection: 'row', alignItems: 'center',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      borderRadius: 12, paddingHorizontal: 12,
                      paddingVertical: 2 },
  searchIcon:       { fontSize: 16, marginRight: 8 },
  searchInput:      { flex: 1, color: '#fff', fontSize: 14,
                      paddingVertical: 10 },
  catsScroll:       { backgroundColor: '#F8F9FA', paddingVertical: 12,
                      borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  catBtn:           { paddingHorizontal: 14, paddingVertical: 8,
                      borderRadius: 20, backgroundColor: '#fff',
                      borderWidth: 0.5, borderColor: '#E5E7EB' },
  catBtnActive:     { backgroundColor: '#0A2342', borderColor: '#0A2342' },
  catTxt:           { fontSize: 13, color: '#555' },
  catTxtActive:     { color: '#fff', fontWeight: '600' },
  list:             { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 16, gap: 14 },
  card:             { backgroundColor: '#fff', borderRadius: 16,
                      overflow: 'hidden', elevation: 2,
                      shadowColor: '#000', shadowOpacity: 0.07,
                      shadowOffset: { width: 0, height: 2 }, shadowRadius: 8 },
  cardImg:          { width: '100%', height: 170 },
  cardImgPlaceholder: { backgroundColor: '#F3F4F6', alignItems: 'center',
                        justifyContent: 'center' },
  featuredBadge:    { position: 'absolute', top: 10, left: 10,
                      backgroundColor: 'rgba(10,35,66,0.85)',
                      paddingHorizontal: 10, paddingVertical: 4,
                      borderRadius: 8 },
  featuredTxt:      { color: '#fff', fontSize: 11, fontWeight: '600' },
  cardBody:         { padding: 14 },
  cardTitle:        { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 4 },
  cardMeta:         { fontSize: 12, color: '#888', marginBottom: 10 },
  cardFooter:       { flexDirection: 'row', justifyContent: 'space-between',
                      alignItems: 'center' },
  cardPrice:        { fontSize: 18, fontWeight: '800', color: '#C85A1A' },
  catBadge:         { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  catBadgeTxt:      { fontSize: 11, fontWeight: '600' },
  center:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  rtl:              { textAlign: 'right', writingDirection: 'rtl' },
})