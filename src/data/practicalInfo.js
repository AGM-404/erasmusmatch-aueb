// Practical information for the featured partners, taken from official university,
// government, IKY and AUEB pages. Checked on the date in `practicalInfoCheckedAt`.
// Figures are indicative and change every year: always link the source so students can
// confirm them. Never fill a gap with an estimate: a missing figure stays null.
// Text fields are bilingual: { en, el }.

export const practicalInfoCheckedAt = '2026-12-07'

// IKY (Greek National Agency), Erasmus+ Call 2026, KA131 study mobility from Greece.
export const erasmusGrantGroups = {
  1: { label: { en: 'Group 1 · high cost of living', el: 'Ομάδα 1 · υψηλό κόστος ζωής' }, monthlyEur: 580 },
  2: { label: { en: 'Group 2 · medium cost of living', el: 'Ομάδα 2 · μεσαίο κόστος ζωής' }, monthlyEur: 530 },
  3: { label: { en: 'Group 3 · low cost of living', el: 'Ομάδα 3 · χαμηλό κόστος ζωής' }, monthlyEur: 480 },
}
export const erasmusGrantSourceUrl = 'https://www.iky.gr/wp-content/uploads/2026/03/RATES-HED-2026.pdf'

export const auebApplicationInfo = {
  window: {
    en: 'Applications at the AUEB Department of Marketing & Communication usually open after 20 February and run until early March, for the following academic year.',
    el: 'Οι αιτήσεις στο Τμήμα Μάρκετινγκ & Επικοινωνίας του ΟΠΑ ανοίγουν συνήθως μετά τις 20 Φεβρουαρίου και κλείνουν αρχές Μαρτίου, για το επόμενο ακαδημαϊκό έτος.',
  },
  eligibility: {
    en: 'You need at least 60 ECTS already earned at AUEB (at least 10 passed courses) and a language certificate for the host university’s teaching language.',
    el: 'Χρειάζεσαι τουλάχιστον 60 ECTS στο ΟΠΑ (τουλάχιστον 10 περασμένα μαθήματα) και πιστοποιητικό για τη γλώσσα διδασκαλίας του πανεπιστημίου υποδοχής.',
  },
  sourceUrl: 'https://www.dept.aueb.gr/sites/default/files/mbc/%CE%9C%CE%95.informationErasmus2026.27.pdf',
}

const row = (en, el, amount) => ({ label: { en, el }, amount })
const RENT_SHARED = ['Shared room or student housing', 'Δωμάτιο σε κοινόχρηστο ή φοιτητική εστία']
const TRANSPORT = ['Public transport', 'Συγκοινωνίες']

