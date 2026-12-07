import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  LanguageContext,
  courseTitle,
  dataLabel,
  languageStorageKey,
  pick,
  readStoredLanguage,
  translate,
  useLanguage,
  useT,
} from './i18n/index.js'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ClipboardCopy,
  Columns3,
  Compass,
  Download,
  GraduationCap,
  Heart,
  CircleHelp,
  Mail,
  MapPin,
  Search,
  Sparkles,
  Upload,
  UserRound,
} from 'lucide-react'
import { academicRules } from './data/academicRules.js'
import auebCourseCatalog from './data/auebCourseCatalog.json' with { type: 'json' }
import featuredCourseCandidates from './data/featuredCourseCandidates.json' with { type: 'json' }
import { mergeCourseRecords, parseCourseData, validateCourseRecords } from './data/courseData.js'
import { erasmusPartners, partnershipSourceUrl } from './data/erasmusPartners.js'
import { selectFeaturedPartners, summarizeCourseVerification } from './data/featuredPartners.js'
import { getPartnerCityImage } from './data/partnerCityImages.js'
import { getPartnerDisplayCity } from './data/partnerDisplayLocations.js'
import {
  auebApplicationInfo,
  erasmusGrantSourceUrl,
  getPracticalInfo,
  localizeAmount,
  practicalInfoCheckedAt,
} from './data/practicalInfo.js'
import {
  auebCourseCatalogUrl,
  getAuebCoursesForSemester,
  getSelectedAuebCourseIds,
  groupAuebCoursesByCategory,
  hydrateAuebCourseSelections,
  toggleAuebCourseSelection,
  validateAuebSelectionIds,
} from './utils/auebCourseCatalog.js'
import {
  approvalStatuses,
  buildApprovalEmail,
  calculatePairingEcts,
  createMailtoLink,
  getApprovalDraftReadiness,
  getCourseReviewWarnings,
  isSelectableHostCourse,
  normalizeCoursePairings,
  toggleCoursePairing,
  toggleSelectedHostCourse,
} from './utils/approvalRequest.js'
import {
  academicInterestCategories,
  academicInterestsStorageKey,
  parseAcademicInterestPreferences,
  serializeAcademicInterestPreferences,
} from './utils/academicInterests.js'
import {
  auebSelectionStorageKey,
  getProfileFieldErrors,
  readSavedProfile,
  saveProfile as persistProfile,
} from './utils/profilePersistence.js'
import {
  generateRecommendations,
  getPartnerCourseRecommendations,
} from './utils/recommendationEngine.js'
import './App.css'

const featuredPartners = selectFeaturedPartners(erasmusPartners)

const partnerCountries = [...new Set(featuredPartners.map(({ country }) => country))]
  .sort((left, right) => left.localeCompare(right))
const languageOptions = ['English', 'French', 'German', 'Italian', 'Spanish', 'Portuguese', 'Greek', 'Other']
const languageLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Native']
const initialProfile = {
  courses: [],
  semester: 'winter',
  languages: [],
  name: '',
  email: '',
  studentNumber: '',
  department: 'Marketing and Communication',
  coordinatorEmail: '',
}

function readStoredArray(key, validate = (value) => value) {
  try {
    const stored = localStorage.getItem(key)
    if (!stored) return { value: [], error: '' }
    const value = validate(JSON.parse(stored))
    if (!Array.isArray(value)) throw new Error('Stored data must be an array.')
    return { value, error: '' }
  } catch (error) {
    return { value: [], error: `Could not read saved ${key} data: ${error.message}` }
  }
}

function readStoredAcademicInterests() {
  try {
    const stored = localStorage.getItem(academicInterestsStorageKey)
    return {
      value: stored ? parseAcademicInterestPreferences(stored) : {},
      error: '',
    }
  } catch (error) {
    return {
      value: {},
      error: `Could not read saved academic interests: ${error.message}`,
    }
  }
}

function validateStoredRequests(value) {
  if (!Array.isArray(value)) throw new Error('Stored approval requests must be an array.')
  if (!value.every((request) =>
    request && typeof request.id === 'string' &&
    approvalStatuses.includes(request.status) &&
    typeof request.partnerName === 'string' &&
    typeof request.body === 'string',
  )) {
    throw new Error('Saved approval requests have an invalid status or format.')
  }
  return value
}

function validateStoredAuebSelection(value) {
  return validateAuebSelectionIds(value)
}

function courseMatchesPartner(course, partner, partners) {
  if (course.partnerId) return course.partnerId === String(partner.id)
  if (!course.erasmusCode || course.erasmusCode !== partner.erasmusCode) return false
  return partners.filter((item) => item.erasmusCode === course.erasmusCode).length === 1
}

const tabs = [
  { id: 'explore', label: 'Explore', Icon: Compass },
  { id: 'matches', label: 'Matches', Icon: Sparkles },
  { id: 'saved', label: 'Saved', Icon: Bookmark },
  { id: 'profile', label: 'Profile', Icon: UserRound },
]

function CityVisual({ city, className = '' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const image = getPartnerCityImage(city)
  const initials = city
    ? city.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : 'EU'

  return (
    <span className={`partner-city-visual${className ? ` ${className}` : ''}`}>
      <span className="partner-city-placeholder" aria-hidden="true"><span>{initials}</span></span>
      {image && !imageFailed && (
        <img
          className="partner-city-photo"
          src={image.src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      )}
    </span>
  )
}

function pairAuebTitle(pair, language) {
  return language === 'en' ? pair.auebTitleEn ?? pair.auebTitle : pair.auebTitle
}

function verificationLabel(status, t) {
  return {
    current_verified: t('current verified'),
    historical: t('historical'),
    unverified_candidate: t('unverified candidate'),
  }[status] ?? status
}

function eligibilityLabel(value, t) {
  if (value === null || value === undefined) return t('unknown')
  return value ? t('eligible') : t('not eligible')
}

function PartnerCard({ partner, city, isSaved, onToggleSave, onOpen, courseRecords }) {
  const t = useT()
  const image = getPartnerCityImage(city)
  const courseSummary = summarizeCourseVerification(partner, courseRecords, erasmusPartners)
  const name = partner.featuredDisplayName ?? partner.university
  const place = `${t(city)}, ${t(partner.country)}`

  return (
    <article className="university-card partner-card">
      <button
        className="partner-image-button"
        type="button"
        onClick={() => onOpen(partner)}
        aria-label={t('View {name}, {place}', { name, place })}
      >
        <CityVisual city={city} />
        <span className="image-tag partner-course-status-tag">
          {partner.featuredGroup === 'additional_candidate'
            ? t('Additional candidate · verification incomplete')
            : courseSummaryLabel(courseSummary, partner, t)}
        </span>
        {!image && (
          <span className="image-tag">{t('Illustrative placeholder · not a university photo')}</span>
        )}
      </button>
      <button
        className={`favorite-button${isSaved ? ' is-saved' : ''}`}
        type="button"
        onClick={() => onToggleSave(`partner:${partner.id}`)}
        aria-label={isSaved ? t('Remove {name} from saved', { name }) : t('Save {name}', { name })}
        aria-pressed={isSaved}
      >
        <Heart size={19} fill={isSaved ? 'currentColor' : 'none'} />
      </button>
      <button className="card-info" type="button" onClick={() => onOpen(partner)}>
        <span className="card-location"><MapPin size={14} /> {place}</span>
        <span className="card-title">{name}</span>
        <span className="card-link">{t('Partnership details')} <ArrowRight size={15} /></span>
      </button>
    </article>
  )
}

function courseSummaryLabel(summary, partner, t) {
  if (partner.featuredGroup === 'additional_candidate') return t('Additional candidate · course verification incomplete')
  if (summary.currentVerified > 0) {
    return t('{count} current verified listing(s) · completeness unconfirmed', { count: summary.currentVerified })
  }
  return t('Course verification incomplete')
}

function PracticalInfoPanel({ partner }) {
  const t = useT()
  const language = useLanguage()
  const info = getPracticalInfo(partner.erasmusCode)
  if (!info) return null
  const { costs } = info
  return (
    <section className="practical-info-panel" aria-labelledby={`practical-${partner.id}`}>
      <h2 id={`practical-${partner.id}`}>{t('Practical information')}</h2>
      <dl>
        <div>
          <dt>{t('Erasmus+ grant')}</dt>
          <dd>
            {info.grant
              ? <>{t('€{amount} per month ({group}).', { amount: info.grant.monthlyEur, group: pick(info.grant.label, language) })} <a href={erasmusGrantSourceUrl} target="_blank" rel="noreferrer">{t('IKY 2026 rates')}</a></>
              : t('Not listed')}
          </dd>
        </div>
        <div>
          <dt>{t('Monthly living costs')}</dt>
          <dd>
            {costs ? (
              <>
                <table className="cost-table">
                  <tbody>
                    {costs.rows.map((item) => (
                      <tr key={item.label.en}>
                        <th scope="row">{pick(item.label, language)}</th>
                        <td>{localizeAmount(item.amount, language)}</td>
                      </tr>
                    ))}
                    <tr className="cost-total">
                      <th scope="row">{t('Total per month')}</th>
                      <td>{localizeAmount(costs.total, language)}</td>
                    </tr>
                  </tbody>
                </table>
                {costs.note && <p className="cost-note">{pick(costs.note, language)}</p>}
                <p className="cost-note">
                  {t('Source:')} <a href={costs.source.url} target="_blank" rel="noreferrer">{pick(costs.source.label, language)}</a>
                  {costs.extraSource && <>{' · '}<a href={costs.extraSource.url} target="_blank" rel="noreferrer">{pick(costs.extraSource.label, language)}</a></>}
                </p>
              </>
            ) : t('No official estimate found. Check the university links below.')}
          </dd>
        </div>
        <div><dt>{t('Housing')}</dt><dd>{pick(info.housing, language)}</dd></div>
        <div><dt>{t('Deadlines')}</dt><dd>{pick(info.deadlines, language) ?? t('Not published in the sources checked. Ask the AUEB Erasmus office.')}</dd></div>
        <div>
          <dt>{t('Applying at AUEB')}</dt>
          <dd>{pick(auebApplicationInfo.window, language)} {pick(auebApplicationInfo.eligibility, language)} <a href={auebApplicationInfo.sourceUrl} target="_blank" rel="noreferrer">{t('Department guide')}</a></dd>
        </div>
      </dl>
      <div className="practical-links">
        {info.links.map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noreferrer">{pick(link.label, language)} <ArrowRight size={13} /></a>
        ))}
      </div>
      <p className="practical-checked">{t('From official sources, checked {date}. Amounts change every year, so confirm them before you apply.', { date: practicalInfoCheckedAt })}</p>
    </section>
  )
}

