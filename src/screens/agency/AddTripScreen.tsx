import { useState } from 'react'
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, StatusBar,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { type Lang } from '../../i18n'
import { CATEGORIES } from '../../types'

type Props = { lang: Lang; onBack: () => void; onSuccess: () => void }

export default function AddTripScreen({ lang, onBack, onSuccess }: Props) {
  const [title, setTitle] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('beach')
  const [destination, setDestination] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('')
  const [maxSeats, setMaxSeats] = useState('20')
  const [difficulty, setDifficulty] = useState<'easy'|'medium'|'hard'>('easy')
  const [loading, setLoading] = useState(false)
  const isRTL = lang === 'ar'

  const handleSubmit = async () => {
    if (!title || !destination || !price || !duration) {
      Alert.alert(lang === 'en' ? 'Missing fields' : 'Champs manquants',
        lang === 'en' ? 'Fill all required fields' : 'Remplis tous les champs obligatoires')
      return
    }
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    const { data: agency } = await supabase
      .from('agencies').select('id')
      .eq('owner_id', user.id).single()

    if (!agency) { setLoading(false); return }

    const { error } = await supabase.from('trips').insert({
      agency_id:      agency.id,
      title_fr:       title.trim(),
      title_en:       titleEn.trim() || title.trim(),
      description_fr: description.trim(),
      category,
      destination:    destination.trim(),
      price:          parseFloat(price),
      duration_days:  parseInt(duration),
      max_seats:      parseInt(maxSeats),
      difficulty,
      is_active:      true,
      is_featured:    false,
    })

    setLoading(false)
    if (error) {
      Alert.alert('Erreur', error.message)
    } else {
      Alert.alert(
        '🎉 ' + (lang === 'en' ? 'Trip published!' : 'Voyage publié !'),
        lang === 'en' ? 'It is now visible to all travelers.' : 'Il est maintenant visible par tous les voyageurs.',
        [{ text: 'OK', onPress: onSuccess }]
      )
    }
  }

  const label = (txt: string, required = false) => (
    <Text style={[styles.label, isRTL && styles.rtl]}>
      {txt}{required ? ' *' : ''}
    </Text>
  )

  const input = (val: string, set: (v: string) => void, ph: string, opts = {}) => (
    <TextInput
      style={[styles.input, isRTL && styles.inputRTL]}
      value={val}
      onChangeText={set}
      placeholder={ph}
      placeholderTextColor="#aaa"
      textAlign={isRTL ? 'right' : 'left'}
      {...opts}
    />
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backTxt}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {lang === 'ar' ? '➕ إضافة رحلة' : lang === 'en' ? '➕ Add Trip' : '➕ Ajouter un voyage'}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">

        {label(lang === 'en' ? 'Title (FR)' : 'Titre (FR)', true)}
        {input(title, setTitle, lang === 'en' ? 'Trip title in French...' : 'Titre du voyage en français...')}

        {label(lang === 'en' ? 'Title (EN)' : 'Titre (EN)')}
        {input(titleEn, setTitleEn, 'Trip title in English...')}

        {label(lang === 'en' ? 'Destination' : 'Destination', true)}
        {input(destination, setDestination, 'Djerba, Tozeur, Tunis...')}

        {label(lang === 'en' ? 'Category' : 'Catégorie')}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 16 }}
          contentContainerStyle={{ gap: 8, paddingRight: 8 }}>
          {CATEGORIES.filter(c => c.key !== 'all').map(cat => (
            <TouchableOpacity key={cat.key}
              style={[styles.catBtn, category === cat.key && styles.catBtnActive]}
              onPress={() => setCategory(cat.key)}>
              <Text style={[styles.catTxt, category === cat.key && styles.catTxtActive]}>
                {cat.emoji} {lang === 'en' ? cat.label_en : cat.label_fr}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            {label(lang === 'en' ? 'Price (TND)' : 'Prix (TND)', true)}
            {input(price, setPrice, '490', { keyboardType: 'numeric' })}
          </View>
          <View style={{ flex: 1 }}>
            {label(lang === 'en' ? 'Days' : 'Jours', true)}
            {input(duration, setDuration, '3', { keyboardType: 'numeric' })}
          </View>
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            {label(lang === 'en' ? 'Max seats' : 'Places max')}
            {input(maxSeats, setMaxSeats, '20', { keyboardType: 'numeric' })}
          </View>
          <View style={{ flex: 1 }}>
            {label(lang === 'en' ? 'Difficulty' : 'Difficulté')}
            <View style={styles.diffRow}>
              {(['easy', 'medium', 'hard'] as const).map(d => (
                <TouchableOpacity key={d}
                  style={[styles.diffBtn, difficulty === d && styles.diffBtnActive]}
                  onPress={() => setDifficulty(d)}>
                  <Text style={[styles.diffTxt, difficulty === d && styles.diffTxtActive]}>
                    {d === 'easy' ? '😊' : d === 'medium' ? '😤' : '🔥'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {label(lang === 'en' ? 'Description' : 'Description')}
        <TextInput
          style={[styles.input, styles.textarea, isRTL && styles.inputRTL]}
          value={description}
          onChangeText={setDescription}
          placeholder={lang === 'en' ? 'Describe the trip...' : 'Décrivez le voyage...'}
          placeholderTextColor="#aaa"
          multiline numberOfLines={4}
          textAlignVertical="top"
          textAlign={isRTL ? 'right' : 'left'}
        />

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.btnDisabled]}
          onPress={handleSubmit} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.submitTxt}>
                💾 {lang === 'en' ? 'Publish trip' : 'Publier le voyage'}
              </Text>
          }
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#F8F9FA' },
  header:       { backgroundColor: '#0A2342', paddingTop: 52, paddingBottom: 16,
                  paddingHorizontal: 20, flexDirection: 'row',
                  alignItems: 'center', justifyContent: 'space-between' },
  backTxt:      { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerTitle:  { color: '#fff', fontSize: 16, fontWeight: '600' },
  form:         { padding: 20 },
  label:        { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 6 },
  rtl:          { textAlign: 'right' },
  input:        { backgroundColor: '#fff', borderWidth: 0.5, borderColor: '#E5E7EB',
                  borderRadius: 12, padding: 13, fontSize: 14,
                  color: '#111', marginBottom: 16 },
  inputRTL:     { textAlign: 'right' },
  textarea:     { height: 100, paddingTop: 12 },
  row:          { flexDirection: 'row', gap: 12 },
  catBtn:       { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 10,
                  backgroundColor: '#fff', borderWidth: 0.5, borderColor: '#E5E7EB' },
  catBtnActive: { backgroundColor: '#0A2342', borderColor: '#0A2342' },
  catTxt:       { fontSize: 13, color: '#555' },
  catTxtActive: { color: '#fff', fontWeight: '600' },
  diffRow:      { flexDirection: 'row', gap: 6, marginBottom: 16 },
  diffBtn:      { flex: 1, paddingVertical: 10, borderRadius: 10,
                  backgroundColor: '#fff', borderWidth: 0.5,
                  borderColor: '#E5E7EB', alignItems: 'center' },
  diffBtnActive:{ backgroundColor: '#0A2342', borderColor: '#0A2342' },
  diffTxt:      { fontSize: 16 },
  diffTxtActive:{ fontSize: 16 },
  submitBtn:    { backgroundColor: '#C85A1A', paddingVertical: 16,
                  borderRadius: 14, alignItems: 'center', marginTop: 8 },
  btnDisabled:  { opacity: 0.6 },
  submitTxt:    { color: '#fff', fontSize: 16, fontWeight: '700' },
})