export const practicalInfoByErasmusCode = {
  'B GENT 01': {
    grantGroup: 1,
    costs: {
      rows: [
        row(...RENT_SHARED, '€400–€650'),
        row('Studio or small flat (instead)', 'Στούντιο ή μικρό διαμέρισμα (εναλλακτικά)', '€700–€1,050'),
        row('Utilities and internet', 'Λογαριασμοί και internet', '€120–€200'),
        row('Groceries', 'Σούπερ μάρκετ', '€250–€500'),
        row('Transport (bus/tram pass or bike)', 'Μετακινήσεις (κάρτα λεωφορείου/τραμ ή ποδήλατο)', '€0–€60'),
        row('Health insurance contribution', 'Εισφορά ασφάλισης υγείας', '€10–€30'),
        row('Personal expenses (leisure, phone, clothing)', 'Προσωπικά έξοδα (διασκέδαση, κινητό, ρούχα)', '€100–€200'),
      ],
      total: '€1,200–€1,800',
      source: { label: { en: 'Ghent University, Faculty of Economics fact sheet 2026–2027', el: 'Πανεπιστήμιο της Γάνδης, ενημερωτικό Σχολής Οικονομικών 2026–2027' }, url: 'https://www.wiwi.uni-wuerzburg.de/fileadmin/1200-squiwi/2023/Ausland/Fact_sheet_Ghent_University_FacOfEconAndBusAdmin_2026-2027.pdf' },
    },
    housing: {
      en: 'University halls of residence have rooms for exchange students. Students staying one semester get first priority. Ghent has a student housing shortage, so apply early.',
      el: 'Οι φοιτητικές εστίες του πανεπιστημίου έχουν δωμάτια για φοιτητές ανταλλαγής, με προτεραιότητα σε όσους μένουν ένα εξάμηνο. Στη Γάνδη υπάρχει έλλειψη φοιτητικής στέγης, οπότε κάνε αίτηση νωρίς.',
    },
    deadlines: {
      en: 'Nomination by AUEB: 15 April (1st semester or full year) / 15 October (2nd semester). Your application: 15 May / 15 November. Housing applications for 2026–2027 opened on 15 May.',
      el: 'Δήλωση (nomination) από το ΟΠΑ: 15 Απριλίου (1ο εξάμηνο ή όλο το έτος) / 15 Οκτωβρίου (2ο εξάμηνο). Η αίτησή σου: 15 Μαΐου / 15 Νοεμβρίου. Οι αιτήσεις στέγασης για το 2026–2027 άνοιξαν στις 15 Μαΐου.',
    },
    links: [
      { label: { en: 'Housing for exchange students', el: 'Στέγαση φοιτητών ανταλλαγής' }, url: 'https://www.ugent.be/en/facilities/housing/exchange.htm' },
    ],
  },
  'A WIEN 05': {
    grantGroup: 1,
    costs: {
      rows: [
        row('Housing', 'Στέγαση', '€450–€900'),
        row('Food and personal expenses', 'Φαγητό και προσωπικά έξοδα', 'about €380'),
        row('Utilities (wi-fi, phone etc.)', 'Λογαριασμοί (wi-fi, κινητό κ.λπ.)', 'about €40'),
        row('Entertainment', 'Διασκέδαση', '€100–€200'),
        row('Public transport', 'Συγκοινωνίες', '€132–€294 per semester'),
        row('Books', 'Βιβλία', '€75–€150 per semester'),
        row('Health insurance (if needed)', 'Ασφάλιση υγείας (αν χρειάζεται)', 'about €75'),
      ],
      total: '€1,250–€2,050',
      source: { label: { en: 'WU Vienna, student life in Vienna', el: 'WU Vienna, η ζωή στη Βιέννη' }, url: 'https://www.wu.ac.at/en/programs/international-and-exchange-students/incoming-exchange-students/exchange-semester/for-prospective-exchange-students-student-life-in-vienna' },
    },
    housing: {
      en: 'Most WU exchange students book OeAD student housing, where WU reserves rooms. OeAD rooms start from €330 per month, plus a deposit of two months’ rent, a booking fee and a cleaning fee.',
      el: 'Οι περισσότεροι φοιτητές ανταλλαγής του WU κλείνουν δωμάτιο στις εστίες OeAD, όπου το WU κρατά θέσεις. Τα δωμάτια OeAD ξεκινούν από €330 τον μήνα, συν εγγύηση δύο ενοικίων, τέλος κράτησης και τέλος καθαρισμού.',
    },
    deadlines: {
      en: 'Book OeAD housing by 15 May for the winter semester, or by 15 November for the summer semester.',
      el: 'Κλείσε δωμάτιο OeAD έως 15 Μαΐου για το χειμερινό εξάμηνο ή έως 15 Νοεμβρίου για το εαρινό.',
    },
    links: [
      { label: { en: 'WU accommodation for exchange students', el: 'Στέγαση φοιτητών ανταλλαγής στο WU' }, url: 'https://www.wu.ac.at/en/programs/international-and-exchange-students/incoming-exchange-students/exchange-semester/your-semester-at-wu-from-start-to-finish/accommodation' },
    ],
  },
  'SK BRATISL 02': {
    grantGroup: 2,
    costs: {
      rows: [
        row('Accommodation (dorm to private flat)', 'Στέγαση (από εστία έως ιδιωτικό διαμέρισμα)', '€65–€450'),
        row('Meals', 'Φαγητό', '€150–€190'),
        row(...TRANSPORT, '€15–€30'),
        row('Health insurance', 'Ασφάλιση υγείας', '€20–€26'),
        row('Mobile phone', 'Κινητό τηλέφωνο', '€10–€22'),
      ],
      total: '€260–€718',
      note: {
        en: 'Figures for living in Bratislava, published by the University of Economics in Bratislava (another university in the same city). Leisure and sport are not included.',
        el: 'Στοιχεία για τη ζωή στη Μπρατισλάβα από το Οικονομικό Πανεπιστήμιο της Μπρατισλάβας (άλλο πανεπιστήμιο στην ίδια πόλη). Δεν περιλαμβάνουν διασκέδαση και αθλητισμό.',
      },
      source: { label: { en: 'University of Economics in Bratislava, living costs', el: 'Οικονομικό Πανεπιστήμιο Μπρατισλάβας, κόστος ζωής' }, url: 'https://admission.euba.sk/practical-info/living-costs' },
    },
    housing: {
      en: 'University dormitory places are very limited because of reconstruction works, and only shared rooms are offered to exchange students. The university advises looking for private accommodation early. Booking a dorm room needs a €100 deposit plus one month’s rent.',
      el: 'Οι θέσεις στις εστίες είναι πολύ λίγες λόγω ανακαίνισης και δίνονται μόνο κοινά δωμάτια σε φοιτητές ανταλλαγής. Το πανεπιστήμιο συστήνει να ψάξεις νωρίς για ιδιωτική κατοικία. Η κράτηση δωματίου σε εστία θέλει εγγύηση €100 και ένα ενοίκιο.',
    },
    deadlines: {
      en: 'Nominations for the summer term: 1 October – 15 November; documents due in Mobility Online by 15 December.',
      el: 'Δηλώσεις (nominations) για το εαρινό εξάμηνο: 1 Οκτωβρίου – 15 Νοεμβρίου· τα έγγραφα στο Mobility Online έως 15 Δεκεμβρίου.',
    },
    links: [
      { label: { en: 'Incoming students', el: 'Εισερχόμενοι φοιτητές' }, url: 'https://uniba.sk/en/international-relations/eninternational-relationserasmus/incoming-students' },
      { label: { en: 'Mlyny dormitories for Erasmus students', el: 'Εστίες Mlyny για φοιτητές Erasmus' }, url: 'https://mlyny.uniba.sk/en/incoming-erasmus/' },
    ],
  },
  'SK BANSKA 01': {
    grantGroup: 2,
    costs: {
      rows: [
        row('University dorm, triple room', 'Εστία πανεπιστημίου, τρίκλινο', 'from €51 per person'),
      ],
      total: '€350 minimum · €500–€700 comfortable',
      note: {
        en: 'Matej Bel University only publishes the dorm price. The total is the European Commission’s figure for students anywhere in Slovakia; Banská Bystrica is cheaper than Bratislava.',
        el: 'Το Πανεπιστήμιο Matej Bel δημοσιεύει μόνο την τιμή της εστίας. Το σύνολο είναι το ποσό της Ευρωπαϊκής Επιτροπής για φοιτητές σε όλη τη Σλοβακία· η Μπάνσκα Μπίστριτσα είναι φθηνότερη από τη Μπρατισλάβα.',
      },
      source: { label: { en: 'European Commission, Study in Slovakia', el: 'Ευρωπαϊκή Επιτροπή, Σπουδές στη Σλοβακία' }, url: 'https://education.ec.europa.eu/study-in-europe/country-profiles/slovakia' },
    },
    housing: {
      en: 'Erasmus students are usually housed together in university dormitory ŠD3 (Tajovského 51). Ask for a dorm place in your online application.',
      el: 'Οι φοιτητές Erasmus μένουν συνήθως μαζί στην εστία ŠD3 (Tajovského 51). Ζήτα θέση σε εστία στην ηλεκτρονική σου αίτηση.',
    },
    deadlines: {
      en: 'Nomination by AUEB: 15 June (winter) / 15 October (summer). Your application and dorm request: 15 July / 15 November. Dates are from a university fact sheet with no year on it, so confirm them.',
      el: 'Δήλωση από το ΟΠΑ: 15 Ιουνίου (χειμερινό) / 15 Οκτωβρίου (εαρινό). Η αίτησή σου και το αίτημα για εστία: 15 Ιουλίου / 15 Νοεμβρίου. Οι ημερομηνίες είναι από ενημερωτικό χωρίς έτος, οπότε επιβεβαίωσέ τες.',
    },
    links: [
      { label: { en: 'International office', el: 'Γραφείο διεθνών σχέσεων' }, url: 'https://www.umb.sk/en/international/international-relations-office/' },
      { label: { en: 'Fact sheet for incoming students', el: 'Ενημερωτικό για εισερχόμενους φοιτητές' }, url: 'https://www.sc-politiche.unifi.it/upload/sub/mobilita-internazionale/Fact%20Sheet%2022_23/SK%20BANSKA01%20FACTSHEET%202022.pdf' },
    ],
  },
  'BG SOFIA 06': {
    grantGroup: 3,
    costs: {
      rows: [
        row('One-bedroom flat outside the centre', 'Διαμέρισμα ενός υπνοδωματίου εκτός κέντρου', 'about €520'),
        row('One-bedroom flat in the centre', 'Διαμέρισμα ενός υπνοδωματίου στο κέντρο', 'about €680'),
        row('Utilities (85 m² flat, higher in winter)', 'Λογαριασμοί (διαμέρισμα 85 τ.μ., περισσότερα τον χειμώνα)', 'about €140'),
        row('Mobile plan and home internet', 'Κινητό και internet σπιτιού', 'about €30'),
        row('Student monthly transport pass', 'Μηνιαία φοιτητική κάρτα συγκοινωνιών', '€7.50'),
        row('Three-course meal at the university canteen', 'Γεύμα τριών πιάτων στη φοιτητική λέσχη', '€2.05–€4.09'),
      ],
      total: '€500–€900',
      note: {
        en: 'Prices are from Sofia University (August 2026). Sharing a flat costs less. The total is the European Commission’s figure for students in Bulgaria.',
        el: 'Οι τιμές είναι του Πανεπιστημίου της Σόφιας (Αύγουστος 2026). Αν μοιραστείς διαμέρισμα, κοστίζει λιγότερο. Το σύνολο είναι το ποσό της Ευρωπαϊκής Επιτροπής για φοιτητές στη Βουλγαρία.',
      },
      source: { label: { en: 'Sofia University, living expenses', el: 'Πανεπιστήμιο Σόφιας, κόστος ζωής' }, url: 'https://erasmus.uni-sofia.bg/site/income/practical-information-2/living-expenses/' },
      extraSource: { label: { en: 'European Commission, Study in Bulgaria', el: 'Ευρωπαϊκή Επιτροπή, Σπουδές στη Βουλγαρία' }, url: 'https://education.ec.europa.eu/study-in-europe/country-profiles/bulgaria' },
    },
    housing: {
      en: 'For 2026–2027 the limited dormitory rooms go only to non-EU students who need a visa, so Greek students should plan for private housing. The university recommends flats with their own heating and water heater, and warns about fake listings on Erasmusu.',
      el: 'Για το 2026–2027 τα λίγα δωμάτια εστίας δίνονται μόνο σε φοιτητές εκτός ΕΕ που χρειάζονται βίζα, οπότε οι Έλληνες φοιτητές πρέπει να βρουν ιδιωτική κατοικία. Το πανεπιστήμιο συστήνει διαμερίσματα με δική τους θέρμανση και θερμοσίφωνα και προειδοποιεί για ψεύτικες αγγελίες στο Erasmusu.',
    },
    deadlines: null,
    links: [
      { label: { en: 'Accommodation and canteens', el: 'Στέγαση και λέσχες' }, url: 'https://erasmus.uni-sofia.bg/site/income/during-your-mobility/accommodation/' },
    ],
  },
  'LV RIGA 01': {
    grantGroup: 2,
    costs: {
      rows: [
        row('Accommodation', 'Στέγαση', '€250–€400'),
        row('Food and drinks', 'Φαγητό και ποτά', '€300–€400'),
        row('Books', 'Βιβλία', '€40'),
        row('Local transport', 'Τοπικές συγκοινωνίες', '€20'),
      ],
      total: '€610–€860',
      source: { label: { en: 'University of Latvia, exchange studies', el: 'Πανεπιστήμιο της Λετονίας, σπουδές ανταλλαγής' }, url: 'https://www.lu.lv/en/admissions/exchange-studies/' },
    },
    housing: {
      en: 'The university offers rooms for international students in its student hotels, such as Prima. You can only apply after you are accepted.',
      el: 'Το πανεπιστήμιο προσφέρει δωμάτια για διεθνείς φοιτητές στα φοιτητικά του ξενοδοχεία, όπως το Prima. Μπορείς να κάνεις αίτηση μόνο αφού γίνεις δεκτός/ή.',
    },
    deadlines: {
      en: 'Nomination by AUEB: 15 April (autumn or full year) / 15 October (spring). Your application: 15 May / 15 November. Housing applications open 25 June (autumn) / 28 December (spring).',
      el: 'Δήλωση από το ΟΠΑ: 15 Απριλίου (φθινοπωρινό ή όλο το έτος) / 15 Οκτωβρίου (εαρινό). Η αίτησή σου: 15 Μαΐου / 15 Νοεμβρίου. Οι αιτήσεις στέγασης ανοίγουν 25 Ιουνίου (φθινοπωρινό) / 28 Δεκεμβρίου (εαρινό).',
    },
    links: [
      { label: { en: 'Accommodation', el: 'Στέγαση' }, url: 'https://www.lu.lv/en/studies/student-life/accommodation/' },
    ],
  },
}

export function getPracticalInfo(erasmusCode) {
  const info = practicalInfoByErasmusCode[erasmusCode]
  if (!info) return null
  return { ...info, grant: erasmusGrantGroups[info.grantGroup] ?? null }
}

// Amount strings use a few English words ("about", "from", "per semester", "per person",
// "minimum", "comfortable"). This turns them into Greek when needed.
export function localizeAmount(amount, language) {
  if (language !== 'el' || !amount) return amount
  return amount
    .replace(/^about /, 'περίπου ')
    .replace(/^from /, 'από ')
    .replace(/ per semester$/, ' ανά εξάμηνο')
    .replace(/ per person$/, ' ανά άτομο')
    .replace(/ minimum/, ' ελάχιστο')
    .replace(/ comfortable$/, ' άνετα')
    .replace(/(\d),(\d{3})/g, '$1.$2')
}