function PartnerDetail({
  partner,
  city,
  isSaved,
  onToggleSave,
  onBack,
  onEditProfile,
  courseRecommendations,
}) {
  const t = useT()
  const language = useLanguage()
  const image = getPartnerCityImage(city)
  const partnerCourses = courseRecommendations.catalogCourses
  const selectedAuebCourses = courseRecommendations.selectedCourses
  const recommendedPairs = courseRecommendations.recommendedPairs
  const potentialPairs = courseRecommendations.potentialPairs
  const place = `${t(city)}, ${t(partner.country)}`
  const semesterName = (value) => (value === 'spring' ? t('spring') : value === 'winter' ? t('winter') : value)

  return (
    <section className="detail-view">
      <button className="back-button" type="button" onClick={onBack}>
        <ArrowLeft size={17} /> {t('Back to destinations')}
      </button>
      <div className="partner-detail-hero">
        <CityVisual city={city} className="partner-detail-placeholder" />
        <span className="detail-photo-label"><MapPin size={15} /> {place}</span>
        <span className="image-tag partner-detail-badge">{t('Erasmus Partner')}</span>
        {partner.featuredGroup === 'additional_candidate' && (
          <span className="image-tag partner-course-status-tag">{t('Additional candidate · course verification incomplete')}</span>
        )}
      </div>
      <div className="detail-body">
        <div className="detail-heading">
          <div>
            <span className="eyebrow">
              {partner.partnershipStatus === 'confirmed' ? t('CONFIRMED ERASMUS PARTNERSHIP') : t('PARTNERSHIP STATUS NOT VERIFIED')} · {partner.academicYear}
            </span>
            <h1>{partner.featuredDisplayName ?? partner.university}</h1>
            <p className="detail-location"><MapPin size={16} /> {place}</p>
          </div>
          <button
            className={`detail-save${isSaved ? ' is-saved' : ''}`}
            type="button"
            onClick={() => onToggleSave(`partner:${partner.id}`)}
            aria-label={isSaved ? t('Remove partnership from saved') : t('Save partnership')}
            aria-pressed={isSaved}
          >
            <Heart size={19} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="partner-detail-panel">
          <h2>{t('Partnership and catalog details')}</h2>
          <dl>
            <div><dt>{t('Erasmus code')}</dt><dd>{partner.erasmusCode}</dd></div>
            <div><dt>{t('Study cycle')}</dt><dd>{partner.studyCycle}</dd></div>
            <div><dt>{t('Partnership')}</dt><dd>{partner.partnershipStatus === 'confirmed' ? t('Confirmed by AUEB partnership data') : t('Not verified')}</dd></div>
            <div>
              <dt>{t('Official catalog source')}</dt>
              <dd>
                {partner.catalogSourceUrl
                  ? <a href={partner.catalogSourceUrl} target="_blank" rel="noreferrer">{t('Source located · catalog status requires review')}</a>
                  : t('Not located')}
              </dd>
            </div>
            <div><dt>{t('Catalog status')}</dt><dd>{t(partner.catalogStatus)}</dd></div>
            <div><dt>{t('Winter {year}', { year: partner.academicYear })}</dt><dd>{partner.semesterCatalogs.winter === 'verified' ? t('Catalog verified') : t('Catalog not verified')}</dd></div>
            <div><dt>{t('Spring {year}', { year: partner.academicYear })}</dt><dd>{partner.semesterCatalogs.spring === 'verified' ? t('Catalog verified') : t('Catalog not verified')}</dd></div>
            <div><dt>{t('Imported course listings')}</dt><dd>{partnerCourses.length > 0 ? t('{count} listing(s); review their individual status below', { count: partnerCourses.length }) : t('No course or credit data loaded')}</dd></div>
          </dl>
          <PracticalInfoPanel partner={partner} />
          <section className="detail-course-section" aria-labelledby="recommended-host-courses">
            <h2 id="recommended-host-courses">{t('Recommended for Your AUEB Courses')}</h2>
            {selectedAuebCourses.length === 0 ? (
              <div className="aueb-catalog-empty">
                <p>{t('Select AUEB courses in Profile to see personalized host-course recommendations.')}</p>
                <button type="button" className="secondary-button" onClick={onEditProfile}>{t('Select AUEB courses')}</button>
              </div>
            ) : recommendedPairs.length === 0 ? (
              <div className="approval-empty">
                <p>{t('No verified course matches available yet for your selected AUEB courses.')}</p>
                {courseRecommendations.academicMatch?.missingEvidence?.length > 0 && (
                  <details className="evidence-gaps">
                    <summary>{t('Why is there no verified match? ({count} missing details)', { count: courseRecommendations.academicMatch.missingEvidence.length })}</summary>
                    {language === 'el' && <p className="cost-note">{t('These technical details are shown in English.')}</p>}
                    <ul>
                      {courseRecommendations.academicMatch.missingEvidence.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </details>
                )}
              </div>
            ) : (
              <div className="partner-course-details">
                {recommendedPairs.map((pair) => (
                  <article className="partner-course-detail-row" key={`${pair.auebCourseId}:${pair.hostCourseId}`}>
                    <strong>{pairAuebTitle(pair, language)} ↔ {pair.hostTitle}</strong>
                    <span>{t('Evidence-supported academic fit · shared topics: {topics} · shared course content: {content}.', { topics: pair.sharedTopics.join(', '), content: pair.sharedContent.join(', ') })}</span>
                    <span>{t('Host ECTS {host} · Proposed AUEB recognition ECTS {aueb} (unapproved) · Host status {status} · Pending Academic Approval.', { host: pair.hostEcts ?? t('unknown'), aueb: pair.auebEcts ?? t('unknown'), status: verificationLabel(pair.hostVerificationStatus, t) })}</span>
                    <span className="evidence-source-links">
                      {pair.auebUrl && <a href={pair.auebUrl} target="_blank" rel="noreferrer">{t('Official AUEB course page')}</a>}
                      {pair.hostUrl && <a href={pair.hostUrl} target="_blank" rel="noreferrer">{t('Host catalog')}</a>}
                      {pair.hostSyllabusUrl && <a href={pair.hostSyllabusUrl} target="_blank" rel="noreferrer">{t('Host syllabus')}</a>}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
          <section className="detail-course-section" aria-labelledby="potential-host-courses">
            <h2 id="potential-host-courses">{t('Possible matches — to be confirmed')}</h2>
            {selectedAuebCourses.length === 0 ? (
              <p className="approval-empty">{t('Select AUEB courses in Profile to check for potential host-course matches.')}</p>
            ) : potentialPairs.length === 0 ? (
              <p className="approval-empty">{t('No possible course matches were found for your selected AUEB courses.')}</p>
            ) : (
              <div className="partner-course-details">
                {potentialPairs.map((pair) => (
                  <article className="partner-course-detail-row" key={`${pair.auebCourseId}:${pair.hostCourseId}`}>
                    <strong>{pairAuebTitle(pair, language)} ↔ {pair.hostTitle}</strong>
                    <span>{t('Shared topics: {topics}. This is a candidate for review, not a verified match or approved equivalency.', { topics: pair.sharedTopics.join(', ') })}</span>
                    <span>{t('Host ECTS {host} · Proposed AUEB recognition ECTS {aueb} (unapproved) · Host status {status}.', { host: pair.hostEcts ?? t('unknown'), aueb: pair.auebEcts ?? t('unknown'), status: verificationLabel(pair.hostVerificationStatus, t) })}</span>
                    <details className="evidence-gaps">
                      <summary>{t('What still needs checking')}</summary>
                      {language === 'el' && <p className="cost-note">{t('These technical details are shown in English.')}</p>}
                      <p>{pair.missingEvidence.join('; ') || t('Additional academic verification is required.')}</p>
                    </details>
                    <span className="evidence-source-links">
                      {pair.auebUrl && <a href={pair.auebUrl} target="_blank" rel="noreferrer">{t('Official AUEB course page')}</a>}
                      {pair.hostUrl && <a href={pair.hostUrl} target="_blank" rel="noreferrer">{t('Host catalog')}</a>}
                      {pair.hostSyllabusUrl && <a href={pair.hostSyllabusUrl} target="_blank" rel="noreferrer">{t('Host syllabus')}</a>}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
          {partnerCourses.length > 0 && (
            <section className="detail-course-section" aria-labelledby="all-host-courses">
              <h2 id="all-host-courses">{t('Browse All Host Courses')}</h2>
              <p className="approval-empty">{t('Complete imported catalogue · listings are not recommendations and retain their individual verification status.')}</p>
              <div className="partner-course-details">
              {partnerCourses.map((course) => (
                <div className="partner-course-detail-row" key={course.id}>
                  <strong>{course.title} <small>{course.courseCode}</small></strong>
                  <span>{t('{year} · {semester} · {ects} ECTS · {language} · Bachelor {bachelor} · Exchange {exchange}', {
                    year: course.academicYear,
                    semester: semesterName(course.semester),
                    ects: course.ects ?? t('Unknown'),
                    language: course.language ? t(course.language) : t('Language unknown'),
                    bachelor: eligibilityLabel(course.bachelorEligible, t),
                    exchange: eligibilityLabel(course.exchangeEligible, t),
                  })}</span>
                  <span>{t('{status} · checked {date}', { status: verificationLabel(course.verificationStatus, t), date: course.lastCheckedAt?.slice(0, 10) ?? t('date unknown') })}</span>
                  {course.catalogUrl && <a href={course.catalogUrl} target="_blank" rel="noreferrer">{t('Catalog source')}</a>}
                  {course.syllabusUrl && <a href={course.syllabusUrl} target="_blank" rel="noreferrer">{t('Syllabus')}</a>}
                </div>
              ))}
              </div>
            </section>
          )}
          <p>{t('City shown for display from the location encoded in the Erasmus code. It does not confirm the specific campus or course location.')}</p>
          {image && (
            <p className="partner-photo-credit">
              {t('City photo by')} <a href={image.source} target="_blank" rel="noreferrer">{image.creator} {t('on Wikimedia Commons')}</a>
              {' · '}<a href={image.licenseUrl} target="_blank" rel="noreferrer">{image.license}</a>. {t('Cropped to fit the card.')}
            </p>
          )}
          {!image && <p>{t('Illustrative placeholder only; no university photo is shown.')}</p>}
        </div>
      </div>
    </section>
  )
}

function App() {
  const [language, setLanguageState] = useState(() => readStoredLanguage(window.localStorage))
  const t = (text, vars) => translate(language, text, vars)
  const [storedCourses] = useState(() => readStoredArray('erasmusmatch-course-listings', validateCourseRecords))
  const [storedRequests] = useState(() => readStoredArray('erasmusmatch-approval-requests', validateStoredRequests))
  const [storedAuebSelection] = useState(() => readStoredArray(auebSelectionStorageKey, validateStoredAuebSelection))
  const [storedProfile] = useState(() => readSavedProfile(window.localStorage, initialProfile))
  const [storedAcademicInterests] = useState(readStoredAcademicInterests)
  const [activeTab, setActiveTab] = useState('explore')
  const [selectedCountry, setSelectedCountry] = useState('All places')
  const [selectedPartnerSemester, setSelectedPartnerSemester] = useState('all')
  const [search, setSearch] = useState('')
  const [storedSavedIds] = useState(() => readStoredArray('erasmusmatch-saved-partners', (value) => {
    if (!Array.isArray(value) || !value.every((id) => typeof id === 'string')) {
      throw new Error('Saved places must be a list of ids.')
    }
    return value
  }))
  const [savedIds, setSavedIds] = useState(storedSavedIds.value)
  const [selectedPartner, setSelectedPartner] = useState(null)
  const [profile, setProfile] = useState(() => ({
    ...storedProfile.value,
    courses: hydrateAuebCourseSelections(auebCourseCatalog, storedAuebSelection.value),
  }))
  const [academicInterestRatings, setAcademicInterestRatings] = useState(storedAcademicInterests.value)
  const [courseRecords, setCourseRecords] = useState(() => mergeCourseRecords(
    validateCourseRecords(featuredCourseCandidates), storedCourses.value,
  ))
  const [approvalRequests, setApprovalRequests] = useState(storedRequests.value)
  const [coursePersistenceError, setCoursePersistenceError] = useState('')
  const [requestPersistenceError, setRequestPersistenceError] = useState('')
  const [auebSelectionPersistenceError, setAuebSelectionPersistenceError] = useState('')
  const [academicInterestPersistenceError, setAcademicInterestPersistenceError] = useState('')
  const [profilePersistenceError, setProfilePersistenceError] = useState('')
  const selectedAuebCourses = useMemo(
    () => profile.courses.filter((course) => course.selected),
    [profile.courses],
  )
  const detailCourseRecommendations = useMemo(() => {
    if (!selectedPartner) return null
    const partnerCatalog = courseRecords.filter((course) =>
      courseMatchesPartner(course, selectedPartner, erasmusPartners)
    )
    const matchingHostCourses = partnerCatalog.filter((course) =>
      course.academicYear === selectedPartner.academicYear &&
      course.semester === profile.semester,
    )
    return getPartnerCourseRecommendations({
      partner: selectedPartner,
      selectedAuebCourses,
      matchingHostCourses,
      catalogCourses: partnerCatalog,
      studentLanguages: profile.languages,
      semester: profile.semester,
      rules: academicRules,
    })
  }, [
    selectedPartner,
    courseRecords,
    profile.semester,
    profile.languages,
    selectedAuebCourses,
  ])
  const storageError = [
    storedCourses.error,
    storedRequests.error,
    storedAuebSelection.error,
    storedProfile.error,
    storedAcademicInterests.error,
    coursePersistenceError,
    requestPersistenceError,
    auebSelectionPersistenceError,
    academicInterestPersistenceError,
    profilePersistenceError,
  ].filter(Boolean).join(' ')

  useEffect(() => {
    if (storedAuebSelection.error) return
    try {
      localStorage.setItem(
        auebSelectionStorageKey,
        JSON.stringify(getSelectedAuebCourseIds(profile.courses)),
      )
      setAuebSelectionPersistenceError('')
    } catch (error) {
      setAuebSelectionPersistenceError(translate(language, 'AUEB course selections could not be saved in this browser: {message}', { message: error.message }))
    }
  }, [profile.courses, storedAuebSelection.error, language])

  function saveCurrentProfile(profileToSave = profile) {
    try {
      const result = persistProfile(window.localStorage, profileToSave)
      setProfilePersistenceError(result.error)
      return result
    } catch (error) {
      const message = t('Profile could not be saved in this browser: {message}', { message: error.message })
      setProfilePersistenceError(message)
      return { success: false, error: message }
    }
  }

  useEffect(() => {
    if (storedAcademicInterests.error) return
    try {
      localStorage.setItem(
        academicInterestsStorageKey,
        serializeAcademicInterestPreferences(academicInterestRatings),
      )
      setAcademicInterestPersistenceError('')
    } catch (error) {
      setAcademicInterestPersistenceError(translate(language, 'Academic interest preferences could not be saved in this browser: {message}', { message: error.message }))
    }
  }, [academicInterestRatings, storedAcademicInterests.error, language])

  function importCourseRecords(importedCourses) {
    const updated = mergeCourseRecords(courseRecords, importedCourses)
    setCourseRecords(updated)
    try {
      if (!storedCourses.error) {
        localStorage.setItem('erasmusmatch-course-listings', JSON.stringify(updated))
        setCoursePersistenceError('')
      }
    } catch (error) {
      setCoursePersistenceError(t('Course listings could not be saved in this browser: {message}', { message: error.message }))
    }
  }

  function saveApprovalRequests(update) {
    const updated = typeof update === 'function' ? update(approvalRequests) : update
    setApprovalRequests(updated)
    try {
      if (!storedRequests.error) {
        localStorage.setItem('erasmusmatch-approval-requests', JSON.stringify(updated))
        setRequestPersistenceError('')
      }
    } catch (error) {
      setRequestPersistenceError(t('Approval status could not be saved in this browser: {message}', { message: error.message }))
    }
  }

  const visiblePartners = useMemo(() => {
    const query = search.trim().toLowerCase()
    return featuredPartners.filter((partner) => {
      const matchesCountry = selectedCountry === 'All places' || partner.country === selectedCountry
      const matchesSearch =
        !query ||
        `${partner.featuredDisplayName} ${partner.university} ${getPartnerDisplayCity(partner.erasmusCode) ?? ''} ${partner.country} ${translate('el', getPartnerDisplayCity(partner.erasmusCode) ?? '')} ${translate('el', partner.country)}`.toLowerCase().includes(query)
      const matchesTab = activeTab !== 'saved' || savedIds.includes(`partner:${partner.id}`)
      const matchesSemester = selectedPartnerSemester === 'all' ||
        partner.semesterCatalogs[selectedPartnerSemester] === 'verified'
      return matchesCountry && matchesSearch && matchesTab && matchesSemester
    })
  }, [activeTab, search, savedIds, selectedCountry, selectedPartnerSemester])

  useEffect(() => {
    try {
      localStorage.setItem('erasmusmatch-saved-partners', JSON.stringify(savedIds))
    } catch {
      // Saving favourites is a convenience; the list still works for this visit.
    }
  }, [savedIds])

  function setLanguage(code) {
    setLanguageState(code)
    try {
      localStorage.setItem(languageStorageKey, code)
    } catch {
      // The choice still applies for this visit.
    }
  }

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  function toggleSaved(id) {
    setSavedIds((current) =>
      current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id],
    )
  }

  function changeTab(tab) {
    setSelectedPartner(null)
    setActiveTab(tab)
    if (tab !== 'explore' && tab !== 'saved') {
      setSearch('')
      setSelectedCountry('All places')
    }
  }

  return (
    <LanguageContext.Provider value={language}>
    <div className="app-shell" lang={language}>
      <aside className="side-nav">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); changeTab('explore') }}>
          <span className="brand-mark"><GraduationCap size={23} /></span>
          <span className="brand-name">Erasmus<span>Match</span><small>AUEB</small></span>
        </a>
        <p className="nav-caption">{t('YOUR JOURNEY')}</p>
        <nav className="desktop-nav" aria-label={t('Main navigation')}>
          {tabs.map(({ id, label, Icon }) => (
            <button
              className={`nav-item${activeTab === id ? ' active' : ''}`}
              key={id}
              type="button"
              onClick={() => changeTab(id)}
            >
              <Icon size={19} strokeWidth={1.8} />
              {t(label)}
              {id === 'saved' && savedIds.length > 0 && <span className="nav-count">{savedIds.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="note-icon"><Sparkles size={17} /></span>
          <strong>{t('Your next chapter')}</strong>
          <p>{t('Big plans start with a little curiosity.')}</p>
          <button type="button" onClick={() => changeTab('explore')}>{t('Find your place')} <ArrowRight size={14} /></button>
        </div>
        <div className="sidebar-footer">{t('Made for AUEB students')} <span>✦</span></div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark"><GraduationCap size={21} /></span>
            <span className="brand-name">Erasmus<span>Match</span><small>AUEB</small></span>
          </div>
          <div className="topbar-note"><span className="status-dot" /> {t('Your next adventure starts here')}</div>
          <div className="language-switch" role="group" aria-label={t('Language')}>
            {[['el', 'ΕΛ'], ['en', 'EN']].map(([code, label]) => (
              <button
                key={code}
                type="button"
                className={language === code ? 'active' : ''}
                aria-pressed={language === code}
                lang={code}
                onClick={() => setLanguage(code)}
              >
                {label}
              </button>
            ))}
          </div>
          <button className="avatar-button" type="button" onClick={() => changeTab('profile')} aria-label={t('Open profile')}>A</button>
        </header>

        {selectedPartner ? (
          <PartnerDetail
            partner={selectedPartner}
            city={getPartnerDisplayCity(selectedPartner.erasmusCode) ?? 'Location not listed'}
            isSaved={savedIds.includes(`partner:${selectedPartner.id}`)}
            onToggleSave={toggleSaved}
            onBack={() => setSelectedPartner(null)}
            onEditProfile={() => {
              setSelectedPartner(null)
              setActiveTab('profile')
            }}
            courseRecommendations={detailCourseRecommendations}
          />
        ) : activeTab === 'matches' ? (
          <MatchesScreen
            partners={featuredPartners}
            allPartners={erasmusPartners}
            profile={profile}
            onEditProfile={() => changeTab('profile')}
            onOpenPartner={setSelectedPartner}
            courseRecords={courseRecords}
            onImportCourses={importCourseRecords}
            approvalRequests={approvalRequests}
            setApprovalRequests={saveApprovalRequests}
            persistenceError={storageError}
            academicInterestRatings={academicInterestRatings}
            setAcademicInterestRatings={setAcademicInterestRatings}
            savedIds={savedIds}
            onToggleSave={toggleSaved}
          />
        ) : activeTab === 'profile' ? (
          <ProfileScreen
            profile={profile}
            setProfile={setProfile}
            onSaveProfile={saveCurrentProfile}
            persistenceError={storedProfile.error || storedAuebSelection.error || auebSelectionPersistenceError}
          />
        ) : (
          <section className="explore-page">
            <div className="welcome-block">
              <div className="welcome-copy">
                <span className="eyebrow"><span className="eyebrow-line" /> {t('A WORLD OF POSSIBILITIES')}</span>
                <h1>{t('Where will Erasmus')}<br className="desktop-break" /> {t('take you')}<span className="title-period">?</span></h1>
                <p>{t('Find a place to learn, grow and make stories of your own.')}</p>
              </div>
              <div className="welcome-stamp"><GlobeMark /><span>{t('YOUR')}<br />{t('WORLD')}<br /><strong>{t('AWAITS')}</strong></span></div>
            </div>

            <ol className="journey-steps" aria-label={t('How ErasmusMatch works')}>
              <li>
                <span className="journey-step-number">1</span>
                <div><strong>{t('Choose your courses')}</strong><p>{t('Pick the AUEB courses you want to take abroad.')}</p></div>
                <button type="button" className="text-button" onClick={() => changeTab('profile')}>{t('Go to Profile')} <ArrowRight size={14} /></button>
              </li>
              <li>
                <span className="journey-step-number">2</span>
                <div><strong>{t('See your matches')}</strong><p>{t('Find which partner universities offer similar courses.')}</p></div>
                <button type="button" className="text-button" onClick={() => changeTab('matches')}>{t('Go to Matches')} <ArrowRight size={14} /></button>
              </li>
              <li>
                <span className="journey-step-number">3</span>
                <div><strong>{t('Prepare your Learning Agreement')}</strong><p>{t('Draft an email to your Erasmus coordinator from Matches.')}</p></div>
              </li>
            </ol>
            <p className="department-scope-note explore-scope-note">
              <GraduationCap size={16} />
              <span>{t('Made for AUEB Marketing & Communication students. Erasmus applications usually open after 20 February and run until early March.')}</span>
            </p>

            <div className="search-wrap">
              <Search size={20} />
              <input
                type="search"
                placeholder={t('Search countries, cities or universities')}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label={t('Search destinations')}
              />
              {search && <button type="button" onClick={() => setSearch('')} aria-label={t('Clear search')}>×</button>}
              <span className="search-shortcut">⌕</span>
            </div>

            <div className="section-heading">
              <div><span className="eyebrow">{t('YOUR NEXT STOP')}</span><h2>{activeTab === 'saved' ? t('Your saved places') : t('Explore destinations')}</h2></div>
              <span className="results-count">{t('{count} featured partnerships', { count: visiblePartners.length })}</span>
            </div>
            <div className="country-filters" aria-label={t('Filter by country')}>
              {['All places', ...partnerCountries].map((country) => (
                <button
                  className={`filter-chip${selectedCountry === country ? ' selected' : ''}`}
                  type="button"
                  key={country}
                  onClick={() => setSelectedCountry(country)}
                  aria-pressed={selectedCountry === country}
                >
                  {country === 'All places' && <Compass size={14} />}{t(country)}
                </button>
              ))}
            </div>
            <label className="partner-semester-filter">
              <span>{t('Partner catalog semester')}</span>
              <select
                value={selectedPartnerSemester}
                onChange={(event) => setSelectedPartnerSemester(event.target.value)}
                aria-label={t('Filter partner universities by verified semester catalog')}
              >
                <option value="all">{t('All semester statuses')}</option>
                <option value="winter">{t('Winter catalog verified')}</option>
                <option value="spring">{t('Spring catalog verified')}</option>
              </select>
            </label>
            {visiblePartners.length === 0 && selectedPartnerSemester !== 'all' && (
              <div className="sample-banner partner-empty-filter">
                <span className="sample-banner-icon"><CircleHelp size={14} /></span>
                <span>{t('No partner catalog is verified for this semester in the current data. Unverified availability is not treated as confirmed.')}</span>
              </div>
            )}
            {visiblePartners.length > 0 && (
              <>
                <div className="section-heading partner-section-heading">
                  <div><span className="eyebrow">{t('2026–2027 PARTNERSHIPS')}</span><h2>{t('AUEB Erasmus partners')}</h2></div>
                  <span className="results-count">{t('{count} featured partnerships', { count: visiblePartners.length })}</span>
                </div>
                <div className="sample-banner partner-source-banner">
                  <span className="sample-banner-icon"><Check size={14} /></span>
                  <span>
                    <strong>{t('Six featured partnerships are shown here; course verification is separate.')}</strong>
                    {' '}{t('All 46 official partnership records are retained in the underlying dataset.')}
                    {' '}<a href={partnershipSourceUrl} target="_blank" rel="noreferrer">{t('AUEB official partnership list')}</a>.
                  </span>
                </div>
                <div className="partner-grid">
                  {visiblePartners.map((partner) => (
                    <PartnerCard
                      key={partner.id}
                      partner={partner}
                      city={getPartnerDisplayCity(partner.erasmusCode) ?? 'Location not listed'}
                      isSaved={savedIds.includes(`partner:${partner.id}`)}
                      onToggleSave={toggleSaved}
                      onOpen={setSelectedPartner}
                      courseRecords={courseRecords}
                    />
                  ))}
                </div>
              </>
            )}
            {visiblePartners.length === 0 && (
              <div className="empty-state">
                <span className="empty-icon"><Search size={22} /></span>
                <h3>{activeTab === 'saved' ? t('Your shortlist is waiting.') : t('No partner destinations found.')}</h3>
                <p>{activeTab === 'saved' ? t('Save a featured AUEB Erasmus partner to keep it close.') : t('Try a different city, country, Erasmus code or university name.')}</p>
                {activeTab === 'saved' && <button type="button" className="text-button" onClick={() => changeTab('explore')}>{t('Explore destinations')} <ArrowRight size={15} /></button>}
              </div>
            )}
            <footer className="page-footer">ErasmusMatch AUEB <span>·</span> {t('Dream big, learn everywhere.')}</footer>
          </section>
        )}
      </main>

      <nav className="mobile-nav" aria-label={t('Main navigation')}>
        {tabs.map(({ id, label, Icon }) => (
          <button className={`mobile-nav-item${activeTab === id ? ' active' : ''}`} key={id} type="button" onClick={() => changeTab(id)}>
            <span className="mobile-icon-wrap"><Icon size={20} strokeWidth={1.9} />{id === 'saved' && savedIds.length > 0 && <i />}</span>
            <span>{t(label)}</span>
          </button>
        ))}
      </nav>
    </div>
    </LanguageContext.Provider>
  )
}

function GlobeMark() {
  return <span className="globe-mark"><Compass size={34} strokeWidth={1.35} /></span>
}

function ProfileScreen({ profile, setProfile, onSaveProfile, persistenceError }) {
  const t = useT()
  const language = useLanguage()
  const [selectedCourseSemester, setSelectedCourseSemester] = useState(1)
  const [courseSearch, setCourseSearch] = useState('')
  const [studyLanguage, setStudyLanguage] = useState(languageOptions[0])
  const [languageLevel, setLanguageLevel] = useState('B2')
  const [saveNotice, setSaveNotice] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const selectedAuebCourses = profile.courses.filter((course) => course.selected)
  const visibleAuebCourses = getAuebCoursesForSemester(
    profile.courses,
    selectedCourseSemester,
    courseSearch,
  )
  const auebCourseGroups = groupAuebCoursesByCategory(visibleAuebCourses, selectedCourseSemester)

  function addLanguage() {
    if (profile.languages.some((item) => item.language === studyLanguage)) return
    setProfile((current) => ({
      ...current,
      languages: [...current.languages, { language: studyLanguage, level: languageLevel }],
    }))
  }

  function updateField(field, value) {
    setProfile((current) => ({ ...current, [field]: value }))
    if (fieldErrors[field]) setFieldErrors((current) => ({ ...current, [field]: undefined }))
  }

  function handleSaveProfile() {
    setSaveNotice(null)
    // The language shown in the picker counts even if "Add language" was not pressed.
    const profileToSave = profile.languages.length === 0
      ? { ...profile, languages: [{ language: studyLanguage, level: languageLevel }] }
      : profile
    const errors = getProfileFieldErrors(profileToSave)
    setFieldErrors(errors)
    const firstInvalidField = Object.keys(errors)[0]
    if (firstInvalidField) {
      setSaveNotice({ ok: false, text: t('Please fix the highlighted fields above.') })
      document.getElementById(`profile-${firstInvalidField}`)?.focus()
      return
    }
    if (profileToSave !== profile) setProfile(profileToSave)
    const result = onSaveProfile(profileToSave)
    if (result.success) setSaveNotice({ ok: true, text: t('Profile saved successfully!') })
    else setSaveNotice({ ok: false, text: t(result.error) })
  }

  return (
    <section className="profile-page profile-editor">
      <span className="eyebrow">{t('YOUR ERASMUS JOURNEY')}</span>
      <h1>{t('Set up your study profile.')}</h1>
      <p className="profile-intro">{t('A few details help rank confirmed AUEB partner options. Choose courses from the official Marketing & Communication catalog below; selection is saved in this browser.')}</p>
      <p className="department-scope-note"><GraduationCap size={16} /> <span>{t('ErasmusMatch currently covers the AUEB Department of Marketing & Communication only.')}</span></p>

      <div className="profile-editor-card">
        <div className="profile-section-heading">
          <span className="planner-step">00</span>
          <div><h2>{t('Student and coordinator details')}</h2><p>{t('The coordinator address must be provided by you or your department. The app does not guess an official recipient.')}</p></div>
        </div>
        <div className="student-details-grid">
          <label className={`profile-select-field${fieldErrors.name ? ' has-error' : ''}`}>
            <span>{t('Full name')}</span>
            <input id="profile-name" value={profile.name} onChange={(event) => updateField('name', event.target.value)} autoComplete="name" aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'profile-name-error' : undefined} />
            {fieldErrors.name && <small className="field-error" id="profile-name-error">{t(fieldErrors.name)}</small>}
          </label>
          <label className={`profile-select-field${fieldErrors.email ? ' has-error' : ''}`}>
            <span>{t('Student email')}</span>
            <input id="profile-email" type="email" value={profile.email} onChange={(event) => updateField('email', event.target.value)} autoComplete="email" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'profile-email-error' : undefined} />
            {fieldErrors.email && <small className="field-error" id="profile-email-error">{t(fieldErrors.email)}</small>}
          </label>
          <label className="profile-select-field">
            <span>{t('Student number (optional)')}</span>
            <input value={profile.studentNumber} onChange={(event) => setProfile((current) => ({ ...current, studentNumber: event.target.value }))} />
          </label>
          <label className={`profile-select-field${fieldErrors.department ? ' has-error' : ''}`}>
            <span>{t('Department')}</span>
            <input id="profile-department" value={profile.department} onChange={(event) => updateField('department', event.target.value)} aria-invalid={Boolean(fieldErrors.department)} aria-describedby={fieldErrors.department ? 'profile-department-error' : undefined} />
            {fieldErrors.department && <small className="field-error" id="profile-department-error">{t(fieldErrors.department)}</small>}
          </label>
          <label className="profile-select-field coordinator-email-field">
            <span>{t('Coordinator email · required for request')}</span>
            <input type="email" value={profile.coordinatorEmail} onChange={(event) => setProfile((current) => ({ ...current, coordinatorEmail: event.target.value }))} placeholder={t('Enter the address supplied by AUEB')} />
          </label>
        </div>
      </div>

      <div className="profile-editor-card">
        <div className="profile-section-heading">
          <span className="planner-step">01</span>
          <div><h2>{t('Which AUEB courses would you like to take during Erasmus?')}</h2><p>{t('Select previously unpassed courses, courses from your planned Erasmus semester, or later-semester courses you wish to propose for recognition. Selection does not imply eligibility or approval.')}</p></div>
        </div>
        <div className="aueb-catalog-source">
          <p>{t('Course titles, categories and available descriptions or learning outcomes come from official AUEB course pages. Each course is 5 ECTS. Missing course codes, descriptions, outcomes and syllabi are left unfilled.')}</p>
          <a href={auebCourseCatalogUrl} target="_blank" rel="noreferrer">{t('View official AUEB catalog')}</a>
        </div>
        <div className="aueb-course-summary" aria-live="polite">
          <div>
            <strong>{t('{count} selected', { count: selectedAuebCourses.length })}</strong>
            <span>{t('These courses feed into Academic Match, equivalency proposals and your coordinator email.')}</span>
          </div>
          {selectedAuebCourses.length > 0 && (
            <ul className="aueb-selected-course-list">
              {selectedAuebCourses.map((course) => (
                <li key={course.id}>
                  <span>{courseTitle(course, language)}</span>
                  <button
                    type="button"
                    onClick={() => setProfile((current) => ({
                      ...current,
                      courses: toggleAuebCourseSelection(current.courses, course.id),
                    }))}
                    aria-label={t('Remove {course} from selected courses', { course: courseTitle(course, language) })}
                  >{t('Remove')}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {persistenceError && <p className="form-error" role="alert">{persistenceError}</p>}
        <div className="aueb-course-controls">
          <div className="aueb-semester-tabs" role="tablist" aria-label={t('Filter AUEB courses by semester')}>
            {Array.from({ length: 8 }, (_, index) => index + 1).map((semester) => (
              <button
                type="button"
                role="tab"
                id={`aueb-semester-tab-${semester}`}
                aria-selected={selectedCourseSemester === semester}
                aria-controls="aueb-semester-courses"
                className={selectedCourseSemester === semester ? 'active' : ''}
                key={semester}
                onClick={() => setSelectedCourseSemester(semester)}
              >{t('Semester {number}', { number: semester })}</button>
            ))}
          </div>
          <label className="aueb-course-search">
            <Search size={16} aria-hidden="true" />
            <span className="visually-hidden">{t('Search AUEB course titles')}</span>
            <input
              type="search"
              value={courseSearch}
              onChange={(event) => setCourseSearch(event.target.value)}
              placeholder={t('Search course titles')}
            />
          </label>
        </div>
        <div id="aueb-semester-courses" role="tabpanel" aria-labelledby={`aueb-semester-tab-${selectedCourseSemester}`}>
          {auebCourseGroups.length ? auebCourseGroups.map((group) => (
            <section className="aueb-course-group" key={group.id}>
              <h3>{group.id === 'required' ? t('Required courses') : group.id === 'electives' ? t('Electives') : t('Specialization · {name}', { name: dataLabel(group.label.replace(/^Specialization · /, ''), language) })}</h3>
              <div className="aueb-course-grid">
                {group.courses.map((course) => (
                  <div className="aueb-course-option" key={course.id}>
                    <label className="aueb-course-option-label">
                      <input
                        type="checkbox"
                        checked={course.selected}
                        onChange={() => setProfile((current) => ({
                          ...current,
                          courses: toggleAuebCourseSelection(current.courses, course.id),
                        }))}
                      />
                      <span className="aueb-course-option-content">
                        <strong>{courseTitle(course, language)}</strong>
                        {language === 'en' && course.titleEn && <small className="course-alt-title" lang="el">{course.title}</small>}
                        <small>{t('Semester {number} · {ects} ECTS · {code}', {
                          number: course.semester,
                          ects: course.ects,
                          code: course.courseCode ? t('Course code {code}', { code: course.courseCode }) : t('Course code not yet listed'),
                        })}</small>
                        {course.categories.length > 0 && (
                          <span className="aueb-course-category-list">
                            {course.categories.map((category) => (
                              <span key={`${course.id}:${category.type}:${category.label}`}>
                                {category.type === 'specialization'
                                  ? dataLabel(category.label, language)
                                  : category.type === 'elective'
                                    ? t('Elective')
                                    : category.type === 'required'
                                      ? t('Required')
                                      : dataLabel(category.label, language)}
                              </span>
                            ))}
                          </span>
                        )}
                        {!course.available2026_2027 && (
                          <span className="aueb-course-unavailable">{t('Not offered in 2026–2027')}</span>
                        )}
                      </span>
                    </label>
                    {(course.description || course.learningOutcomes) && (
                      <details className="aueb-course-details">
                        <summary>{t('Official course content and learning outcomes')}</summary>
                        {language === 'en' && <p className="cost-note">{t('Course descriptions are published by AUEB in Greek.')}</p>}
                        {course.description && <p lang="el"><strong>{t('Course content:')}</strong> {course.description}</p>}
                        {course.learningOutcomes && <p lang="el"><strong>{t('Learning outcomes:')}</strong> {course.learningOutcomes}</p>}
                      </details>
                    )}
                    <a href={course.officialUrl} target="_blank" rel="noreferrer">{t('Official course page')}</a>
                  </div>
                ))}
              </div>
            </section>
          )) : (
            <p className="profile-empty-hint">{t('No courses match this semester and search.')}</p>
          )}
        </div>
      </div>

      <div className="profile-editor-card">
        <div className="profile-section-heading">
          <span className="planner-step">02</span>
          <div><h2>{t('Erasmus semester')}</h2><p>{t('The semester is used to check term-specific catalog status, not to assume course availability.')}</p></div>
        </div>
        <label className="profile-select-field">
          <span>{t('Planned semester · academic year 2026–2027')}</span>
          <select
            value={profile.semester}
            onChange={(event) => setProfile((current) => ({ ...current, semester: event.target.value }))}
          >
            <option value="winter">{t('Winter semester')}</option>
            <option value="spring">{t('Spring semester')}</option>
          </select>
        </label>
      </div>

      <div className="profile-editor-card">
        <div className="profile-section-heading">
          <span className="planner-step">03</span>
          <div><h2>{t('Your language abilities')}</h2><p>{t('Self-reported levels only; they are not treated as certificates or host-course requirements.')}</p></div>
        </div>
        <div className="profile-inline-form">
          <label className="profile-select-field">
            <span>{t('Language')}</span>
            <select value={studyLanguage} onChange={(event) => setStudyLanguage(event.target.value)}>
              {languageOptions.map((option) => <option key={option} value={option}>{t(option)}</option>)}
            </select>
          </label>
          <label className="profile-select-field">
            <span>{t('Self-reported level')}</span>
            <select value={languageLevel} onChange={(event) => setLanguageLevel(event.target.value)}>
              {languageLevels.map((level) => <option key={level} value={level}>{t(level)}</option>)}
            </select>
          </label>
          <button type="button" className="secondary-button" onClick={addLanguage}>{t('Add language')}</button>
        </div>
        {profile.languages.length > 0 ? (
          <ul className="profile-language-list">
            {profile.languages.map((item) => (
              <li key={item.language}>
                <span><strong>{t(item.language)}</strong><small>{t('{level} · self-reported', { level: t(item.level) })}</small></span>
                <button
                  type="button"
                  onClick={() => setProfile((current) => ({
                    ...current,
                    languages: current.languages.filter((entry) => entry.language !== item.language),
                  }))}
                  aria-label={t('Remove {language}', { language: t(item.language) })}
                >{t('Remove')}</button>
              </li>
            ))}
          </ul>
        ) : <p className="profile-empty-hint">{t('Pick a language and press Add language. If you save without adding one, the language shown above is saved.')}</p>}
      </div>

      {saveNotice && (
        <p className={saveNotice.ok ? 'profile-save-success' : 'form-error'} role={saveNotice.ok ? 'status' : 'alert'}>
          {saveNotice.text}
        </p>
      )}
      <button className="primary-button profile-save-button" type="button" onClick={handleSaveProfile}>{t('Save Profile')}</button>
    </section>
  )
}

function CourseDataManager({ partners, courses, onImport }) {
  const t = useT()
  const apiUrl = import.meta.env.VITE_COURSE_DATA_API_URL ?? ''
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const counts = {
    current: courses.filter((course) => course.verificationStatus === 'current_verified').length,
    historical: courses.filter((course) => course.verificationStatus === 'historical').length,
    candidates: courses.filter((course) => course.verificationStatus === 'unverified_candidate').length,
  }

  function acceptImportedCourses(importedCourses, source) {
    onImport(importedCourses)
    setError('')
    setNotice(t('{count} course record(s) validated from {source}. Current listings require official evidence fields.', { count: importedCourses.length, source }))
  }

  async function importFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setIsLoading(true)
    setError('')
    setNotice('')
    try {
      acceptImportedCourses(parseCourseData(await file.text(), file.name), file.name)
    } catch (importError) {
      setError(importError.message)
    } finally {
      setIsLoading(false)
      event.target.value = ''
    }
  }

  async function importApi() {
    if (!apiUrl.trim()) {
      setError(t('Enter your backend/API URL. The app does not discover or scrape university websites.'))
      return
    }
    let url
    try {
      url = new URL(apiUrl)
    } catch {
      setError(t('Enter a valid backend/API URL.'))
      return
    }
    if (!['https:', 'http:'].includes(url.protocol)) {
      setError(t('The backend/API URL must use HTTP or HTTPS.'))
      return
    }

    setIsLoading(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Backend returned HTTP ${response.status}.`)
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('Configured backend must return application/json; direct university-page imports are not supported.')
      }
      const payload = await response.json()
      const rows = Array.isArray(payload) ? payload : payload?.courses
      acceptImportedCourses(validateCourseRecords(rows), url.href)
    } catch (importError) {
      setError(t('Could not import course data: {message}', { message: importError.message }))
    } finally {
      setIsLoading(false)
    }
  }

  const statusLabel = {
    current_verified: 'Current verified',
    historical: 'Historical',
    unverified_candidate: 'Unverified candidate',
  }

  return (
    <details className="course-data-manager">
      <summary><Upload size={16} /> {t('Official course data updates')} <span>{t('{count} listing(s)', { count: courses.length })}</span></summary>
      <div className="course-data-content">
        <p>{t('Import validated course records from a trusted backend/API or JSON/CSV. This app never scrapes university websites. Confirm the official source and verification status before importing.')}</p>
        <div className="course-data-counts">
          <span><strong>{counts.current}</strong> {t('current verified')}</span>
          <span><strong>{counts.historical}</strong> {t('historical')}</span>
          <span><strong>{counts.candidates}</strong> {t('unverified candidates')}</span>
        </div>
        <div className="course-data-import-row">
          <label className="course-file-button">
            <Upload size={15} /> {t('Choose JSON/CSV')}
            <input type="file" accept=".json,.csv,application/json,text/csv" onChange={importFile} disabled={isLoading} />
          </label>
          <label className="course-api-field">
            <span>{t('Configured backend/API endpoint')}</span>
            <input readOnly value={apiUrl || t('Not configured · set VITE_COURSE_DATA_API_URL')} />
          </label>
          <button type="button" className="secondary-button" onClick={importApi} disabled={isLoading}>
            {isLoading ? t('Importing…') : t('Import from API')}
          </button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="import-success" role="status">{notice}</p>}
        <p className="course-data-schema">{t('Required fields: partner_id or erasmus_code, academic_year, term, course_code, course_title and verification_status. Current verified records also require positive ECTS, language, explicit Bachelor and exchange eligibility, HTTPS catalog and syllabus links, and a valid last-checked timestamp. Optional description, syllabus_text and learning_outcomes fields provide course-content evidence; they do not replace verification.')}</p>
        {courses.length > 0 && (
          <div className="imported-course-list">
            {courses.slice(0, 12).map((course) => {
              const partner = partners.find((item) => courseMatchesPartner(course, item, partners))
              return (
                <article key={course.id} className={`imported-course-row ${course.verificationStatus}`}>
                  <div>
                    <strong>{course.title}</strong>
                    <span>{course.courseCode} · {partner?.university ?? course.erasmusCode ?? t('Partner {id}', { id: course.partnerId })} · {course.academicYear} · {t(course.semester)} · {t('checked {date}', { date: course.lastCheckedAt?.slice(0, 10) ?? t('date unknown') })}</span>
                  </div>
                  <div className="imported-course-meta">
                    <span>{t(statusLabel[course.verificationStatus])}</span>
                    <small>{t('{ects} ECTS · {language} · Bachelor {bachelor} · Exchange {exchange}', {
                      ects: course.ects ?? t('Unknown'),
                      language: course.language ? t(course.language) : t('Language unknown'),
                      bachelor: eligibilityLabel(course.bachelorEligible, t),
                      exchange: eligibilityLabel(course.exchangeEligible, t),
                    })}</small>
                    {course.catalogUrl && <a href={course.catalogUrl} target="_blank" rel="noreferrer">{t('Official catalog source')}</a>}
                    {course.syllabusUrl && <a href={course.syllabusUrl} target="_blank" rel="noreferrer">{t('Course syllabus')}</a>}
                  </div>
                </article>
              )
            })}
            {courses.length > 12 && <p className="profile-empty-hint">{t('Showing 12 of {count} imported records.', { count: courses.length })}</p>}
          </div>
        )}
      </div>
    </details>
  )
}

function ApprovalPanel({
  partners,
  profile,
  courses,
  requests,
  setRequests,
  onEditProfile,
}) {
  const t = useT()
  const language = useLanguage()
  const firstCoursePartner = partners.find((partner) => courses.some((course) =>
    course.verificationStatus === 'current_verified' &&
    courseMatchesPartner(course, partner, partners),
  ))
  const [selectedPartnerId, setSelectedPartnerId] = useState(String(firstCoursePartner?.id ?? partners[0]?.id ?? ''))
  const [selectedCourseIds, setSelectedCourseIds] = useState([])
  const [coursePairings, setCoursePairings] = useState([])
  const [auebEctsByCourse, setAuebEctsByCourse] = useState({})
  const [activeDraft, setActiveDraft] = useState(null)
  const [draftBody, setDraftBody] = useState('')
  const [error, setError] = useState('')
  const [copyNotice, setCopyNotice] = useState('')
  const partner = partners.find((item) => String(item.id) === selectedPartnerId)
  const hostListings = courses.filter((course) =>
    partner &&
    courseMatchesPartner(course, partner, partners) &&
    course.academicYear === partner.academicYear,
  )
  const selectableListings = hostListings.filter(isSelectableHostCourse)
  const selectedHostCourses = selectableListings.filter((course) => selectedCourseIds.includes(course.id))
  const profileAuebCourses = profile.courses.filter((course) => course.selected)
  const validCoursePairings = normalizeCoursePairings(
    coursePairings,
    selectedHostCourses,
    profileAuebCourses,
  )
  const pairingTotals = calculatePairingEcts({
    hostCourses: selectedHostCourses,
    auebCourses: profileAuebCourses,
    pairings: validCoursePairings,
    auebEctsByCourse,
  })
  const selectedAuebCourses = pairingTotals.mappedAuebCourses.map((course) => ({
    ...course,
    verified: false,
  }))
  const readiness = getApprovalDraftReadiness({
    hostCourses: selectedHostCourses,
    auebCourses: selectedAuebCourses,
    semester: profile.semester,
  })

  function updateStatus(requestId, status) {
    setRequests((current) => current.map((request) =>
      request.id === requestId ? { ...request, status } : request,
    ))
    if (activeDraft?.id === requestId) setActiveDraft((current) => ({ ...current, status }))
  }

  function createRequest() {
    setError('')
    if (!readiness.draftReady) {
      setError(t('Select at least one current or unverified host-course candidate to create a provisional draft.'))
      return
    }
    try {
      const email = buildApprovalEmail({
        student: profile,
        coordinatorEmail: profile.coordinatorEmail,
        partner,
        semester: profile.semester,
        hostCourses: selectedHostCourses,
        auebCourses: selectedAuebCourses,
        pairings: validCoursePairings,
      })
      const request = {
        id: `approval-${requests.length + 1}`,
        status: 'Draft',
        partnerName: partner?.university ?? 'Host university',
        subject: email.subject,
        to: email.to,
        body: email.body,
        mailto: email.mailto,
      }
      setRequests((current) => [request, ...current])
      setActiveDraft(request)
      setDraftBody(request.body)
      setCopyNotice('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function updateDraftBody(value) {
    setDraftBody(value)
    if (!activeDraft) return
    const updated = { ...activeDraft, body: value }
    setActiveDraft(updated)
    setRequests((current) => current.map((request) => request.id === updated.id ? updated : request))
  }

  function openMailDraft() {
    if (!activeDraft) return
    if (!activeDraft.to) {
      setCopyNotice(t('No coordinator email is set in Profile. Copy this draft and address it using the official contact.'))
      return
    }
    const mailto = createMailtoLink(activeDraft.to, activeDraft.subject, draftBody)
    if (mailto.requiresCopyFallback) {
      setCopyNotice(t('The draft is too long to open in your email app. Use Copy and paste it into a new email.'))
      return
    }
    window.location.href = mailto.href
    setCopyNotice(t('Your email app was opened. The status stays Draft until you update it.'))
  }

  async function copyDraft() {
    try {
      const recipientLine = activeDraft.to ? `To: ${activeDraft.to}\n` : ''
      await navigator.clipboard.writeText(`${recipientLine}Subject: ${activeDraft.subject}\n\n${draftBody}`)
      setCopyNotice(activeDraft.to
        ? 'Text copied. Paste it into a new email to your coordinator.'
        : 'Text copied. Add the coordinator address from an official AUEB source.')
    } catch (copyError) {
      setCopyNotice(t('Could not copy the text: {message}', { message: copyError.message }))
    }
  }

  return (
    <section className="approval-panel">
      <div className="profile-section-heading">
        <span className="planner-step">03</span>
        <div><h2>{t('Prepare a provisional Learning Agreement')}</h2><p>{t('Select verified or unverified course candidates and propose AUEB equivalencies. This creates a reviewable email draft only; it does not submit or approve a Learning Agreement.')}</p></div>
      </div>
      <div className="approval-fields">
        <label className="profile-select-field">
          <span>{t('Confirmed host partner')}</span>
          <select
            value={selectedPartnerId}
            onChange={(event) => { setSelectedPartnerId(event.target.value); setSelectedCourseIds([]); setCoursePairings([]) }}
          >
            {partners.map((item) => <option key={item.id} value={item.id}>{item.university} · {item.erasmusCode}</option>)}
          </select>
        </label>
        <label className="profile-select-field">
          <span>{t('Semester · from Profile')}</span>
          <input readOnly value={`${t(profile.semester)} · ${partner?.academicYear ?? t('Academic year unavailable')}`} />
        </label>
      </div>

      <h3 className="approval-subheading">{t('Host courses')}</h3>
      {hostListings.length === 0 ? (
        <p className="approval-empty">{t('No course listings are imported for this partner and academic year. Import course records above to start a provisional plan.')}</p>
      ) : (
        <div className="approval-course-list">
          {hostListings.map((course) => {
            const selectable = isSelectableHostCourse(course)
            const selected = selectedCourseIds.includes(course.id)
            const warnings = getCourseReviewWarnings(course, profile.semester)
            return (
              <div className={`approval-course-row${selectable ? '' : ' unavailable'}${selected ? ' selected' : ''}`} key={course.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={selected}
                    disabled={!selectable}
                    onChange={() => {
                      setSelectedCourseIds((current) => toggleSelectedHostCourse(current, course))
                      if (selected) {
                        setCoursePairings((current) =>
                          current.filter((pairing) => pairing.hostCourseId !== course.id),
                        )
                      }
                    }}
                  />
                  <span><strong>{course.title}</strong><small>{t('{code} · {ects} ECTS · {language} · {semester}', {
                    code: course.courseCode,
                    ects: course.ects ?? t('Unknown'),
                    language: course.language ? t(course.language) : t('Language unknown'),
                    semester: course.semester ? t(course.semester) : t('Unknown semester'),
                  })}</small></span>
                </label>
                <div className="course-status-details">
                  <span className="course-status-label">{course.verificationStatus === 'historical' ? t('Historical · not selectable') : course.verificationStatus === 'unverified_candidate' ? t('Unverified candidate · provisional selection only') : t('Current verified · not academically approved')}</span>
                  {selected && warnings.length > 0 && (
                    <small className="course-review-warning">{warnings.map((warning) => t(warning)).join(' · ')}</small>
                  )}
                  {selected && warnings.length === 0 && <small className="course-review-warning">{t('Academic approval is still pending.')}</small>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <section className="proposed-equivalencies">
        <h3 className="approval-subheading">{t('Proposed Course Equivalencies')}</h3>
        <p className="approval-empty">{t('Create one-to-one or many-to-many course pairings manually. Every mapping is Pending Academic Approval; ECTS values are shown separately and do not need to match.')}</p>
        {profileAuebCourses.length === 0 ? (
          <div className="aueb-catalog-empty">
            <p>{t('No AUEB courses are selected yet. Choose courses you would like to take during Erasmus in Profile.')}</p>
            <button type="button" className="secondary-button" onClick={onEditProfile}>{t('Choose AUEB courses in Profile')}</button>
          </div>
        ) : (
          <>
            <div className="aueb-proposal-course-list">
              {profileAuebCourses.map((course) => (
                <article className="aueb-proposal-course" key={course.id}>
                  <div>
                    <strong>{course.courseCode ? `${course.courseCode} · ` : ''}{courseTitle(course, language)}</strong>
                    <small>
                      {course.catalogStatus === 'official_listing_unverified'
                        ? t('Official AUEB listing · {ects} ECTS · course-page details shown when available', { ects: course.ects })
                        : course.catalogStatus === 'imported_unverified'
                          ? t('Imported catalog · source not verified')
                          : t('Student-proposed course · not verified')}
                    </small>
                    {course.description && <small lang="el">{course.description}</small>}
                    {course.learningOutcomes && <small lang="el">{t('Learning outcomes:')} {course.learningOutcomes}</small>}
                    {course.syllabusUrl && <a href={course.syllabusUrl} target="_blank" rel="noreferrer">{t('AUEB syllabus')}</a>}
                    {course.officialUrl && <a href={course.officialUrl} target="_blank" rel="noreferrer">{t('Official AUEB course page')}</a>}
                  </div>
                  <label className="profile-select-field proposed-ects-field">
                    <span>{t('Proposed AUEB ECTS · default 5')}</span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={auebEctsByCourse[course.id] ?? course.ects ?? ''}
                      onChange={(event) => setAuebEctsByCourse((current) => ({
                        ...current,
                        [course.id]: event.target.value,
                      }))}
                      placeholder={t('Enter proposal if unknown')}
                    />
                  </label>
                </article>
              ))}
            </div>
            {selectedHostCourses.length === 0 ? (
              <p className="approval-empty">{t('Select one or more host courses above to start pairing.')}</p>
            ) : (
              <div className="course-pairing-builder">
                {selectedHostCourses.map((hostCourse) => (
                  <fieldset className="course-pairing-host" key={hostCourse.id}>
                    <legend>{t('{code} · {title} · {ects} host ECTS', { code: hostCourse.courseCode, title: hostCourse.title, ects: hostCourse.ects ?? t('Unknown') })}</legend>
                    <span>{t('Pair with selected AUEB courses:')}</span>
                    <div className="course-pairing-options">
                      {profileAuebCourses.map((auebCourse) => {
                        const checked = validCoursePairings.some((pairing) =>
                          pairing.hostCourseId === hostCourse.id && pairing.auebCourseId === auebCourse.id,
                        )
                        return (
                          <label key={auebCourse.id}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => setCoursePairings((current) =>
                                toggleCoursePairing(current, hostCourse.id, auebCourse.id),
                              )}
                            />
                            <span>{auebCourse.courseCode ? `${auebCourse.courseCode} · ` : ''}{courseTitle(auebCourse, language)}</span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}
            {validCoursePairings.length > 0 ? (
              <>
                <div className="equivalency-ects-summary">
                  <div><span>{t('Unique paired host-course ECTS')}</span><strong>{pairingTotals.hostEcts}</strong></div>
                  <div><span>{t('Unique paired AUEB-course ECTS')}</span><strong>{pairingTotals.auebEcts}</strong></div>
                </div>
                <p className="approval-empty">{t('Pairing totals count each course once, even when it appears in multiple mappings. Unknown ECTS are excluded. The two totals are not required to match.')}</p>
                <div className="course-pairing-table-wrap">
                  <table className="course-pairing-table">
                    <thead>
                      <tr><th>{t('Host course')}</th><th>{t('AUEB course')}</th><th>{t('Host ECTS')}</th><th>{t('AUEB ECTS')}</th><th>{t('Syllabi and status')}</th></tr>
                    </thead>
                    <tbody>
                      {validCoursePairings.map((pairing) => {
                        const hostCourse = selectedHostCourses.find((course) => course.id === pairing.hostCourseId)
                        const auebCourse = selectedAuebCourses.find((course) => course.id === pairing.auebCourseId)
                        return (
                          <tr key={`${pairing.hostCourseId}-${pairing.auebCourseId}`}>
                            <td>{hostCourse.courseCode} · {hostCourse.title}</td>
                            <td>{auebCourse.courseCode ? `${auebCourse.courseCode} · ` : ''}{courseTitle(auebCourse, language)}</td>
                            <td>{hostCourse.ects ?? t('Unknown')}</td>
                            <td>{auebCourse.ects ?? t('Not yet verified')}</td>
                            <td className="pairing-sources">
                              {hostCourse.syllabusUrl && <a href={hostCourse.syllabusUrl} target="_blank" rel="noreferrer">{t('Host syllabus')}</a>}
                              {auebCourse.syllabusUrl && <a href={auebCourse.syllabusUrl} target="_blank" rel="noreferrer">{t('AUEB syllabus')}</a>}
                              {auebCourse.officialUrl && <a href={auebCourse.officialUrl} target="_blank" rel="noreferrer">{t('AUEB course page')}</a>}
                              <strong>{t('Pending Academic Approval')}</strong>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="approval-empty">{t('No course pairings proposed yet. Choose AUEB course(s) under each selected host course.')}</p>
            )}
          </>
        )}
        <p className="approval-privacy-note">{t('Possible matches can come from a specific topic shared by the course titles. A scored match needs verified descriptions, syllabus text or learning outcomes for both courses. Syllabus links are not fetched or treated as course content.')}</p>
      </section>

      <div className="approval-ects-totals">
        <div><span>{t('Provisional host ECTS · known selected values')}</span><strong>{readiness.provisionalHostTotal} / 30</strong><small>{readiness.provisionalHostTotal >= 30 ? t('Provisional target reached; not official readiness.') : t('Below 30 by {count} provisional ECTS.', { count: 30 - readiness.provisionalHostTotal })} {t('Unknown ECTS are excluded.')}</small></div>
        <div><span>{t('Verified host ECTS · strict course checks')}</span><strong>{readiness.verifiedHostTotal} / 30</strong><small>{readiness.hostReady ? t('Verified host target reached') : t('Need {count} more strictly verified ECTS', { count: Math.max(0, 30 - readiness.verifiedHostTotal) })}</small></div>
        <div><span>{t('Proposed AUEB ECTS')}</span><strong>{readiness.proposedAuebTotal} / 30</strong><small>{readiness.proposedAuebTotal >= 30 ? t('Proposal reaches 30; still unverified.') : t('Below 30 by {count} proposed ECTS.', { count: 30 - readiness.proposedAuebTotal })} {t('Not approved.')}</small></div>
      </div>
      <div className="approval-warning">
        <strong>{t('Official Learning Agreement readiness: {status}', { status: readiness.complete ? t('Ready for coordinator review') : t('Not ready') })}</strong>
        <p>{readiness.complete
          ? t('Strict host-course checks and both verified 30 ECTS requirements are met. Coordinator approval is still required.')
          : t('This provisional plan is not ready for an official Learning Agreement. Unverified courses and student-proposed AUEB credits do not count toward official readiness.')}</p>
        <ul>
          <li>{t('Unknown ECTS, semester, Bachelor eligibility or exchange eligibility require confirmation.')}</li>
          <li>{t('Academic approval is pending and is never granted automatically.')}</li>
        </ul>
      </div>
      <p className="approval-privacy-note">{t('Imported listings and approval drafts are stored in this browser only. Drafts may contain personal details; use a trusted device and remove browser storage when appropriate.')}</p>
      {!profile.coordinatorEmail && <p className="approval-warning">{t('No coordinator email is set in Profile. You can still create and copy the email text; add an official address yourself before sending.')}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button
        type="button"
        className="primary-button approval-create-button"
        onClick={createRequest}
        disabled={!readiness.draftReady}
      >
        <Mail size={16} /> {t('Generate provisional email draft')}
      </button>

      {requests.length > 0 && (
        <div className="approval-history">
          <h3 className="approval-subheading">{t('Approval status · manually maintained')}</h3>
          {requests.map((request) => (
            <div className="approval-history-row" key={request.id}>
              <button type="button" className="approval-history-title" onClick={() => { setActiveDraft(request); setDraftBody(request.body); setCopyNotice('') }}>
                <strong>{request.partnerName}</strong><small>{request.subject}</small>
              </button>
              <label className="profile-select-field">
                <span>{t('Status')}</span>
                <select value={request.status} onChange={(event) => updateStatus(request.id, event.target.value)}>
                  {approvalStatuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}
                </select>
              </label>
            </div>
          ))}
        </div>
      )}

      {activeDraft && (
        <div className="approval-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setActiveDraft(null)
        }}>
          <section className="approval-modal" role="dialog" aria-modal="true" aria-labelledby="approval-draft-title">
            <button type="button" className="approval-modal-close" onClick={() => setActiveDraft(null)} aria-label={t('Close email draft')}>×</button>
            <span className="eyebrow">{t('REVIEW BEFORE SENDING')}</span>
            <h2 id="approval-draft-title">{t('Academic approval email draft')}</h2>
            <p>{activeDraft.to
                ? <>{t('To:')} <strong>{activeDraft.to}</strong></>
                : <>{t('No coordinator address provided. Copy the text and use an official address from your department.')}</>
              }{' · '}{t('Status:')} <strong>{t(activeDraft.status)}</strong>. {t('Opening the email app does not send the message or change this status.')}</p>
            <label className="profile-select-field">
              <span>{t('Subject')}</span>
              <input value={activeDraft.subject} onChange={(event) => {
                const subject = event.target.value
                setActiveDraft((current) => ({ ...current, subject }))
                setRequests((current) => current.map((item) => item.id === activeDraft.id ? { ...item, subject } : item))
              }} />
            </label>
            <label className="profile-select-field draft-body-field">
              <span>{t('Editable email body')}</span>
              <textarea value={draftBody} onChange={(event) => updateDraftBody(event.target.value)} rows={13} />
            </label>
            {copyNotice && <p className="import-success" role="status">{copyNotice}</p>}
            <div className="approval-modal-actions">
              {activeDraft.to && <button type="button" className="primary-button" onClick={openMailDraft}><Mail size={15} /> {t('Open email app')}</button>}
              <button type="button" className="secondary-button" onClick={copyDraft}><ClipboardCopy size={15} /> {t('Copy email text')}</button>
              <label className="profile-select-field">
                <span>{t('Update status manually')}</span>
                <select value={activeDraft.status} onChange={(event) => updateStatus(activeDraft.id, event.target.value)}>
                  {approvalStatuses.map((status) => <option key={status} value={status}>{t(status)}</option>)}
                </select>
              </label>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}

function RecommendationMatchBar({
  label,
  score,
  unknownLabel,
  explanation,
  valueLabel,
}) {
  const scored = Number.isFinite(score)
  return (
    <div className="recommendation-match-bar academic">
      <div className="recommendation-match-label">
        <strong>{label}</strong>
        <span>{scored ? valueLabel ?? `${score}%` : unknownLabel}</span>
      </div>
      {scored
        ? (
          <div
            className="recommendation-match-track"
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={score}
            aria-valuetext={valueLabel ?? `${score}%`}
          >
            <span style={{ width: `${score}%` }} />
          </div>
        )
        : <p className="recommendation-match-unscored">{unknownLabel}</p>}
      <small>{explanation}</small>
    </div>
  )
}

function groupPairsByAuebCourse(pairs, language) {
  const groups = new Map()
  for (const pair of pairs) {
    if (!groups.has(pair.auebCourseId)) {
      groups.set(pair.auebCourseId, { id: pair.auebCourseId, title: pairAuebTitle(pair, language), hosts: [] })
    }
    const hosts = groups.get(pair.auebCourseId).hosts
    if (!hosts.includes(pair.hostTitle)) hosts.push(pair.hostTitle)
  }
  return [...groups.values()]
}

function matchHeadline(coverage, t) {
  if (coverage.score === null) return t('Choose courses in your Profile to see how many could match here.')
  return coverage.matchedCourseCount === 1
    ? t('1 of your {total} courses has a possible match here', { total: coverage.selectedCourseCount })
    : t('{count} of your {total} courses have a possible match here', { count: coverage.matchedCourseCount, total: coverage.selectedCourseCount })
}

function PrintablePlan({ profile, selectedCourses, recommendations, compareIds }) {
  const t = useT()
  const language = useLanguage()
  const shortlist = compareIds.length > 0
    ? recommendations.filter(({ partner }) => compareIds.includes(partner.id))
    : recommendations
  return createPortal(
    <section className="print-plan" aria-hidden="true" lang={language}>
      <h1>{t('My Erasmus course plan')}</h1>
      <p className="print-plan-meta">
        {t('ErasmusMatch AUEB · {date} · Draft for discussion with the Erasmus coordinator, not an approved Learning Agreement.', {
          date: new Date().toLocaleDateString(language === 'el' ? 'el-GR' : 'en-GB'),
        })}
      </p>
      <h2>{t('Student')}</h2>
      <table>
        <tbody>
          <tr><th>{t('Name')}</th><td>{profile.name || '—'}</td></tr>
          <tr><th>{t('Email')}</th><td>{profile.email || '—'}</td></tr>
          <tr><th>{t('Student number')}</th><td>{profile.studentNumber || '—'}</td></tr>
          <tr><th>{t('Department')}</th><td>{profile.department || '—'}</td></tr>
          <tr><th>{t('Planned semester')}</th><td>{profile.semester === 'spring' ? t('Spring') : t('Winter')} 2026–2027</td></tr>
          <tr><th>{t('Languages')}</th><td>{profile.languages.map((item) => `${t(item.language)} (${t(item.level)})`).join(', ') || '—'}</td></tr>
        </tbody>
      </table>
      <h2>{t('AUEB courses I want to take abroad ({count})', { count: selectedCourses.length })}</h2>
      <ol>
        {selectedCourses.map((course) => (
          <li key={course.id}>{t('{title} · semester {semester} · {ects} ECTS', { title: courseTitle(course, language), semester: course.semester, ects: course.ects })}</li>
        ))}
      </ol>
      <h2>{compareIds.length > 0 ? t('My shortlisted universities') : t('Partner universities, best fit first')}</h2>
      {shortlist.map(({ partner, potentialMatchCoverage, academicMatch }) => {
        const grant = getPracticalInfo(partner.erasmusCode)?.grant
        const city = getPartnerDisplayCity(partner.erasmusCode) ?? ''
        return (
          <div className="print-plan-partner" key={partner.id}>
            <h3>{partner.featuredDisplayName} · {t(city)}, {t(partner.country)}</h3>
            <p>
              {t('Erasmus code {code}', { code: partner.erasmusCode })}
              {potentialMatchCoverage.score !== null && ` · ${matchHeadline(potentialMatchCoverage, t)}`}
              {grant && ` · ${t('Erasmus+ grant €{amount}/month', { amount: grant.monthlyEur })}`}
            </p>
            {academicMatch.potentialPairs.length > 0 ? (
              <ul>
                {academicMatch.potentialPairs.map((pair) => (
                  <li key={`${pair.auebCourseId}:${pair.hostCourseId}`}>
                    {t('{aueb} → {host} ({ects} ECTS) · to be confirmed', { aueb: pairAuebTitle(pair, language), host: pair.hostTitle, ects: pair.hostEcts ?? '?' })}
                  </li>
                ))}
              </ul>
            ) : <p>{t('No possible course matches found yet.')}</p>}
          </div>
        )
      })}
    </section>,
    document.body,
  )
}

function ComparisonTable({ recommendations, onRemove, onOpenPartner }) {
  const t = useT()
  const language = useLanguage()
  const rows = [
    [t('Location'), ({ partner }) => `${t(getPartnerDisplayCity(partner.erasmusCode) ?? 'Not listed')}, ${t(partner.country)}`],
    [t('Your courses with a possible match'), ({ potentialMatchCoverage }) => potentialMatchCoverage.score === null
      ? t('Choose courses first')
      : t('{count} of {total} ({score}%)', { count: potentialMatchCoverage.matchedCourseCount, total: potentialMatchCoverage.selectedCourseCount, score: potentialMatchCoverage.score })],
    [t('Possible host courses found'), ({ academicMatch }) => String(academicMatch.potentialPairs.length)],
    [t('Verified academic match'), ({ academicMatch }) => academicMatch.score === null ? t('Not yet scoreable') : `${academicMatch.score}%`],
    [t('Interest alignment'), ({ academicInterestAlignment }) =>
      academicInterestAlignment.score === null ? t('Not enough data') : `${academicInterestAlignment.score}%`],
    [t('Erasmus+ grant per month'), ({ partner }) => {
      const grant = getPracticalInfo(partner.erasmusCode)?.grant
      return grant ? `€${grant.monthlyEur}` : t('Not listed')
    }],
    [t('Living costs per month'), ({ partner }) => localizeAmount(getPracticalInfo(partner.erasmusCode)?.costs?.total, language) ?? t('No official estimate')],
    [t('Study cycle'), ({ partner }) => String(partner.studyCycle ?? t('Not listed'))],
    [t('Erasmus code'), ({ partner }) => partner.erasmusCode ?? t('Not listed')],
  ]
  return (
    <section className="comparison-panel" aria-label={t('University comparison')}>
      <h3><Columns3 size={18} /> {t('Side-by-side comparison')}</h3>
      <div className="comparison-scroll">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col"><span className="visually-hidden">{t('Criterion')}</span></th>
              {recommendations.map(({ partner }) => (
                <th scope="col" key={partner.id}>
                  <button type="button" className="text-button" onClick={() => onOpenPartner(partner)}>{partner.featuredDisplayName}</button>
                  <button type="button" className="comparison-remove" onClick={() => onRemove(partner.id)} aria-label={t('Remove {name} from comparison', { name: partner.featuredDisplayName })}>×</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, getValue]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {recommendations.map((recommendation) => (
                  <td key={recommendation.partner.id}>{getValue(recommendation)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function MatchesScreen({
  partners,
  allPartners,
  profile,
  onEditProfile,
  onOpenPartner,
  courseRecords,
  onImportCourses,
  approvalRequests,
  setApprovalRequests,
  persistenceError,
  academicInterestRatings,
  setAcademicInterestRatings,
  savedIds,
  onToggleSave,
}) {
  const t = useT()
  const language = useLanguage()
  const [resultsRequested, setResultsRequested] = useState(false)
  const [compareIds, setCompareIds] = useState([])
  const selectedCourses = profile.courses.filter((course) => course.selected)
  const visibleCourseRecords = courseRecords.filter((course) =>
    partners.some((partner) => courseMatchesPartner(course, partner, allPartners)),
  )
  const recommendationPartners = useMemo(() => partners.map((partner) => {
    const hostCourses = visibleCourseRecords.filter((course) =>
      courseMatchesPartner(course, partner, allPartners) &&
      course.academicYear === partner.academicYear &&
      course.semester === profile.semester,
    )
    const currentCourses = visibleCourseRecords.filter((course) =>
      courseMatchesPartner(course, partner, allPartners) &&
      course.academicYear === partner.academicYear &&
      course.semester === profile.semester &&
      course.verificationStatus === 'current_verified',
    )
    const eligibleCourses = currentCourses.filter((course) =>
      course.bachelorEligible === true && course.exchangeEligible === true,
    )
    return {
      ...partner,
      hostCourses,
      verifiedCourses: eligibleCourses.map((course) => ({
        courseId: course.id,
        ects: course.ects,
        verified: true,
      })),
      courseDataStatus: partner.courseDataStatus,
      teachingLanguages: [...new Set(eligibleCourses.map((course) => course.language).filter(Boolean))],
      teachingLanguagesVerified: eligibleCourses.length > 0,
    }
  }), [partners, visibleCourseRecords, allPartners, profile.semester])
  const recommendations = useMemo(
    () => generateRecommendations({
      partners: recommendationPartners,
      studentLanguages: profile.languages,
      outstandingCourses: selectedCourses,
      academicInterestRatings,
      semester: profile.semester,
      rules: academicRules,
    }),
    [
      recommendationPartners,
      profile.languages,
      academicInterestRatings,
      profile.semester,
      selectedCourses,
    ],
  )
  const ects = recommendations[0]?.validation
  const topCandidateName = recommendations[0]?.partner.featuredDisplayName
  const comparedRecommendations = recommendations.filter(({ partner }) => compareIds.includes(partner.id))
  const technicalNote = language === 'el' ? <p className="cost-note">{t('These technical details are shown in English.')}</p> : null

  function toggleCompare(partnerId) {
    setCompareIds((current) => current.includes(partnerId)
      ? current.filter((id) => id !== partnerId)
      : current.length >= 3 ? current : [...current, partnerId])
  }

  return (
    <section className="matches-page">
      <div className="matches-intro">
        <span className="eyebrow"><span className="eyebrow-line" /> {t('PARTNER RECOMMENDER')}</span>
        <h1>{t('Find a study destination.')}</h1>
        <p>{t('Compare your selected AUEB courses with available host-university courses using verified academic evidence.')}</p>
      </div>

      <details className="single-notice-banner">
        <summary>
          <CircleHelp size={16} />
          <span><strong>{t('These are suggestions, not approvals.')}</strong> {t('Your Erasmus coordinator makes the final decision on every course.')}</span>
          <span className="single-notice-more">{t('What this means')}</span>
        </summary>
        <ul>
          <li>{t('A course is only scored as a match when both universities publish enough detail about its topics and content. If that detail is missing, you see “Not yet scoreable” instead of a guess.')}</li>
          <li>{t('“Possible matches” share a specific topic in their course titles but have not been checked by anyone yet. AUEB descriptions are in Greek, so they are compared through the official English course names.')}</li>
          <li>{t('Only credits from verified host catalogs are counted. ECTS values can differ between universities.')}</li>
          <li>{t('A confirmed partnership does not guarantee your place, course access or eligibility.')}</li>
          <li>{t('Interest ratings only change the order when verified subject data exists, and count for at most 20%.')}</li>
        </ul>
      </details>

      {selectedCourses.length === 0 && (
        <div className="start-here-callout" role="status">
          <span className="start-here-icon"><UserRound size={20} /></span>
          <div>
            <strong>{t('Start here: choose your AUEB courses')}</strong>
            <p>{t('Matches are calculated from the courses you want to take abroad. Add them in your Profile first, then come back to see which universities fit.')}</p>
          </div>
          <button type="button" className="primary-button" onClick={onEditProfile}>{t('Choose courses')} <ArrowRight size={15} /></button>
        </div>
      )}

      <div className="planner-panel matches-profile-summary">
        <div className="planner-heading">
          <div><span className="planner-step">01</span><div><h2>{t('Your profile')}</h2><p>{t('{courses} selected AUEB course(s) · {languages} self-reported language(s) · {semester} semester', { courses: selectedCourses.length, languages: profile.languages.length, semester: t(profile.semester) })}</p></div></div>
          <button type="button" className="secondary-button" onClick={onEditProfile}>{t('Edit profile')}</button>
        </div>
      </div>

      {persistenceError && <p className="form-error" role="alert">{persistenceError}</p>}
      <section className="planner-panel academic-interests-panel">
        <div className="planner-heading">
          <div>
            <span className="planner-step">02</span>
            <div><h2>{t('Academic Interests')}</h2><p>{t('Optional preferences refine rankings only when verified host-course subjects are available.')}</p></div>
          </div>
        </div>
        <div className="academic-interest-grid">
          {academicInterestCategories.map((category) => (
            <label className="profile-select-field" key={category}>
              <span>{t(category)}</span>
              <select
                value={academicInterestRatings[category] ?? ''}
                onChange={(event) => setAcademicInterestRatings((current) => {
                  const updated = { ...current }
                  if (event.target.value === '') delete updated[category]
                  else updated[category] = Number(event.target.value)
                  return updated
                })}
              >
                <option value="">{t('Not rated')}</option>
                <option value="1">{t('1 · Not interested')}</option>
                <option value="2">{t('2 · Slightly interested')}</option>
                <option value="3">{t('3 · Neutral')}</option>
                <option value="4">{t('4 · Interested')}</option>
                <option value="5">{t('5 · Very interested')}</option>
              </select>
            </label>
          ))}
        </div>
      </section>
      <CourseDataManager partners={partners} courses={visibleCourseRecords} onImport={onImportCourses} />
      <div className="planner-panel find-matches-panel">
        <p>{t('Ready? See how each partner university fits the courses you chose.')}</p>
        <button type="button" className="primary-button" onClick={() => setResultsRequested(true)}>{t('Find My Erasmus Matches')}</button>
      </div>

      {resultsRequested && <>
      <div className="matches-results-heading">
        <div><span className="eyebrow">{t('CONFIRMED PARTNERSHIPS · 2026–2027')}</span><h2>{t('Ranked destination candidates')}</h2></div>
        <div className="matches-results-actions">
          <span className="selected-count">{t('{count} featured partnerships', { count: recommendations.length })}</span>
          <button
            type="button"
            className="secondary-button"
            onClick={() => window.print()}
            disabled={selectedCourses.length === 0}
            title={selectedCourses.length === 0 ? t('Choose courses in your Profile first') : t('Save your plan as a PDF')}
          >
            <Download size={15} /> {t('Download plan (PDF)')}
          </button>
        </div>
      </div>
      <p className="print-hint">{t('In the print window, choose Save as PDF. If you tick Compare on some universities, only those are included.')}</p>
      <PrintablePlan
        profile={profile}
        selectedCourses={selectedCourses}
        recommendations={recommendations}
        compareIds={compareIds}
      />

      {ects && selectedCourses.length > 0 && (
        <>
        <p className="ects-summary-caption">{t('Verified ECTS for your top candidate, {name}. Only courses confirmed in the host catalog are counted.', { name: topCandidateName })}</p>
        <div className="credit-summary ects-check-summary">
          <div className="credit-metric">
            <span>{t('HOST UNIVERSITY · 30 ECTS TARGET')}</span>
            <strong>{ects.host.ects}<small> {t('confirmed / {target}', { target: ects.host.minimumEcts })}</small></strong>
            <i>{t(ects.host.message)}</i>
          </div>
          <div className="credit-metric">
            <span>{t('AUEB RECOGNITION · 30 ECTS TARGET')}</span>
            <strong>{ects.aueb.ects}<small> {t('confirmed / {target}', { target: ects.aueb.minimumEcts })}</small></strong>
            <i>{t(ects.aueb.message)}</i>
          </div>
        </div>
        </>
      )}

      <p className="compare-hint"><Columns3 size={15} /> {t('Tick Compare on up to 3 universities to see them side by side.')}</p>
      {comparedRecommendations.length >= 2 && (
        <ComparisonTable
          recommendations={comparedRecommendations}
          onRemove={toggleCompare}
          onOpenPartner={onOpenPartner}
        />
      )}

      <div className="recommendation-list">
        {recommendations.map((recommendation, index) => {
          const partner = recommendation.partner
          const city = getPartnerDisplayCity(partner.erasmusCode) ?? 'Location not listed'
          const cityImage = getPartnerCityImage(city)
          const courseSummary = summarizeCourseVerification(partner, visibleCourseRecords, allPartners)
          const potentialMatchCoverage = recommendation.potentialMatchCoverage
          const isSaved = savedIds.includes(`partner:${partner.id}`)
          const matchGroups = groupPairsByAuebCourse(recommendation.academicMatch.potentialPairs, language)
          return (
            <article className="recommendation-card" key={partner.id}>
              <div className="recommendation-header">
                <div className="recommendation-partner-visual"><CityVisual city={city} /></div>
                <div className="recommendation-title">
                  <span className="eyebrow">{t('PARTNER CANDIDATE {number} · {place}', { number: String(index + 1).padStart(2, '0'), place: `${t(city)}, ${t(partner.country)}` })}</span>
                  <h3>{partner.featuredDisplayName}</h3>
                  <span className="rank-caption course-verification-caption">
                    {courseSummaryLabel(courseSummary, partner, t)}
                  </span>
                </div>
                <div className="recommendation-actions">
                  <button
                    type="button"
                    className={`card-save-button${isSaved ? ' is-saved' : ''}`}
                    onClick={() => onToggleSave(`partner:${partner.id}`)}
                    aria-pressed={isSaved}
                  >
                    <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
                    {isSaved ? t('Saved') : t('Save')}
                  </button>
                  <label className="compare-toggle">
                    <input
                      type="checkbox"
                      checked={compareIds.includes(partner.id)}
                      disabled={!compareIds.includes(partner.id) && compareIds.length >= 3}
                      onChange={() => toggleCompare(partner.id)}
                    />
                    {t('Compare')}
                  </label>
                </div>
                <span className={`validation-badge ${recommendation.academicMatch.status === 'supported' ? 'potential_match' : recommendation.academicMatch.status === 'no_verified_fit' ? 'not_met' : 'cannot_confirm'}`}>
                  {recommendation.academicMatch.status === 'supported'
                    ? t('Potential course fit · pending academic approval')
                    : recommendation.academicMatch.status === 'no_verified_fit'
                      ? t('No verified academic course fit')
                      : t('Insufficient academic evidence')}
                </span>
              </div>
              <p className={`match-headline${potentialMatchCoverage.matchedCourseCount > 0 ? ' has-matches' : ''}`}>
                {matchHeadline(potentialMatchCoverage, t)}
              </p>
              {matchGroups.length > 0 && (
                <ul className="match-pair-preview">
                  {matchGroups.slice(0, 4).map((group) => (
                    <li key={group.id}>{group.title} → {group.hosts.join(', ')}</li>
                  ))}
                  {matchGroups.length > 4 && (
                    <li>{t('and {count} more', { count: matchGroups.length - 4 })}</li>
                  )}
                </ul>
              )}
              <p className="recommendation-explanation">
                {t('Erasmus code {code} · study cycle {cycle}.', { code: partner.erasmusCode, cycle: partner.studyCycle })}
                {' '}{cityImage
                  ? <>{t('City image:')} {cityImage.creator} · {cityImage.license} (<a href={cityImage.source} target="_blank" rel="noreferrer">{t('source')}</a>).</>
                  : t('Illustrative placeholder · not a university photo.')}
              </p>
              <div className="recommendation-match-panel">
                <RecommendationMatchBar
                  label={t('Academic Match')}
                  score={recommendation.academicMatch.score}
                  unknownLabel={t('Not yet scoreable')}
                  explanation={recommendation.academicMatch.score === null
                    ? selectedCourses.length === 0
                      ? t('Select AUEB courses before evidence-qualified academic fit can be scored.')
                      : t('Verified course details for a full check are not available yet. See “Why this university?” below.')
                    : t('Share of selected AUEB courses with evidence-qualified host-course matches.')}
                />
                <RecommendationMatchBar
                  label={t('Potential Match Coverage')}
                  score={potentialMatchCoverage.score}
                  valueLabel={potentialMatchCoverage.score === null
                    ? undefined
                    : t('{count} of {total} selected courses have potential matches ({score}%)', { count: potentialMatchCoverage.matchedCourseCount, total: potentialMatchCoverage.selectedCourseCount, score: potentialMatchCoverage.score })}
                  unknownLabel={t('Select AUEB courses to see potential coverage')}
                  explanation={potentialMatchCoverage.score === null
                    ? t('Preliminary candidates require verification and academic approval.')
                    : t('{count} preliminary host-course candidate(s), requiring verification; not approved equivalencies.', { count: recommendation.academicMatch.potentialPairs.length })}
                />
                <RecommendationMatchBar
                  label={t('Academic Interest Alignment')}
                  score={recommendation.academicInterestAlignment.score}
                  unknownLabel={t('Not enough verified information')}
                  explanation={recommendation.academicInterestAlignment.categories.length
                    ? t('Based on verified host subjects: {subjects}.', { subjects: recommendation.academicInterestAlignment.categories.map((category) => t(category)).join(', ') })
                    : t('Verified host-course subject categories or matching ratings are unavailable.')}
                />
                {recommendation.academicMatch.score !== null && (
                  <RecommendationMatchBar
                    label={recommendation.combinedScore !== null
                      ? t('Weighted Academic Recommendation')
                      : recommendation.academicMatch.score === 0
                        ? t('Academic Match · no combined score')
                        : t('Academic Compatibility')}
                    score={recommendation.combinedScore ?? recommendation.academicMatch.score}
                    unknownLabel={recommendation.academicMatch.score === 0
                      ? t('Not combined · no verified course fit')
                      : t('Academic compatibility only')}
                    explanation={recommendation.academicMatch.score === 0
                      ? t('No weighted score because no selected AUEB courses have evidence-supported host matches.')
                      : recommendation.combinedScore === null
                        ? t('Showing academic compatibility alone; preference alignment is unavailable or cannot compensate for a lack of course fit.')
                        : t('80% course compatibility + 20% verified academic interest alignment.')}
                  />
                )}
              </div>
              <details className="recommendation-reasons-details">
                <summary>{t('Why this university?')}</summary>
                {technicalNote}
                <ul className="recommendation-reasons">
                  {recommendation.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                </ul>
                <div className="recommendation-evidence-grid">
                  <section>
                    <h4>{t('Academic interest alignment')}</h4>
                    {recommendation.academicInterestAlignment.score === null
                      ? <p>{t('Not enough verified information. Verified host-course subject categories and student ratings are required.')}</p>
                      : <p>{t('{score}% across verified host subjects: {subjects}. The weighted recommendation uses 80% course compatibility and 20% interest alignment.', { score: recommendation.academicInterestAlignment.score, subjects: recommendation.academicInterestAlignment.categories.map((category) => t(category)).join(', ') })}</p>}
                  </section>
                  <section>
                    <h4>{t('Academic course evidence')}</h4>
                    {recommendation.academicMatch.potentialPairs.length > 0 ? (
                      <ul className="recommendation-evidence-list">
                        {recommendation.academicMatch.potentialPairs.map((pair) => (
                          <li key={`${pair.auebCourseId}:${pair.hostCourseId}`}>
                            <strong>{pairAuebTitle(pair, language)} ↔ {pair.hostTitle}</strong>
                            <span>
                              {pair.status === 'evidence_supported_potential'
                                ? t('Evidence-supported potential pairing · shared topic: {topics} · shared content: {content}. Still Pending Academic Approval.', { topics: pair.sharedTopics.join(', '), content: pair.sharedContent.join(', ') })
                                : t('Possible match on shared topic: {topics}. Not a verified match.', { topics: pair.sharedTopics.join(', ') })}
                            </span>
                            <span>{t('Host ECTS {host} · AUEB ECTS {aueb} (may differ; coordinator review required) · host semester {semester} · language {language} · Bachelor eligibility {bachelor} · exchange eligibility {exchange} · verification {status}', {
                              host: pair.hostEcts ?? t('unknown'),
                              aueb: pair.auebEcts ?? t('unknown'),
                              semester: pair.hostSemester ? t(pair.hostSemester) : t('unknown'),
                              language: pair.hostLanguage ? t(pair.hostLanguage) : t('unknown'),
                              bachelor: pair.bachelorEligible === true ? t('yes') : pair.bachelorEligible === false ? t('no') : t('unknown'),
                              exchange: pair.exchangeEligible === true ? t('yes') : pair.exchangeEligible === false ? t('no') : t('unknown'),
                              status: verificationLabel(pair.hostVerificationStatus, t),
                            })}</span>
                            <span className="evidence-source-links">
                              {pair.auebUrl && <a href={pair.auebUrl} target="_blank" rel="noreferrer">{t('Official AUEB course page')}</a>}
                              {pair.hostUrl && <a href={pair.hostUrl} target="_blank" rel="noreferrer">{t('Host catalog')}</a>}
                              {pair.hostSyllabusUrl && <a href={pair.hostSyllabusUrl} target="_blank" rel="noreferrer">{t('Host syllabus')}</a>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>{t('No possible course pairing was found from the course titles available.')}</p>
                    )}
                    {recommendation.academicMatch.reasons.map((reason) => <p key={reason}>{reason}</p>)}
                    {recommendation.academicMatch.missingEvidence.length > 0 && (
                      <>
                        <strong>{t('Missing or unverified academic evidence')}</strong>
                        <ul className="recommendation-evidence-list">
                          {recommendation.academicMatch.missingEvidence.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      </>
                    )}
                  </section>
                </div>
              </details>
              <button className="text-button recommendation-details-button" type="button" onClick={() => onOpenPartner(partner)}>
                {t('Partnership and source details')} <ArrowRight size={15} />
              </button>
            </article>
          )
        })}
      </div>
      <ApprovalPanel
        partners={partners}
        profile={profile}
        courses={visibleCourseRecords}
        requests={approvalRequests}
        setRequests={setApprovalRequests}
        onEditProfile={onEditProfile}
      />
      </>}
    </section>
  )
}

export default App
