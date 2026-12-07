# ErasmusMatch AUEB

### 👉 [Open the live app](https://erasmusmatch-aueb.vercel.app)

No download or installation needed: just click the link above.
**Tip:** start in **Profile** and add your AUEB courses first, then check **Matches** and **Explore**.

**A personalized Erasmus course planning and recommendation prototype for students of the Athens University of Economics and Business (AUEB).**

ErasmusMatch AUEB is a React + Vite web application designed primarily for students of the Department of Marketing & Communication. It helps students explore Erasmus partner universities, select their AUEB courses, discover potentially relevant host-university courses, compare academic matching evidence, and prepare provisional Learning Agreement proposals.

The application includes a **personalized course suggestion system** that updates its recommendations according to the student's selected AUEB courses.

The interface is available in **Greek and English** (ΕΛ / EN switch at the top right).

**Important:** ErasmusMatch is an academic planning and decision-support prototype. Suggested course matches are not officially approved equivalencies. Final course recognition, Erasmus eligibility, and Learning Agreement approval remain the responsibility of the relevant university coordinators.

---

## What's new in V2

Version 2 implements the peer feedback received on V1:

| Feedback | What changed |
|---|---|
| Ranking made no sense (0% ranked above 50%) | Universities are ranked by verified Academic Match when it exists, otherwise by Potential Match Coverage, then alphabetically. A 0% score no longer outranks real matches. |
| Users did not know where to start | A 3-step guide on the home page (choose courses → see matches → Learning Agreement) and a "Start here" prompt on Matches when no courses are selected. |
| No clear answer per university | Each university card shows "X of your Y courses have a possible match here" and lists which courses match. |
| Compare universities side by side | Tick **Compare** on up to 3 universities to see them in one table, including grant and living costs. |
| Practical information (cost of living, housing, grants, deadlines) | Each university page has a **Practical information** section: Erasmus+ grant (IKY 2026 rates), a monthly cost breakdown (rent, food, transport…), housing, deadlines and the AUEB application window, all with links to official sources. Missing figures are shown as missing, never estimated. |
| Too many disclaimers | One "These are suggestions, not approvals" banner with expandable details replaces six repeated notices. |
| Mixed Greek and English | Full **Greek / English switch**. AUEB courses show their official Greek title in Greek and their official English title in English. |
| Profile form problems | Errors appear next to the field; the language shown in the picker is saved even without pressing "Add language". |
| "18 confirmed / 30 ECTS" was confusing | Shown only after courses are selected, and it names the university it refers to. |
| Save favourites | Saved universities persist in the browser and can be saved directly from Matches. |
| Export the plan | **Download plan (PDF)** creates a one-page plan to discuss with the Erasmus coordinator. |
| Semester tabs scrolled sideways | Tabs wrap onto a second row. |
| Other departments | The app states clearly that it currently covers the Department of Marketing & Communication only. |

---

## 1. Main features

### Explore Erasmus universities

The application displays six featured Erasmus partner universities:

1. Ghent University — Belgium
2. Comenius University in Bratislava — Slovakia
3. Matej Bel University in Banská Bystrica — Slovakia
4. Sofia University St. Kliment Ohridski — Bulgaria
5. WU Vienna University of Economics and Business — Austria
6. University of Latvia — Latvia

The first four universities are core featured destinations. WU Vienna and the University of Latvia are additional candidates with incomplete host-course verification.

The source dataset preserves 46 individual AUEB partnership records, including separate partnership records and study cycles where applicable.

Each university page provides available partnership information, course listings, source references, academic verification notices and a **Practical information** section:

