// Practical information for the featured partners, taken from official university,
// IKY and AUEB pages. Checked on the date in `checkedAt`. Figures are indicative and can
// change every year: always link the source so students can confirm them.
// Never fill a gap with an estimate. Where no official figure was found, the field is null.

export const practicalInfoCheckedAt = '2026-12-07'

// IKY (Greek National Agency), Erasmus+ Call 2026, KA131 study mobility from Greece.
export const erasmusGrantGroups = {
  1: { label: 'Group 1 · high cost of living', monthlyEur: 580 },
  2: { label: 'Group 2 · medium cost of living', monthlyEur: 530 },
  3: { label: 'Group 3 · low cost of living', monthlyEur: 480 },
}
export const erasmusGrantSourceUrl = 'https://www.iky.gr/wp-content/uploads/2026/03/RATES-HED-2026.pdf'

export const auebApplicationInfo = {
  window: 'Applications at the AUEB Department of Marketing & Communication usually open after 20 February and run until early March, for the following academic year.',
  eligibility: 'You need at least 60 ECTS already earned at AUEB (at least 10 passed courses) and a language certificate for the host university’s teaching language.',
  sourceUrl: 'https://www.dept.aueb.gr/sites/default/files/mbc/%CE%9C%CE%95.informationErasmus2026.27.pdf',
}

export const practicalInfoByErasmusCode = {
  'B GENT 01': {
    grantGroup: 1,
    monthlyCost: '€1,200–€1,800 per month in total, including €400–€650 for a shared room or student housing',
    housing: 'University halls of residence have rooms for exchange students. Students staying one semester get first priority. Ghent has a student housing shortage, so apply early.',
    deadlines: 'Nomination by AUEB: 15 April (1st semester or full year) / 15 October (2nd semester). Your application: 15 May / 15 November. Housing applications for 2026–2027 opened on 15 May.',
    links: [
      { label: 'Housing for exchange students', url: 'https://www.ugent.be/en/facilities/housing/exchange.htm' },
      { label: 'Faculty of Economics fact sheet 2026–2027', url: 'https://www.wiwi.uni-wuerzburg.de/fileadmin/1200-squiwi/2023/Ausland/Fact_sheet_Ghent_University_FacOfEconAndBusAdmin_2026-2027.pdf' },
    ],
  },
  'A WIEN 05': {
    grantGroup: 1,
    monthlyCost: 'Housing about €450–€900 per month; health insurance about €75 per month if needed',
    housing: 'Most WU exchange students book OeAD student housing, where WU reserves rooms. OeAD rooms start from €330 per month, plus a deposit of two months’ rent, a booking fee and a cleaning fee.',
    deadlines: 'Book OeAD housing by 15 May for the winter semester, or by 15 November for the summer semester.',
    links: [
      { label: 'WU accommodation for exchange students', url: 'https://www.wu.ac.at/en/programs/international-and-exchange-students/incoming-exchange-students/exchange-semester/your-semester-at-wu-from-start-to-finish/accommodation' },
      { label: 'Student life and living costs in Vienna', url: 'https://www.wu.ac.at/en/programs/international-and-exchange-students/incoming-exchange-students/exchange-semester/for-prospective-exchange-students-student-life-in-vienna' },
    ],
  },
  'SK BRATISL 02': {
    grantGroup: 2,
    monthlyCost: null,
    housing: 'University dormitory places are very limited because of reconstruction works, and only shared three-bed rooms are offered to exchange students. The university advises looking for private accommodation early. Booking a dorm room needs a €100 deposit plus one month’s rent.',
    deadlines: 'Nominations for the summer term: 1 October – 15 November; documents due in Mobility Online by 15 December.',
    links: [
      { label: 'Incoming students', url: 'https://uniba.sk/en/international-relations/eninternational-relationserasmus/incoming-students' },
      { label: 'Mlyny dormitories for Erasmus students', url: 'https://mlyny.uniba.sk/en/incoming-erasmus/' },
    ],
  },
  'SK BANSKA 01': {
    grantGroup: 2,
    monthlyCost: null,
    housing: 'Erasmus students are usually housed together in university dormitory ŠD3 (Tajovského 51), according to the local Erasmus Student Network guide.',
    deadlines: null,
    links: [
      { label: 'International office', url: 'https://www.umb.sk/en/international/international-relations-office/' },
      { label: 'ESN survival guide: accommodation', url: 'https://sites.google.com/esn.sk/survival-guide-bb/your-arrival/accommodation' },
    ],
  },
  'BG SOFIA 06': {
    grantGroup: 3,
    monthlyCost: null,
    housing: 'For 2026–2027 the limited dormitory rooms go only to non-EU students who need a visa, so Greek students should plan for private housing. The university recommends flats with their own heating and water heater, and warns about fake listings on Erasmusu.',
    deadlines: null,
    links: [
      { label: 'Accommodation and canteens', url: 'https://erasmus.uni-sofia.bg/site/income/during-your-mobility/accommodation/' },
    ],
  },
  'LV RIGA 01': {
    grantGroup: 2,
    monthlyCost: '€610–€860 per month in total, including €250–€400 for accommodation',
    housing: 'The university offers rooms for international students in its student hotels, such as Prima. You can only apply after you are accepted.',
    deadlines: 'Nomination by AUEB: 15 April (autumn or full year) / 15 October (spring). Your application: 15 May / 15 November. Housing applications open 25 June (autumn) / 28 December (spring).',
    links: [
      { label: 'Exchange studies and living costs', url: 'https://www.lu.lv/en/admissions/exchange-studies/' },
      { label: 'Accommodation', url: 'https://www.lu.lv/en/studies/student-life/accommodation/' },
    ],
  },
}

export function getPracticalInfo(erasmusCode) {
  const info = practicalInfoByErasmusCode[erasmusCode]
  if (!info) return null
  return { ...info, grant: erasmusGrantGroups[info.grantGroup] ?? null }
}
