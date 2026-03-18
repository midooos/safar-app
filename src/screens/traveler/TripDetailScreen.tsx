import { useState, useEffect } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, StatusBar, ActivityIndicator,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { type Trip, CATEGORIES, CATEGORY_COLORS } from '../../types'
import { type Lang } from '../../i18n'
import BookingModal from '../../components/trips/BookingModal'

type Props = {
  tripId: string
  lang: Lang
  onBack: () => void
}

export default function TripDetailScreen({ tripId, lang, onBack }: Props) {
  const [trip, setTrip] = useState<Trip | null>(null)
  const [loading, setLoading] = useState(true)
  const [showBooking, setShowBooking] = useState(false)
  const [isFav, setIsFav] = useState(false)
  const isRTL = lang === 'ar'

  useEffect(() => {
    supabase
      .from('trips')
      .select(`*, agency:agencies(name, city, rating, total_reviews, is_verified, phone, email)`)
      .eq('id', tripId)
      .single()
      .then(({ data }) => {
        if (data) setTrip(data as Trip)
        setLoading(false)
        // Incrémente les vues
        supabase.rpc('increment_views', { trip_id: tripId }).then(() => {})
      })
  }, [tripId])

  const getTitle = (t: Trip) => {
    if (lang === 'ar' && t.title_ar) return t.title_ar
    if (lang === 'en' && t.title_en) return t.title_en
    return t.title_fr
  }

  const getDesc = (t: Trip) => {
    if (lang === 'ar' && t.description_ar) return t.description_ar
    if (lang === 'en' && t.description_en) return t.description_en
    return t.description_fr ?? ''
  }

  const difficultyLabel = {
    easy:   { fr: 'Facile',   en: 'Easy',   ar: 'سهل',    color: '#16A34A' },
    medium: { fr: 'Moyen',    en: 'Medium', ar: 'متوسط', color: '#D97706' },
    hard:   { fr: 'Difficile', en: 'Hard',  ar: 'صعب',   color: '#DC2626' },
  }

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#C85A1A" />
    </View>
  )

  if (!trip) return null

  const colors = CATEGORY_COLORS[trip.category] ?? { bg: '#F3F4F6', text: '#374151' }
  const diff = difficultyLabel[trip.difficulty]
  const catEmoji = CATEGORIES.find(c => c.key === trip.category)?.emoji

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Hero image */}
        <View style={styles.heroContainer}>
          {trip.images?.[0] ? (
            <Image source={{ uri: trip.images[0] }} style={styles.heroImg} />
          ) : (
            <View style={[styles.heroImg, styles.heroPlaceholder]}>
              <Text style={{ fontSize: 60 }}>{catEmoji}</Text>
            </View>
          )}
          <View style={styles.heroOverlay} />
          {/* Back button */}
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backTxt}>←</Text>
          </TouchableOpacity>
          {/* Favorite button */}
          <TouchableOpacity
            style={styles.favBtn}
            onPress={() => setIsFav(!isFav)}
          >
            <Text style={{ fontSize: 20 }}>{isFav ? '❤️' : '🤍'}</Text>
          </TouchableOpacity>
          {/* Category badge on image */}
          <View style={[styles.catOnImg, { backgroundColor: colors.bg }]}>
            <Text style={[styles.catOnImgTxt, { color: colors.text }]}>
              {catEmoji} {trip.category}
            </Text>
          </View>
        </View>

        <View style={styles.content}>

          {/* Title + agency */}
          <Text style={[styles.title, isRTL && styles.rtl]}>{getTitle(trip)}</Text>

          {trip.agency && (
            <View style={styles.agencyRow}>
              <View style={styles.agencyInfo}>
                <Text style={styles.agencyName}>
                  {trip.agency.is_verified ? '✅ ' : ''}{trip.agency.name}
                </Text>
                <Text style={styles.agencyMeta}>
                  📍 {trip.agency.city} · ⭐ {trip.agency.rating}
                  {trip.agency.total_reviews ? ` (${trip.agency.total_reviews} avis)` : ''}
                </Text>
              </View>
            </View>
          )}

          {/* Info chips */}
          <View style={styles.chipsRow}>
            <View style={styles.chip}>
              <Text style={styles.chipEmoji}>📅</Text>
              <Text style={styles.chipTxt}>{trip.duration_days} {lang === 'ar' ? 'أيام' : lang === 'en' ? 'days' : 'jours'}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipEmoji}>👥</Text>
              <Text style={styles.chipTxt}>{trip.max_seats} {lang === 'ar' ? 'مقاعد' : lang === 'en' ? 'seats' : 'places'}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipEmoji}>📍</Text>
              <Text style={styles.chipTxt}>{trip.destination}</Text>
            </View>
            <View style={[styles.chip, { borderColor: diff.color + '44' }]}>
              <Text style={[styles.chipTxt, { color: diff.color, fontWeight: '600' }]}>
                {diff[lang]}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtl]}>
              {lang === 'ar' ? '📝 الوصف' : lang === 'en' ? '📝 Description' : '📝 Description'}
            </Text>
            <Text style={[styles.descTxt, isRTL && styles.rtl]}>{getDesc(trip)}</Text>
          </View>

          {/* Included */}
          {trip.included && trip.included.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtl]}>
                {lang === 'ar' ? '✅ مشمول' : lang === 'en' ? '✅ Included' : '✅ Inclus'}
              </Text>
              {trip.included.map((item, i) => (
                <Text key={i} style={[styles.inclItem, isRTL && styles.rtl]}>• {item}</Text>
              ))}
            </View>
          )}

          {/* Excluded */}
          {trip.excluded && trip.excluded.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, isRTL && styles.rtl]}>
                {lang === 'ar' ? '❌ غير مشمول' : lang === 'en' ? '❌ Not included' : '❌ Non inclus'}
              </Text>
              {trip.excluded.map((item, i) => (
                <Text key={i} style={[styles.exclItem, isRTL && styles.rtl]}>• {item}</Text>
              ))}
            </View>
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Sticky footer */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerPrice}>{trip.price} TND</Text>
          <Text style={styles.footerPriceSub}>
            {lang === 'ar' ? '/ شخص' : lang === 'en' ? '/ person' : '/ personne'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.reserveBtn}
          onPress={() => setShowBooking(true)}
        >
          <Text style={styles.reserveTxt}>
            {lang === 'ar' ? 'احجز الآن' : lang === 'en' ? 'Book Now' : 'Réserver maintenant'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Booking modal */}
      <BookingModal
        visible={showBooking}
        trip={trip}
        lang={lang}
        onClose={() => setShowBooking(false)}
        onSuccess={() => {
          setShowBooking(false)
          onBack()
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#fff' },
  center:         { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroContainer:  { position: 'relative', height: 280 },
  heroImg:        { width: '100%', height: 280 },
  heroPlaceholder:{ backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
  heroOverlay:    { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
                    backgroundColor: 'rgba(0,0,0,0.1)' },
  backBtn:        { position: 'absolute', top: 48, left: 16,
                    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 12,
                    paddingHorizontal: 14, paddingVertical: 8 },
  backTxt:        { color: '#fff', fontSize: 18, fontWeight: '700' },
  favBtn:         { position: 'absolute', top: 48, right: 16,
                    backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 12,
                    padding: 8 },
  catOnImg:       { position: 'absolute', bottom: 14, left: 16,
                    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  catOnImgTxt:    { fontSize: 12, fontWeight: '600' },
  content:        { padding: 20 },
  title:          { fontSize: 24, fontWeight: '800', color: '#111', marginBottom: 10, lineHeight: 32 },
  rtl:            { textAlign: 'right', writingDirection: 'rtl' },
  agencyRow:      { flexDirection: 'row', alignItems: 'center',
                    marginBottom: 16, padding: 12,
                    backgroundColor: '#F8F9FA', borderRadius: 12 },
  agencyInfo:     { flex: 1 },
  agencyName:     { fontSize: 14, fontWeight: '600', color: '#111', marginBottom: 2 },
  agencyMeta:     { fontSize: 12, color: '#888' },
  chipsRow:       { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip:           { flexDirection: 'row', alignItems: 'center', gap: 4,
                    backgroundColor: '#F3F4F6', paddingHorizontal: 10,
                    paddingVertical: 6, borderRadius: 8,
                    borderWidth: 0.5, borderColor: '#E5E7EB' },
  chipEmoji:      { fontSize: 14 },
  chipTxt:        { fontSize: 12, color: '#555' },
  section:        { marginBottom: 20 },
  sectionTitle:   { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 10 },
  descTxt:        { fontSize: 14, color: '#555', lineHeight: 22 },
  inclItem:       { fontSize: 13, color: '#16A34A', marginBottom: 4, lineHeight: 20 },
  exclItem:       { fontSize: 13, color: '#DC2626', marginBottom: 4, lineHeight: 20 },
  footer:         { position: 'absolute', bottom: 0, left: 0, right: 0,
                    backgroundColor: '#fff', borderTopWidth: 0.5,
                    borderTopColor: '#E5E7EB', paddingHorizontal: 20,
                    paddingVertical: 14, paddingBottom: 28,
                    flexDirection: 'row', alignItems: 'center',
                    justifyContent: 'space-between' },
  footerPrice:    { fontSize: 22, fontWeight: '800', color: '#C85A1A' },
  footerPriceSub: { fontSize: 12, color: '#888' },
  reserveBtn:     { backgroundColor: '#C85A1A', paddingHorizontal: 28,
                    paddingVertical: 14, borderRadius: 14 },
  reserveTxt:     { color: '#fff', fontSize: 15, fontWeight: '700' },
})