- **Erasmus+ grant** per month, from the [IKY 2026 rates](https://www.iky.gr/wp-content/uploads/2026/03/RATES-HED-2026.pdf) for study mobility from Greece (€580 Austria/Belgium, €530 Slovakia/Latvia, €480 Bulgaria).
- **Monthly living costs**, broken down into rent, food, transport, utilities and other items, from each university's official page (or, where the university publishes none, a clearly labelled source for the same city or country).
- **Housing** options and warnings, **deadlines** for nomination, application and housing, and the AUEB application window.

The home page starts with a 3-step guide (choose courses → see matches → prepare the Learning Agreement). Saved universities are kept in the browser.

### AUEB student profile and course selection

The Profile section contains 94 AUEB Marketing & Communication course listings, sourced from the [official AUEB department course catalog](https://www.dept.aueb.gr/el/mbc_courses) and its linked course pages.

Students can:

- Browse courses by semester (1–8).
- Search for courses by title.
- Review specialization and elective categories.
- Examine available descriptions and learning outcomes.
- Select AUEB courses they wish to study or seek recognition for during Erasmus.
- Save their selections in browser storage.

Each listed AUEB course carries 5 ECTS.

Unavailable descriptions, learning outcomes, and syllabi are not invented. Courses marked as not offered during the 2026–2027 academic year remain visible with explicit warnings.

### Personalized course suggestion system

The central functionality of ErasmusMatch is its personalized course suggestion system.

The system uses the student's saved AUEB course selections and the available host-university course information to identify potentially relevant academic opportunities.

For each university, the application distinguishes between:

- **Recommended for Your AUEB Courses:** Courses meeting the application's stricter academic evidence requirements, where sufficient information is available.
- **Possible matches — to be confirmed:** Preliminary candidates that may be academically relevant but lack sufficient evidence for a verified recommendation.
- **Browse All Host Courses:** The complete imported host-course listings, displayed separately from personalized suggestions.

Recommendations respond to changes in the student's selected AUEB courses.

The system considers available course titles, descriptions, syllabus information, learning outcomes, ECTS, semester, teaching language, eligibility, and verification status according to its matching rules.

Topical similarity alone is insufficient to establish an approved academic equivalency.

**How possible matches are found.** AUEB publishes its course descriptions in Greek, while host universities publish theirs in English, so the two descriptions cannot be compared word by word. Each AUEB course therefore also carries its English title: 76 titles come from the [official English curriculum page](https://www.dept.aueb.gr/en/node/5715) (matched by course code) and 18 are translations, marked as such in the data (`titleEnSource`). A possible match then needs:

- when the descriptions are in **different languages**: a specific topic shared by both course titles (for example *logistics*, *accounting*, *programming*). Broad words such as *management*, *marketing*, *research* or *policy* do not count on their own, and stray English words inside Greek descriptions are ignored;
- when the descriptions are in the **same language**: a shared title topic backed by the course content, or at least two specific topics in common in the content.

Every possible match stays marked "to be confirmed".

**Ranking.** Universities are ordered by verified Academic Match (or the weighted recommendation) when it is above 0, then by Potential Match Coverage, then alphabetically.

### University comparison indicators

The Matches page provides three separate indicators for each featured university.

**Academic Match**

A strict evidence-qualified indicator based on the application's academic matching rules.

A numerical score is displayed only when sufficient verified academic evidence and required host-course metadata are available.

Otherwise, the interface displays **"Not yet scoreable"**, together with an explanation of the missing evidence.

Unverified course candidates do not increase the Academic Match score.

**Potential Match Coverage**

A preliminary discovery indicator showing the percentage of distinct selected AUEB courses that have at least one potential host-university course candidate.

The calculation is:

**Potential Match Coverage = (Selected AUEB courses with preliminary candidates ÷ Total selected AUEB courses) × 100**

Each selected AUEB course is counted once, even when multiple host courses are identified.

For example, if a student selects five AUEB courses and one has potential matches at Comenius University, the displayed coverage is **20%**.

This percentage represents preliminary course discovery, not academic equivalency approval.

**Academic Interest Alignment**

An additional indicator based on available academic interest and verified subject information.

A score is shown only when sufficient supporting evidence is available. Otherwise, the application displays **"Not enough verified information"** rather than inventing a percentage.

### Example recommendation

A student selecting **Introduction to Information Technology (5231)** at AUEB sees **Computer Science (EN)** at Comenius University as a possible match, because both titles are about computing. A student selecting **Distribution Channels & Logistics (5648)** sees **Logistics and Supply Chain Management** at Ghent University.

Both are presented as possible matches requiring further verification.

The application distinguishes the host university's ECTS from any proposed AUEB recognition ECTS. Proposed recognition is not automatically verified or approved.

This example illustrates how ErasmusMatch connects a student's selected courses to relevant host-university course information while preserving academic uncertainty.

### ECTS planning and validation

ErasmusMatch independently tracks:

- Host-university ECTS.
- AUEB-recognized ECTS.

The application uses separate 30-ECTS planning targets.

Strict verified-credit calculations count only explicitly verified records with valid numeric ECTS. Unknown or unverified credits are excluded.

A proposed course equivalency does not establish verified AUEB recognition.

The 30-ECTS indicators are planning checks, not confirmation of Erasmus eligibility or coordinator approval.

### Provisional Learning Agreement planning

Students can create provisional Learning Agreement proposals using available host-university course listings.

The application supports:

- Selecting eligible host-course candidates for provisional planning.
- Pairing host courses with one or more selected AUEB courses.
- Associating an AUEB course with multiple host courses.
- Tracking host and proposed AUEB recognition ECTS separately.
- Avoiding duplicate counting in course totals.
- Reviewing unresolved academic evidence.
- Preparing proposed course pairings for coordinator review.

Current verified and unverified-candidate listings can be used for provisional planning where permitted by the application's rules. Historical listings remain unavailable for selection.

Every proposed pairing remains **Pending Academic Approval** until confirmed through the official university process.

### Coordinator email drafts and approval tracking

ErasmusMatch can generate an editable Greek-language email draft containing:

- Proposed host/AUEB course pairings.
- Separate host and AUEB ECTS values.
- Available course and syllabus links.
- Unresolved academic verification issues.
- Pending approval notices.

The application does not automatically send emails.

When a coordinator email address is supplied, the draft can be opened in the student's email application. Otherwise, the text can be copied.

The application also supports manually managed approval-request states:

- Draft
- Awaiting Review
- Approved
- Changes Requested
- Rejected

These states are stored locally and are not connected to an official AUEB approval system. A manually selected status does not prove that the university has approved a request.

---

## 2. Technologies

The application uses:

- React
- Vite
- JavaScript
- CSS
- JSON and CSV academic datasets
- Browser local storage
- Automated JavaScript tests
- ESLint
- Git and GitHub for version control

The application is designed to run locally in a modern web browser.

---

## 3. Installation and local development

### Prerequisites

Install Node.js and npm.

### Clone the repository

```bash
git clone https://github.com/AGM-404/erasmusmatch-aueb.git
```

Enter the project directory:

```bash
cd erasmusmatch-aueb
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local address displayed by Vite in your browser.

The default Vite address is usually:

```text
http://localhost:5173/
```

A different port may be used if that port is already occupied.

You do not need to install anything to try the app: it is deployed on Vercel at [erasmusmatch-aueb.vercel.app](https://erasmusmatch-aueb.vercel.app), and every push to `main` updates it automatically.

### Windows PowerShell

If PowerShell blocks the npm script because of execution-policy restrictions, use:

```powershell
npm.cmd install
npm.cmd run dev
```

This does not require changing the system's PowerShell execution policy.

---

## 4. Testing and validation

Run the automated tests:

```bash
npm test
```

Run ESLint:

```bash
npm run lint
```

Build the production application:

```bash
npm run build
```

### Latest local validation

**Validation date: 7 December 2026**

- 88 automated tests passed.
- ESLint passed.
- Vite production build completed successfully.

The build reports an existing non-blocking warning about JavaScript chunk size.

The automated tests cover functionality including course selection, personalized recommendations, ranking, preliminary match coverage, cross-language title matching, academic matching safeguards, featured partners, practical information data, translations (every text shown by the app must have a Greek version with the same placeholders), ECTS validation, profile validation, course data handling, and provisional Learning Agreement planning.

Passing these tests confirms that the tested application behavior works as expected. It does not constitute official academic verification of course equivalencies.

---

## 5. Academic datasets and verification

### AUEB course catalog

The application includes 94 AUEB Marketing & Communication course listings.

The primary bundled course dataset is:

`src/data/auebCourseCatalog.json`

The application preserves available official course identifiers, semester information, categories, descriptions, learning outcomes, source references, and explicit availability notices. Each course also has an English title (`titleEn`) with its source (`titleEnSource`: `official` or `translation`).

Missing academic information remains unverified.

### Erasmus partnership data

The source partnership data is stored under:

`ErasmusMatch_Copilot_Data/`

The application preserves the 46 individual partnership records and uses the configured featured-partner list to display six universities.

The featured-partner configuration is maintained in:

`src/data/featuredPartners.js`

### Host-university course data

The bundled host-course dataset contains **210 records** across all six featured universities:

| University | Imported host courses | Current-verified listings |
|---|---:|---:|
| Ghent University | 33 | 28 |
| Comenius University in Bratislava | 51 | 15 |
| Matej Bel University | 51 | 0 |
| Sofia University | 4 | 0 |
| WU Vienna | 15 (winter) | 0 |
| University of Latvia | 56 (28 courses × 2 semesters) | 0 |
| **Total** | **210** | **43** |

The remaining 167 records are not marked current-verified.

- **WU Vienna:** 15 bachelor courses seen in the WU incoming exchange catalog (from the research file `ErasmusMatch_Copilot_Data/data/courses/wu_winter_course_candidates.csv`). ECTS and syllabi are not yet verified.
- **University of Latvia:** 28 bachelor courses with ECTS listed for incoming exchange students by the [BA School of Business and Finance of the University of Latvia](https://ftbs.lu.lv/en/studies/studies-and-internships-abroad-erasmus/incoming-students). The page does not state the semester or teaching language, so each course is listed for both semesters, and the course codes (`LU-BA-…`) are placeholders. Students cannot mix the page's Option 1 and Option 2 courses.

The `current_verified` label refers to the application's host-course record verification requirements. It does **not** mean that AUEB has approved the course as equivalent to an AUEB course.

Host-course listings may include academic year, semester, course code, title, ECTS, teaching language, study level, eligibility, source links, last-checked date, and verification status.

The supported statuses include:

- `current_verified`
- `historical`
- `unverified_candidate`

A partial collection of verified listings does not establish that a university's complete course catalog has been verified.

### Data imports

The application supports validated JSON and CSV course-data imports, as well as a configured JSON backend/API endpoint through:

`VITE_COURSE_DATA_API_URL`

The application does not automatically scrape university websites.

Imported data is subject to validation and provenance checks. Imported records may persist in browser local storage.

Providing a source URL or passing schema validation does not independently prove that a course is officially offered, accessible to an exchange student, or approved for AUEB recognition.

---

## 6. Project structure

```text
erasmusmatch-aueb/
├── public/
├── src/
│   ├── assets/
│   ├── data/
│   │   ├── auebCourseCatalog.json
│   │   ├── practicalInfo.js          (grant, living costs, housing, deadlines)
│   │   ├── academicRules.js
│   │   ├── courseData.js
│   │   ├── featuredCourseCandidates.json
│   │   └── featuredPartners.js
│   ├── utils/
│   │   ├── recommendationEngine.js
│   │   ├── academicMatching.js
│   │   ├── ectsValidator.js
│   │   ├── auebCourseCatalog.js
│   │   └── approvalRequest.js
│   ├── i18n/
│   │   ├── index.js                  (language switch and helpers)
│   │   └── el.js                     (Greek translations)
│   ├── App.jsx
│   └── App.css
├── tests/
├── ErasmusMatch_Copilot_Data/
├── DATA_IMPORT_NOTES.md
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

This structure highlights the main application components and academic datasets rather than every project file.

---

## 7. Data storage and privacy

Student course selections, profile details, saved universities, the chosen language and certain planning records are stored in the browser's local storage.

Other Profile information may remain within the current browser session.

The application is not connected to an official AUEB student information system and does not independently verify student enrollment, course completion, Erasmus eligibility, or academic approval.

Users should avoid entering sensitive personal information when demonstrating the prototype.

---

## 8. Limitations and future improvements

ErasmusMatch is a working recommendation prototype with the following limitations:

- Host-course catalog coverage is incomplete across the featured universities.
- WU Vienna and University of Latvia course lists are partial, unverified prototypes (see section 5); WU Vienna has winter-semester courses only.
- AUEB course descriptions exist only in Greek, so possible matches across languages rely on course titles. 18 of the 94 English titles are translations rather than official names.
- In the Greek interface, the detailed technical evidence lists (inside "Why this university?") remain in English.
- Living-cost figures for Bratislava, Banská Bystrica and Sofia come partly from sources other than the host university, as labelled in the app.
- Some host-course records lack current syllabi, descriptions, learning outcomes, or verified teaching-language information.
- Preliminary suggestions may be available even when strict Academic Match scoring is not possible.
- Potential Match Coverage measures discovery coverage, not academic equivalency confidence.
- Academic Interest Alignment may be unavailable when verified preference or subject information is insufficient.
- Course availability, exchange access, eligibility, and recognition require confirmation from official sources.
- Browser-local approval statuses are not official university decisions.
- The application does not automatically submit Learning Agreements or coordinator requests.

Potential future improvements include broader verified course coverage, additional official syllabus evidence, more complete academic-interest information, improved course comparison, and integration with authorized institutional approval workflows.

---

## 9. Academic responsibility

**ErasmusMatch provides suggestions, not official equivalency decisions.**

A potential host-course match must not be interpreted as confirmation that:

- The course will be offered during the student's Erasmus semester.
- The student is eligible to enroll.
- The host university will grant access.
- The host ECTS will be recognized by AUEB.
- The proposed AUEB course equivalency has been approved.
- A Learning Agreement has received official authorization.

All final decisions require verification against current university information and confirmation through the appropriate academic approval procedures.

---

## 10. Project purpose

ErasmusMatch AUEB demonstrates how a student-centered web application can support Erasmus academic planning by combining structured university data, personalized course selection, preliminary course suggestions, transparent evidence requirements, and provisional Learning Agreement preparation.

Its main contribution is the separation of **potential academic opportunities** from **verified academic recommendations and official recognition decisions**, allowing students to explore options without presenting uncertain information as confirmed.
