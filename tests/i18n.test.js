import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import auebCourseCatalog from '../src/data/auebCourseCatalog.json' with { type: 'json' }
import { featuredPartnerConfig } from '../src/data/featuredPartners.js'
import { getPartnerDisplayCity } from '../src/data/partnerDisplayLocations.js'
import { practicalInfoByErasmusCode } from '../src/data/practicalInfo.js'
import el from '../src/i18n/el.js'
import { courseTitle, dataLabel, pick, translate } from '../src/i18n/index.js'
import { academicInterestCategories } from '../src/utils/academicInterests.js'
import { approvalStatuses } from '../src/utils/approvalRequest.js'

const appSource = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const staticKeys = [
  ...[...appSource.matchAll(/\bt\(\s*'((?:[^'\\]|\\.)*)'/g)].map((match) => match[1].replace(/\\'/g, "'")),
  ...[...appSource.matchAll(/\btranslate\(\s*language,\s*'((?:[^'\\]|\\.)*)'/g)].map((match) => match[1]),
]
// Values that reach t() through variables.
const dynamicKeys = [
  'Explore', 'Matches', 'Saved', 'Profile', 'All places',
  'Austria', 'Belgium', 'Bulgaria', 'Latvia', 'Slovakia', 'winter', 'spring',
  'English', 'French', 'German', 'Italian', 'Spanish', 'Portuguese', 'Greek', 'Other', 'Native',
  'Current verified', 'Historical', 'Unverified candidate', 'Location not listed',
  'The target is reached by explicitly verified ECTS.', 'Verified ECTS are below the target.', 'Academic confirmation required',
  'Enter your full name.', 'Enter your student email.', 'Enter a valid email address, e.g. name@aueb.gr.', 'Enter your department.',
  ...academicInterestCategories,
  ...approvalStatuses,
  ...featuredPartnerConfig.map(({ erasmusCode }) => getPartnerDisplayCity(erasmusCode)),
]

const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

test('every text the app shows has a Greek translation', () => {
  const missing = [...new Set([...staticKeys, ...dynamicKeys])].filter((key) => !el[key])
  assert.deepEqual(missing, [])
})

test('Greek translations keep the same placeholders as the English text', () => {
  const broken = Object.entries(el).filter(([english, greek]) =>
    placeholders(english).join() !== placeholders(greek).join(),
  )
  assert.deepEqual(broken, [])
})

test('translate fills placeholders and falls back to English', () => {
  assert.equal(translate('el', '{count} selected', { count: 3 }), '3 επιλεγμένα')
  assert.equal(translate('en', '{count} selected', { count: 3 }), '3 selected')
  assert.equal(translate('el', 'Text with no translation'), 'Text with no translation')
})

test('every AUEB course has an English title and Greek remains the official title', () => {
  for (const course of auebCourseCatalog) {
    assert.ok(course.titleEn, `missing English title for ${course.title}`)
    assert.ok(['official', 'translation'].includes(course.titleEnSource))
    assert.equal(courseTitle(course, 'el'), course.title)
    assert.equal(courseTitle(course, 'en'), course.titleEn)
  }
  assert.ok(auebCourseCatalog.filter((course) => course.titleEnSource === 'official').length >= 70)
})

test('AUEB category labels have English names', () => {
  for (const course of auebCourseCatalog) {
    for (const category of course.categories) {
      assert.notEqual(dataLabel(category.label, 'en'), category.label, category.label)
    }
  }
})

test('practical information has both languages for every text', () => {
  for (const info of Object.values(practicalInfoByErasmusCode)) {
    for (const value of [info.housing, info.deadlines, info.costs.note, info.costs.source.label, ...info.links.map((link) => link.label)]) {
      if (value === null || value === undefined) continue
      assert.ok(pick(value, 'en') && pick(value, 'el') && pick(value, 'el') !== pick(value, 'en'))
    }
  }
})
