import { useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView,
} from 'react-native'
import { supabase } from '../../lib/supabase'
import { translations, type Lang } from '../../i18n'

type Props = {
  lang: Lang
  onLoginSuccess: () => void
  onGoRegister: () => void
}

export default function LoginScreen({ lang, onLoginSuccess, onGoRegister }: Props) {
  const t = translations[lang]
  const isRTL = lang === 'ar'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Remplis tous les champs')
      return
    }
    setLoading(true)
    setError('')

    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })

    setLoading(false)
    if (err) {
      setError(t.errorLogin)
    } else {
      onLoginSuccess()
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
        {/* Logo */}
        <Text style={styles.logo}>✈️</Text>
        <Text style={styles.appName}>SAFAR</Text>
        <Text style={[styles.subtitle, isRTL && styles.rtl]}>{t.welcomeBack}</Text>

        {/* Error message */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTxt}>{error}</Text>
          </View>
        ) : null}

        {/* Email input */}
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

        {/* Password input */}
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

        {/* Forgot password */}
        <TouchableOpacity style={styles.forgotRow}>
          <Text style={styles.forgotTxt}>{t.forgotPassword}</Text>
        </TouchableOpacity>

        {/* Login button */}
        <TouchableOpacity
          style={[styles.primaryBtn, loading && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.primaryTxt}>{t.login}</Text>
          }
        </TouchableOpacity>

        {/* Go to register */}
        <TouchableOpacity style={styles.secondaryBtn} onPress={onGoRegister}>
          <Text style={styles.secondaryTxt}>{t.noAccount}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container:    { flexGrow: 1, backgroundColor: '#0A2342',
                  alignItems: 'center', justifyContent: 'center',
                  padding: 28 },
  logo:         { fontSize: 52, marginBottom: 4 },
  appName:      { fontSize: 32, fontWeight: '800', color: '#fff',
                  letterSpacing: 4, marginBottom: 6 },
  subtitle:     { fontSize: 14, color: 'rgba(255,255,255,0.45)',
                  marginBottom: 28 },
  rtl:          { textAlign: 'right', writingDirection: 'rtl' },
  errorBox:     { width: '100%', backgroundColor: 'rgba(248,113,113,0.12)',
                  borderWidth: 0.5, borderColor: 'rgba(248,113,113,0.4)',
                  borderRadius: 10, padding: 12, marginBottom: 14 },
  errorTxt:     { color: '#F87171', fontSize: 13, textAlign: 'center' },
  inputWrapper: { width: '100%', marginBottom: 14 },
  label:        { fontSize: 12, color: 'rgba(255,255,255,0.5)',
                  marginBottom: 6 },
  input:        { backgroundColor: 'rgba(255,255,255,0.07)',
                  borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.12)',
                  borderRadius: 12, padding: 14, fontSize: 15,
                  color: '#fff', width: '100%' },
  inputRTL:     { textAlign: 'right' },
  forgotRow:    { alignSelf: 'flex-end', marginBottom: 22 },
  forgotTxt:    { color: 'rgba(200,90,26,0.8)', fontSize: 13 },
  primaryBtn:   { backgroundColor: '#C85A1A', width: '100%',
                  paddingVertical: 16, borderRadius: 14,
                  alignItems: 'center', marginBottom: 12 },
  btnDisabled:  { opacity: 0.6 },
  primaryTxt:   { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { width: '100%', paddingVertical: 14,
                  borderRadius: 14, alignItems: 'center',
                  borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.15)' },
  secondaryTxt: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
})