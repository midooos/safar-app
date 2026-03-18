import { useState, useRef } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, Dimensions, I18nManager, Platform,
} from 'react-native'
import { translations, type Lang } from '../../i18n'

const { width } = Dimensions.get('window')

type Props = {
  onDone: (role: 'traveler' | 'agency', lang: Lang) => void
}

export default function OnboardingScreen({ onDone }: Props) {
  const [lang, setLang] = useState<Lang>('fr')
  const [index, setIndex] = useState(0)
  const t = translations[lang]
  const listRef = useRef<FlatList>(null)
  const isRTL = lang === 'ar'
  const totalSlides = t.onboarding.length
  const isLast = index === totalSlides

  const goNext = () => {
    if (index + 1 < totalSlides) {
      listRef.current?.scrollToIndex({ index: index + 1 })
      setIndex(index + 1)
    } else if (index + 1 === totalSlides) {
      setIndex(totalSlides)
    }
  }

  const renderSlide = ({ item }: { item: typeof t.onboarding[0] }) => (
    <View style={[styles.slide, { width }]}>
      <Text style={styles.emoji}>{item.emoji}</Text>
      <Text style={[styles.title, isRTL && styles.rtl]}>{item.title}</Text>
      <Text style={[styles.subtitle, isRTL && styles.rtl]}>{item.subtitle}</Text>
    </View>
  )

  const slides = [...t.onboarding]

  return (
    <View style={styles.container}>

      {/* Language selector */}
      <View style={styles.langRow}>
        {(['fr', 'en', 'ar'] as Lang[]).map(l => (
          <TouchableOpacity
            key={l}
            style={[styles.langBtn, lang === l && styles.langActive]}
            onPress={() => setLang(l)}
          >
            <Text style={[styles.langTxt, lang === l && styles.langActiveTxt]}>
              {l.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Slides OR final role selection */}
      {!isLast ? (
        <>
          <FlatList
            ref={listRef}
            data={slides}
            renderItem={renderSlide}
            keyExtractor={(_, i) => i.toString()}
            horizontal pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEnabled={false}
            style={{ flex: 1 }}
          />

          {/* Dots */}
          <View style={styles.dotsRow}>
            {slides.map((_, i) => (
              <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>

          {/* Navigation */}
          <View style={styles.navRow}>
            <TouchableOpacity onPress={() => setIndex(totalSlides)}>
              <Text style={styles.skipTxt}>{t.skip}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.nextBtn} onPress={goNext}>
              <Text style={styles.nextTxt}>
                {index === totalSlides - 1 ? t.getStarted : t.next}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        /* Role selection screen */
        <View style={styles.roleScreen}>
          <Text style={styles.emoji}>🙋</Text>
          <Text style={[styles.title, isRTL && styles.rtl]}>{t.whoAreYou}</Text>
          <TouchableOpacity
            style={styles.roleBtn}
            onPress={() => onDone('traveler', lang)}
          >
            <Text style={styles.roleTxt}>{t.traveler}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.roleBtn, styles.roleBtnSecondary]}
            onPress={() => onDone('agency', lang)}
          >
            <Text style={[styles.roleTxt, styles.roleTxtSecondary]}>{t.agency}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
}

const S = StyleSheet.create

const styles = S({
  container:  { flex: 1, backgroundColor: '#0A2342' },
  langRow:    { flexDirection: 'row', justifyContent: 'center',
                gap: 8, paddingTop: 56, paddingBottom: 8 },
  langBtn:    { paddingHorizontal: 14, paddingVertical: 6,
                borderRadius: 20, borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.2)' },
  langActive: { backgroundColor: '#C85A1A', borderColor: '#C85A1A' },
  langTxt:    { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '600' },
  langActiveTxt: { color: '#fff' },
  slide:      { alignItems: 'center', justifyContent: 'center',
                paddingHorizontal: 32 },
  emoji:      { fontSize: 72, marginBottom: 24 },
  title:      { fontSize: 26, fontWeight: '700', color: '#fff',
                textAlign: 'center', marginBottom: 14 },
  subtitle:   { fontSize: 15, color: 'rgba(255,255,255,0.55)',
                textAlign: 'center', lineHeight: 24 },
  rtl:        { textAlign: 'right', writingDirection: 'rtl' },
  dotsRow:    { flexDirection: 'row', justifyContent: 'center',
                gap: 6, marginBottom: 24 },
  dot:        { width: 6, height: 6, borderRadius: 3,
                backgroundColor: 'rgba(255,255,255,0.2)' },
  dotActive:  { width: 20, backgroundColor: '#C85A1A' },
  navRow:     { flexDirection: 'row', justifyContent: 'space-between',
                alignItems: 'center', paddingHorizontal: 28,
                paddingBottom: 48 },
  skipTxt:    { color: 'rgba(255,255,255,0.35)', fontSize: 14 },
  nextBtn:    { backgroundColor: '#C85A1A', paddingHorizontal: 28,
                paddingVertical: 13, borderRadius: 14 },
  nextTxt:    { color: '#fff', fontSize: 15, fontWeight: '600' },
  roleScreen: { flex: 1, alignItems: 'center', justifyContent: 'center',
                paddingHorizontal: 32 },
  roleBtn:    { width: '100%', backgroundColor: '#C85A1A',
                paddingVertical: 16, borderRadius: 14,
                alignItems: 'center', marginTop: 16 },
  roleBtnSecondary: { backgroundColor: 'rgba(255,255,255,0.08)' },
  roleTxt:    { color: '#fff', fontSize: 16, fontWeight: '600' },
  roleTxtSecondary: { color: 'rgba(255,255,255,0.7)' },
})