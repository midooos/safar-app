import { useState } from 'react'
import {
  Modal, View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, ScrollView,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { type Trip } from '../../types'
import { type Lang } from '../../i18n'

type Props = {
  visible: boolean
  trip: Trip
  lang: Lang
  onClose: () => void
  onSuccess: () => void
}

const PAYMENT_METHODS = [
  { key: 'flouci', label: '💳 Flouci' },
  { key: 'd17',    label: '📱 D17' },
  { key: 'bank',   label: '🏦 Virement' },
  { key: 'cash',   label: '💵 Cash' },
]

export default function BookingModal({ visible, trip, lang, onClose, onSuccess }: Props) {
  const [numPeople, setNumPeople] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('flouci')
  const [loading, setLoading] = useState(false)
  const isRTL = lang === 'ar'

  const totalPrice = numPeople * trip.price

  const handleBook = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      Alert.alert('Erreur', 'Tu dois être connecté pour réserver')
      setLoading(false)
      return
    }

    const { error } = await supabase.from('bookings').insert({
      traveler_id:    user.id,
      trip_id:        trip.id,
      agency_id:      trip.agency_id,
      num_people:     numPeople,
      total_price:    totalPrice,
      payment_method: paymentMethod,
      status:         'pending',
      payment_status: 'unpaid',
    })

    setLoading(false)
    if (error) {
      Alert.alert('Erreur', error.message)
    } else {
      Alert.alert(
        '🎉 ' + (lang === 'ar' ? 'تم الحجز!' : lang === 'en' ? 'Booking confirmed!' : 'Réservation envoyée !'),
        lang === 'ar'
          ? 'سيتصل بك وكيلك قريباً'
          : lang === 'en'
          ? 'The agency will contact you shortly.'
          : 'L\'agence va vous contacter très prochainement.',
        [{ text: 'OK', onPress: onSuccess }]
      )
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.sheet}>

          {/* Handle bar */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, isRTL && styles.rtl]}>
              {lang === 'ar' ? '✈️ تأكيد الحجز' : lang === 'en' ? '✈️ Confirm Booking' : '✈️ Confirmer la réservation'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ fontSize: 20, color: '#888' }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>

            {/* Trip recap */}
            <View style={styles.recapBox}>
              <Text style={styles.recapTitle} numberOfLines={1}>{trip.title_fr}</Text>
              <Text style={styles.recapMeta}>
                📍 {trip.destination} · 📅 {trip.duration_days}j
              </Text>
            </View>

            {/* Number of people */}
            <Text style={[styles.sectionLabel, isRTL && styles.rtl]}>
              {lang === 'ar' ? 'عدد الأشخاص' : lang === 'en' ? 'Number of people' : 'Nombre de personnes'}
            </Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setNumPeople(Math.max(1, numPeople - 1))}
              >
                <Text style={styles.counterBtnTxt}>−</Text>
              </TouchableOpacity>
              <Text style={styles.counterVal}>{numPeople}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setNumPeople(Math.min(trip.max_seats, numPeople + 1))}
              >
                <Text style={styles.counterBtnTxt}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Payment method */}
            <Text style={[styles.sectionLabel, isRTL && styles.rtl]}>
              {lang === 'ar' ? 'طريقة الدفع' : lang === 'en' ? 'Payment method' : 'Mode de paiement'}
            </Text>
            <View style={styles.paymentRow}>
              {PAYMENT_METHODS.map(m => (
                <TouchableOpacity
                  key={m.key}
                  style={[styles.payBtn, paymentMethod === m.key && styles.payBtnActive]}
                  onPress={() => setPaymentMethod(m.key)}
                >
                  <Text style={[styles.payBtnTxt, paymentMethod === m.key && styles.payBtnActiveTxt]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Price summary */}
            <View style={styles.summaryBox}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  {numPeople} × {trip.price} TND
                </Text>
                <Text style={styles.summaryValue}>{numPeople * trip.price} TND</Text>
              </View>
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>
                  {lang === 'ar' ? 'المجموع' : lang === 'en' ? 'Total' : 'Total'}
                </Text>
                <Text style={styles.totalValue}>{totalPrice} TND</Text>
              </View>
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>

          {/* Confirm button */}
          <TouchableOpacity
            style={[styles.confirmBtn, loading && styles.btnDisabled]}
            onPress={handleBook}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.confirmTxt}>
                  {lang === 'ar' ? '✅ تأكيد الحجز' : lang === 'en' ? '✅ Confirm Booking' : '✅ Confirmer la réservation'}
                </Text>
            }
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
                   justifyContent: 'flex-end' },
  sheet:         { backgroundColor: '#fff', borderTopLeftRadius: 24,
                   borderTopRightRadius: 24, padding: 20,
                   paddingBottom: 36, maxHeight: '85%' },
  handle:        { width: 40, height: 4, backgroundColor: '#E5E7EB',
                   borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  header:        { flexDirection: 'row', justifyContent: 'space-between',
                   alignItems: 'center', marginBottom: 16 },
  headerTitle:   { fontSize: 17, fontWeight: '700', color: '#111' },
  rtl:           { textAlign: 'right', writingDirection: 'rtl' },
  recapBox:      { backgroundColor: '#F8F9FA', borderRadius: 12,
                   padding: 12, marginBottom: 20 },
  recapTitle:    { fontSize: 14, fontWeight: '600', color: '#111', marginBottom: 2 },
  recapMeta:     { fontSize: 12, color: '#888' },
  sectionLabel:  { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 10 },
  counterRow:    { flexDirection: 'row', alignItems: 'center',
                   gap: 16, marginBottom: 20 },
  counterBtn:    { width: 40, height: 40, borderRadius: 12,
                   backgroundColor: '#F3F4F6', alignItems: 'center',
                   justifyContent: 'center' },
  counterBtnTxt: { fontSize: 22, fontWeight: '700', color: '#333' },
  counterVal:    { fontSize: 24, fontWeight: '800', color: '#111', minWidth: 40,
                   textAlign: 'center' },
  paymentRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  payBtn:        { paddingHorizontal: 14, paddingVertical: 9,
                   borderRadius: 10, borderWidth: 0.5,
                   borderColor: '#E5E7EB', backgroundColor: '#F9FAFB' },
  payBtnActive:  { backgroundColor: '#0A2342', borderColor: '#0A2342' },
  payBtnTxt:     { fontSize: 13, color: '#555' },
  payBtnActiveTxt: { color: '#fff', fontWeight: '600' },
  summaryBox:    { backgroundColor: '#F8F9FA', borderRadius: 12,
                   padding: 14, marginBottom: 4 },
  summaryRow:    { flexDirection: 'row', justifyContent: 'space-between',
                   marginBottom: 6 },
  summaryLabel:  { fontSize: 13, color: '#888' },
  summaryValue:  { fontSize: 13, color: '#555' },
  totalRow:      { borderTopWidth: 0.5, borderTopColor: '#E5E7EB',
                   paddingTop: 8, marginBottom: 0 },
  totalLabel:    { fontSize: 15, fontWeight: '700', color: '#111' },
  totalValue:    { fontSize: 18, fontWeight: '800', color: '#C85A1A' },
  confirmBtn:    { backgroundColor: '#C85A1A', paddingVertical: 16,
                   borderRadius: 14, alignItems: 'center', marginTop: 8 },
  btnDisabled:   { opacity: 0.6 },
  confirmTxt:    { color: '#fff', fontSize: 16, fontWeight: '700' },
})