import { careerPaths } from './careerPaths'

export const experienceLevels = [
  'Débutant·e',
  'Intermédiaire',
  'Expérimenté·e',
] as const

export const studyLevels = [
  'Collège',
  'Lycée',
  'Études supérieures',
  'Formation professionnelle',
  'Autodidacte',
] as const

export const cognitiveProfiles = [
  'Standard',
  'Dyslexie',
  'TDAH',
  'Autisme',
  'Apprentissage visuel',
] as const

export const focusPeriods = [
  'Matin',
  'Après-midi',
  'Soir',
  'Variable',
] as const

export const sessionDurations = [
  '15 minutes',
  '25 minutes',
  '45 minutes',
  '1 heure',
] as const

export type ExperienceLevel = typeof experienceLevels[number]
export type StudyLevel = typeof studyLevels[number]
export type CognitiveProfile = typeof cognitiveProfiles[number]
export type FocusPeriod = typeof focusPeriods[number]
export type SessionDuration = typeof sessionDurations[number]

export interface StudentProfile {
  firstName: string
  lastName: string
  email: string
  age: number | null
  studyLevel: string
  fieldOfStudy: string
  careerGoal: string
  experienceLevel: string
  cognitiveProfiles: string[]
  tdahNeeds: string
  dyslexiaNeeds: string
  autismNeeds: string
  focusPeriod: string
  sessionDuration: string
  currentSkills: string[]
  learningGoal: string
}

const profileStorageKey = 'mindix.studentProfile'
const legacyCareerStorageKey = 'mindix.selectedCareer'

const defaultProfile: StudentProfile = {
  firstName: '',
  lastName: '',
  email: '',
  age: null,
  studyLevel: '',
  fieldOfStudy: '',
  careerGoal: '',
  experienceLevel: '',
  cognitiveProfiles: [],
  tdahNeeds: '',
  dyslexiaNeeds: '',
  autismNeeds: '',
  focusPeriod: '',
  sessionDuration: '',
  currentSkills: [],
  learningGoal: '',
}

const isStudentProfile = (value: unknown): value is StudentProfile => {
  if (typeof value !== 'object' || value === null) return false

  const profile = value as Record<string, unknown>

  return Boolean(
    typeof profile.firstName === 'string'
    && typeof profile.lastName === 'string'
    && typeof profile.email === 'string'
    && (typeof profile.age === 'number' || profile.age === null)
    && typeof profile.studyLevel === 'string'
    && typeof profile.fieldOfStudy === 'string'
    && typeof profile.careerGoal === 'string'
    && typeof profile.experienceLevel === 'string'
    && Array.isArray(profile.cognitiveProfiles)
    && profile.cognitiveProfiles.every(
      (profileType) => typeof profileType === 'string',
    )
    && typeof profile.tdahNeeds === 'string'
    && typeof profile.dyslexiaNeeds === 'string'
    && typeof profile.autismNeeds === 'string'
    && typeof profile.focusPeriod === 'string'
    && typeof profile.sessionDuration === 'string'
    && Array.isArray(profile.currentSkills)
    && profile.currentSkills.every((skill) => typeof skill === 'string')
    && typeof profile.learningGoal === 'string',
  )
}

export const getStudentProfile = (): StudentProfile => {
  const savedProfile = window.localStorage.getItem(profileStorageKey)

  if (savedProfile) {
    try {
      const parsedProfile: unknown = JSON.parse(savedProfile)
      if (typeof parsedProfile === 'object' && parsedProfile !== null) {
        const migratedProfile = {
          ...defaultProfile,
          ...parsedProfile,
          autismNeeds: (parsedProfile as Record<string, unknown>).autismNeeds ?? '',
        }
        if (isStudentProfile(migratedProfile)) return migratedProfile
      }
      console.error('Le profil MINDIX enregistré est invalide. Utilisation du profil de démonstration.')
    } catch (error) {
      console.error('Impossible de lire le profil MINDIX enregistré.', error)
    }
  }

  const savedCareer = window.localStorage.getItem(legacyCareerStorageKey)
  const careerGoal = careerPaths.find((career) => career.name === savedCareer)?.name

  return { ...defaultProfile, careerGoal: careerGoal ?? defaultProfile.careerGoal }
}

export const saveStudentProfile = (profile: StudentProfile) => {
  if (!isStudentProfile(profile)) {
    throw new Error('Impossible d’enregistrer un profil MINDIX invalide.')
  }

  window.localStorage.setItem(profileStorageKey, JSON.stringify(profile))
  window.localStorage.setItem(legacyCareerStorageKey, profile.careerGoal)
}

export const updateStudentCareerGoal = (careerGoal: string) => {
  const profile = getStudentProfile()
  saveStudentProfile({
    ...profile,
    careerGoal,
    currentSkills: profile.careerGoal === careerGoal ? profile.currentSkills : [],
  })
}
