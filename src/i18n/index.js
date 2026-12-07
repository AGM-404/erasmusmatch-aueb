import { createContext, useContext } from 'react'
import el from './el.js'

export const languageStorageKey = 'erasmusmatch-language'
export const supportedLanguages = ['en', 'el']
export const LanguageContext = createContext('en')

const dictionaries = { el }

// English text is the key. Missing translations fall back to English.
// Placeholders such as {count} are filled from `vars`.
export function translate(language, text, vars) {
  const dictionary = dictionaries[language]
  let result = (dictionary && dictionary[text]) || text
  if (vars) {
    result = result.replace(/\{(\w+)\}/g, (match, name) =>
      Object.hasOwn(vars, name) ? String(vars[name]) : match,
    )
  }
  return result
}

export function useLanguage() {
  return useContext(LanguageContext)
}

export function useT() {
  const language = useContext(LanguageContext)
  return (text, vars) => translate(language, text, vars)
}

// For data that carries both languages: { en: '...', el: '...' }.
export function pick(value, language) {
  if (value === null || value === undefined) return value
  if (typeof value === 'string') return value
  return value[language] ?? value.en
}

// Official Greek AUEB title in Greek; official English title in English when known.
export function courseTitle(course, language) {
  if (!course) return ''
  return language === 'en' ? course.titleEn ?? course.title : course.title
}

export function readStoredLanguage(storage) {
  try {
    const stored = storage.getItem(languageStorageKey)
    return supportedLanguages.includes(stored) ? stored : 'en'
  } catch {
    return 'en'
  }
}

// Greek labels that come from the AUEB data, with their English names.
const greekDataLabels = {
  'Υποχρεωτικά Μαθήματα': 'Required courses',
  'Μαθήματα Επιλογής': 'Electives',
  'Διεθνής Επιχειρηματικότητα και Καινοτομία': 'International Entrepreneurship and Innovation',
  'Διοίκηση Επιχειρήσεων & Ανθρώπινου Δυναμικού': 'Human Resource Management',
  'Επιχειρησιακή Αναλυτική': 'Business Analytics',
  'Ψηφιακό Μάρκετινγκ': 'Digital Marketing',
}

export function dataLabel(label, language) {
  return language === 'en' ? greekDataLabels[label] ?? label : label
}
