export interface Agency {
  id: string
  owner_id?: string
  name: string
  description?: string
  logo_url?: string
  phone?: string
  email?: string
  city?: string
  is_verified: boolean
  rating: number
  total_reviews: number
  plan: 'free' | 'pro' | 'premium'
  created_at: string
}

export interface Trip {
  id: string
  agency_id: string
  title_fr: string
  title_en?: string
  title_ar?: string
  description_fr?: string
  description_en?: string
  description_ar?: string
  category: 'beach' | 'desert' | 'culture' | 'nature' | 'adventure' | 'wellness'
  destination: string
  duration_days: number
  price: number
  max_seats: number
  images?: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  is_active: boolean
  is_featured: boolean
  views: number
  created_at: string
  agency?: Agency  // joint quand on fetch avec agence
}

export interface Profile {
  id: string
  full_name?: string
  phone?: string
  avatar_url?: string
  role: 'traveler' | 'agency'
  language: 'fr' | 'en' | 'ar'
}

export const CATEGORIES = [
  { key: 'all',       label_fr: 'Tous',      label_en: 'All',       label_ar: 'الكل',     emoji: '✈️' },
  { key: 'beach',     label_fr: 'Plage',     label_en: 'Beach',     label_ar: 'شاطئ',    emoji: '🏖️' },
  { key: 'desert',    label_fr: 'Désert',    label_en: 'Desert',    label_ar: 'صحراء',   emoji: '🏜️' },
  { key: 'culture',   label_fr: 'Culture',   label_en: 'Culture',   label_ar: 'ثقافة',   emoji: '🏛️' },
  { key: 'nature',    label_fr: 'Nature',    label_en: 'Nature',    label_ar: 'طبيعة',   emoji: '🌿' },
  { key: 'adventure', label_fr: 'Aventure', label_en: 'Adventure', label_ar: 'مغامرة',  emoji: '🎒' },
  { key: 'wellness',  label_fr: 'Bien-être', label_en: 'Wellness', label_ar: 'راحة',    emoji: '💆' },
] as const

export const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  beach:     { bg: '#EFF6FF', text: '#1D4ED8' },
  desert:    { bg: '#FEF3C7', text: '#92400E' },
  culture:   { bg: '#F3E8FF', text: '#6B21A8' },
  nature:    { bg: '#DCFCE7', text: '#166534' },
  adventure: { bg: '#FEE2E2', text: '#991B1B' },
  wellness:  { bg: '#FCE7F3', text: '#9D174D' },
}