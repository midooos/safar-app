import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView, Alert,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { translations, type Lang } from '../../i18n'

type Props = {
  lang: Lang
  role: 'traveler' | 'agency'
  onRegisterSuccess: () => void
  onGoLogin: () => void
}

export default function RegisterScreen({
  lang, role, onRegisterSuccess, onGoLogin,
}: Props) {
  const t = translations[lang]
  const isRTL = lang === 'ar'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRegister = async () => {
    if (!fullName || !email || !password) {
      setError('Remplis tous les champs')
      return
    }
    if (password.length < 6) {
      setError('Mot de passe trop court (min 6 caractères)')
      return
    }
    setLoading(true)
    setError('')

    const { error: err } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role,        
          language: lang,
        },
      },
    })

    setLoading(false)
    if (err) {
      setError(t.errorRegister + ': ' + err.message)
    } else {
      Alert.alert(
        '✅ Compte créé !',
        t.successRegister,
        [{ text: 'OK', onPress: onRegisterSuccess }]
      )
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>
          {role === 'traveler' ? '🎒' : '🏢'}
        </Text>
        <Text style={[styles.title, isRTL && styles.rtl]}>{t.register}</Text>
        <Text style={[styles.subtitle, isRTL && styles.rtl]}>{t.createAccount}</Text>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTxt}>{error}</Text>
          </View>
        ) : null}

        {/* Full name */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.label, isRTL && styles.rtl]}>{t.fullName}</Text>
          <TextInput
            style={[styles.input, isRTL && styles.inputRTL]}
            placeholder={t.fullName}
            placeholderTextColor="rgba(255,255,255,0.25)"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            textAlign={isRTL ? 'right' : 'left'}
          />
        </View>

        {/* Email */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.label, isRTL && styles.rtl]}>{t.email}</Text>
          <TextInput
            style={[styles.input, isRTL && styles.inputRTL]}
            placeholder={t.email}
            placeholderTextColor="rgba(255,255,255,0.25)"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            textAlign={isRTL ? 'right' : 'left'}
          />
        </View>

        {/* Password */}
        <View style={styles.inputWrapper}>
          <Text style={[styles.label, isRTL && styles.rtl]}>{t.password}</Text>
          <TextInput
            style={[styles.input, isRTL && styles.inputRTL]}
            placeholder={t.password}
            placeholderTextColor="rgba(255,255,255,0.25)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textAlign={isRTL ? 'right' : 'left'}
          />
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.btnDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.primaryTxt}>{t.register}</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryBtn} onPress={onGoLogin}>
          <Text style={styles.secondaryTxt}>{t.hasAccount}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container:    { flexGrow: 1, backgroundColor: '#0A2342',
                  alignItems: 'center', justifyContent: 'center',
                  padding: 28 },
  logo:         { fontSize: 52, marginBottom: 10 },
  title:        { fontSize: 26, fontWeight: '800', color: '#fff',
                  marginBottom: 6 },
  subtitle:     { fontSize: 13, color: 'rgba(255,255,255,0.4)',
                  marginBottom: 24 },
  rtl:          { textAlign: 'right', writingDirection: 'rtl' },
  errorBox:     { width: '100%', backgroundColor: 'rgba(248,113,113,0.12)',
                  borderWidth: 0.5, borderColor: 'rgba(248,113,113,0.4)',
                  borderRadius: 10, padding: 12, marginBottom: 14 },
  errorTxt:     { color: '#F87171', fontSize: 13, textAlign: 'center' },
  inputWrapper: { width: '100%', marginBottom: 14 },
  label:        { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 6 },
  input:        { backgroundColor: 'rgba(255,255,255,0.07)',
                  borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
                  borderRadius: 12, padding: 14, fontSize: 15,
                  color: '#fff', width: '100%' },
  inputRTL:     { textAlign: 'right' },
  primaryBtn:   { backgroundColor: '#C85A1A', width: '100%',
                  paddingVertical: 16, borderRadius: 14,
                  alignItems: 'center', marginBottom: 12 },
  btnDisabled:  { opacity: 0.6 },
  primaryTxt:   { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { width: '100%', paddingVertical: 14,
                  borderRadius: 14, alignItems: 'center',
                  borderWidth: 0.5,
                  borderColor: 'rgba(255,255,255,0.15)' },
  secondaryTxt: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
})