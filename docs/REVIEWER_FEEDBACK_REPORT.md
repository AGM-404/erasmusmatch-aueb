# ErasmusMatch AUEB – Reviewer Feedback Report

8 December 2026

## Overview

Reviewers found ErasmusMatch useful but said V1 did not tell students clearly where to go; V2 fixes 12 of their 13 requests.

ErasmusMatch AUEB helps AUEB Marketing & Communication students choose an Erasmus partner university: they pick the courses they want to take abroad, see which partners offer similar courses, compare destinations and draft a Learning Agreement email to their coordinator.

- Repository: [github.com/AGM-404/erasmusmatch-aueb](https://github.com/AGM-404/erasmusmatch-aueb)
- Live app (V2): [erasmusmatch-aueb.vercel.app](https://erasmusmatch-aueb.vercel.app)

**How feedback was collected.** Reviewer teams received the repository link, used the app, and then answered four questions: who the app is for, what they tried first, where they hesitated or got stuck, and what should be added. Each team's answers are listed below, followed by the changes made and the suggestions not followed.

## Team 1: Group 98 (ΣΟΥΚΟΥ ΜΑΡΙΑ-ΑΝΑΣΤΑΣΙΑ)

Team 1 found the app useful because it gathers information from many websites in one place, and asked for comparison and saved favourites.

- **Who is it for?** Students who would otherwise have to search many different websites for the same information.
- **What did you try first?** Not stated.
- **Where did you hesitate or get stuck?** No difficulties reported.
- **What should be added?** Easy comparison of universities; saving favourite choices, to make the process simpler and more organised.
- **What they liked:** Everything in one place; personalised course suggestions, which make choosing a university easier.

## Team 2: ΠΟΛΥΧΡΟΝΗΣ ΔΗΜΗΤΡΙΟΣ (group number not known)

Team 2 would have wanted this app when starting their own Erasmus, and asked for five additions beyond the academic part.

- **Who is it for?** Students like the reviewer, who is going on Erasmus next semester and recently found course matching very time-consuming.
- **What did you try first?** Not stated.
- **Where did you hesitate or get stuck?** Some data is incomplete; the reviewer did not consider this a negative at this stage of the project.
- **What should be added?**
  1. Support for other AUEB departments, so more students can use it.
  2. Side-by-side comparison of two or more universities.
  3. Short guidance on first use, showing the order of the steps.
  4. Information beyond academics: cost of living, housing options, student residences.
  5. Export of the course plan to PDF, to discuss with the Erasmus coordinator.
- **What they liked:** Course matching, the ECTS breakdown, Learning Agreement preparation, and clear labels on which matches need confirmation.

## Team 3: ΚΩΣΤΑΡΑ ΙΩΑΝΝΑ (group number not known)

Team 3 called V1 serious work with real data, but found that students do not get a clear answer to “where should I go?”.

- **Who is it for?** Marketing & Communication students considering Erasmus who want to see where their courses could be recognised before talking to the coordinator. It was not clear to students of other departments that the app is not for them.
- **What did you try first?** Explore, searching by country or city, because the home page (“Where will Erasmus take you?”) looks like a travel site. The app actually needs the Profile with courses first; the team only realised this when Matches showed results that made no sense.
- **Where did you hesitate or get stuck?**
  - The ranking made no sense: Latvia with 0% ranked 2nd, Ghent with 50% ranked 5th; the order was essentially alphabetical.
  - Academic Match showed “Not yet scoreable” everywhere, so there was no answer to “where should I go?”.
  - “18 confirmed / 30 ECTS” appeared before anything was added, with no explanation.
  - Too many disclaimers (“not verified”, “requires confirmation”) hid what mattered.
  - Profile form: Save failed without a full name, with a small red message far from the field; the language was not saved unless “Add language” was pressed.
  - Mixed Greek and English; semester tabs that scrolled sideways.
- **What should be added?**
  1. Fix the ranking: use Potential Match Coverage when there is no Academic Match.
  2. Onboarding: steps on the home page (choose courses → see destinations → Learning Agreement) and a message pointing to Profile when it is empty.
  3. A simple indicator per university, e.g. “2 of your 5 courses have a possible match”.
  4. One banner at the top instead of many disclaimers.
  5. Side-by-side comparison of universities.
  6. Practical information: cost of living, housing, grants, deadlines.
  7. One language throughout, or an EL/EN switch.
- **What they liked:** Real data (94 AUEB courses with source links); the ready-made coordinator email; a clean design that works on mobile; tests, lint and README.

## Team 4: ΨΩΜΑΔΕΛΛΗΣ ΓΕΩΡΓΙΟΣ - ΑΛΕΞΑΝΔΡΟΣ

To be completed after the interview.

- **Who is it for?**
- **What did you try first?**
- **Where did you hesitate or get stuck?**
- **What should be added?**
- **What they liked:**

## Team 5: ΖΟΡΜΠΑΣ ΙΩΑΝΝΗΣ

To be completed after the interview.

- **Who is it for?**
- **What did you try first?**
- **Where did you hesitate or get stuck?**
- **What should be added?**
- **What they liked:**

## Changes made in V2 and why

Every suggestion except support for other departments was implemented; the most-requested one, side-by-side comparison, came from all three teams.

| Feedback | Teams | Change in V2 | Why |
| --- | --- | --- | --- |
| Side-by-side comparison of universities | 1, 2, 3 | Tick **Compare** on up to 3 universities to see them in one table (location, matching courses, grant, living costs, verified match). | Requested by every team; choosing a destination is a comparison, and opening each university separately was slow. |
| Ranking made no sense (0% above 50%) | 3 | Universities are ranked by verified Academic Match when it is above 0, otherwise by Potential Match Coverage, then alphabetically. | A wrong order undermines trust in every other result; the reviewer’s proposed fallback uses data the app already had. |
| Users started in Explore, not Profile | 2, 3 | A 3-step guide on the home page (choose courses → see matches → Learning Agreement) and a “Start here” prompt on Matches when no courses are selected. | The app only works once courses are chosen, so the first screen must say so. |
| No clear answer to “where should I go?” | 3 | Each university card says “X of your Y courses have a possible match here” and lists which courses match. Matching now also uses the official English AUEB course titles, so Greek AUEB courses can be matched with English host courses. | Gives a direct, understandable answer per university, even where verified course data is missing. |
| Practical information | 2, 3 | Each university page has a Practical information section: Erasmus+ grant (IKY 2026 rates), a monthly cost breakdown (rent, food, transport, utilities), housing, deadlines and the AUEB application window, all linked to official sources. | Cost and housing weigh as much as courses when choosing a destination. Figures that could not be found are shown as missing, never estimated. |
| Too many disclaimers | 3 | One “These are suggestions, not approvals” banner with expandable details replaces six repeated notices. | The warnings still matter, but once is enough; the results are now visible. |
| Mixed Greek and English | 3 | A full Greek / English switch (ΕΛ / EN). Course names appear in Greek or in their official English form. | Reviewers asked for one language or a switch; a switch serves both Greek and international users. |
| Save favourites | 1 | Saved universities persist in the browser and can be saved directly from Matches. | A shortlist is how students narrow down options. |
| Export the plan to PDF | 2 | **Download plan (PDF)** creates a one-page plan with student details, chosen courses and shortlisted universities. | Students need something concrete to bring to the Erasmus coordinator. |
| Profile form problems | 3 | Errors appear next to the field that needs fixing; the language shown in the picker is saved even without pressing “Add language”. | Both were usability bugs that blocked saving the profile. |
| Confusing “18 confirmed / 30 ECTS” | 3 | Shown only after courses are selected, and it names the university it refers to. | A number with no context is misleading. |
| Semester tabs scrolled sideways | 3 | Tabs wrap onto a second row. | Hidden tabs were easy to miss. |
| Not clear the app is only for Marketing & Communication | 3 | The home page and Profile state that the app covers the Department of Marketing & Communication only. | Students of other departments should know immediately whether the app is for them. |

V2 also added course lists for WU Vienna and the University of Latvia, which had no course data in V1, so all six partner universities now show possible matches. The live V2 app is at [erasmusmatch-aueb.vercel.app](https://erasmusmatch-aueb.vercel.app).

## Suggestions not followed, or followed only in part

- **Support for other AUEB departments (Team 2): not followed.** Each department needs its own official course catalogue and its own list of partner universities, which the app does not have. Adding them is mainly a data-collection task outside this prototype’s scope. Instead, the app now states clearly that it is for Marketing & Communication students (Team 3’s related point).
- **A verified Academic Match score everywhere (Team 3): followed in part.** A verified score needs full, official course descriptions from both AUEB and the host university, and AUEB publishes its descriptions only in Greek. Rather than show invented scores, V2 answers the same question with the possible-match count per university and the corrected ranking. The strict score still shows “Not yet scoreable” until verified course data exists.
- **One language throughout (Team 3): followed, with two gaps.** AUEB course descriptions stay in Greek because that is the only official version, and the detailed technical notes under “Why this university?” remain in English in the Greek interface. 18 of the 94 English course names are translations, because those courses do not appear on AUEB’s English curriculum page.

## Conclusion

The three teams agreed the app solves a real, time-consuming problem, and their main criticism was that V1 did not give a clear answer to “where should I go?”. V2 addresses this with a working ranking, a per-university match count, a first-use guide and side-by-side comparison, and adds the practical information, language switch, saved list and PDF export they asked for. The remaining gaps are data, not features: verified course descriptions and other departments’ catalogues.
