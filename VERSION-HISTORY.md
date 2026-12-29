# Home Visit MA Note Builder versions

## v9.9.7 (December 29, 2026)

Visitor analytics report the address the page is on instead of a fixed one, and count visits from a link labeled with `utm_source`. Everything else in the query string, the form, saved visits and notes stay out of analytics.

## v9.9.6 (December 29, 2026)

The page checks which site it is running from. On the live site nothing changes and the check sends nothing. It never reads the form, saved visits or notes.

## v9.9.5 (December 28, 2026)

A positive rapid flu result removes the missing COVID lab reminder from Tests, Still to do and Copy review. Changing or clearing that flu result restores the usual check. The COVID result and any labs already entered stay in the note.

## v9.9.4 (December 28, 2026)

A dismissible birthday reminder shows the age the patient turns today when you enter their DOB or reopen their form.

## v9.9.3 (December 25, 2026)

A positive rapid COVID no longer asks you to confirm that the clinician requested a 4plex or RPP, since the panel still checks for flu and RSV. A COVID PCR sent with a positive rapid COVID still asks, and a positive rapid flu still asks about a 4plex or RPP as before.

## v9.9.2 (December 15, 2026)

In Office, the Completed checkbox sits below the send-out lab details and above the rapid results.

## v9.9.1 (December 14, 2026)

Copy results combines the finished rapid tests in one Teams update per visit, with the patient's name alone on the first line. Results still save immediately.

## v9.9.0 (December 14, 2026)

When a test marked running in the copied Teams message finishes, Copy result copies the test name and result, including the selected flu type. Each rapid test has its own update. Results save right away in Patients Seen and Office even when you skip copying. The same-patient question stays off for test results and still appears for other message edits. Office keeps its existing lab follow-up status and lists results for visits without labs separately.

## v9.8.1: Office stays on the next patient, and the change list folds while typing (December 12, 2026)

In Office, checking Completed no longer scrolls the page down to that patient in Completed. The next patient in the list moves up into its place, ready to check. After a copied visit is changed, the list of changes beside Copy folds to one line while a box in the form is being typed in, so the Teams message keeps its room above the keyboard. It opens again once typing stops, and a tap on the line opens it at any time.

## v9.8.0 (December 12, 2026)

- Tap a copy warning to fix that field and return to review.
- Zero total height stays out of the message. Correct it or select a reason.
- The current patient is highlighted, with name and DOB above the form and name on Copy.
- Sections opens shortcuts and a way back to the previous field.
- Running rapid tests keep individual start times. You can edit the start time or supply one for an older visit.
- The copy controls show which lines changed since the last copy.

## v9.7.5: The age shows as soon as a two-digit year is typed (December 11, 2026)

Typing 03/14/89 in DOB now shows the age right away, before the box is left, just as typing 03/14/1989 does. The under-2 strep notes, Still to do and the Teams message take the two-digit year at the same moment, using the v9.7.4 rule (the latest such year that is not in the future), and so does Policy holder DOB in the message. The box itself still changes to 03/14/1989 only once it is left or Copy is tapped. While a four-digit year is being typed, the age for the first two digits (2019 for 19) shows until the last two digits are in.

Validation: `qa/ease-of-use-checks.cjs` adds a browser check that types a two-digit year and, with the cursor still in the box, finds the age, the hidden under-2 strep note, the full year in the message and no DOB line in Still to do. It fails on v9.7.4.

## v9.7.4: Two-digit years in date boxes (December 11, 2026)

DOB, Policy holder DOB and the DOB in the Office's Edit saved entry take a two-digit year: 03/14/24 becomes 03/14/2024 once the box is left (Next, another box, or Save changes), or when Copy is tapped while the cursor is still in the box. A two-digit year means the latest such year that is not in the future, so 85 is 1985 and, in December 2026, 12/25/26 is 12/25/1926. Nothing changes while typing, so a four-digit year can still be typed in full, and a date that is not real in either century, like 02/29/25, stays as typed for the usual check.

Validation: `qa/ease-of-use-checks.cjs` adds a unit check of the rule on a fixed day and two browser checks (both form boxes, the Next key, Copy with the cursor still in the box, and the Office edit sheet). The Copy check fails without the change to Copy.

## v9.7.3: No Posted the message tick, and no Xofluza for a nursing or pregnant patient (December 10, 2026)

The Checklist's "Posted the message with the insurance pic" tick is gone, along with its copy under Copy message, so after a copy the When you post card shows only when there is someone to tag or a script picture to post. Forms saved on the device lose the tick once; the other ticks stay.

Flu treatment preference hides Xofluza while Nursing / pregnant is Yes (Nursing, Pregnant or Both, or before Which? is answered), since CDC does not recommend baloxavir during pregnancy or while breastfeeding. Tamiflu, Discuss with clinician and Declined stay. If Xofluza was picked before the patient was marked nursing or pregnant, the answer is kept but left out of the Teams message, Patients Seen and the shift PDF, and Still to do and Copy say "Flu treatment preference: Xofluza is not offered while the patient is nursing or pregnant. Pick another option." Marking No or N/A brings Xofluza back. The arrow keys skip a hidden option. Forms saved on the device get the rule once. A choice field can now hide an option while a condition holds (`hideOpts`).

Validation: `qa/guideline-checks.cjs` adds two Xofluza checks (each Which? answer, an earlier Xofluza answer, Still to do, Copy, the arrow keys, a positive flu row and a saved form). `qa/ease-of-use-checks.cjs` checks that the tick is gone from Checklist and from under Copy, also on a saved form, and its When you post check now uses the Added patient tag. Checks that used the removed tick now use LABEL EVERYTHING.

## v9.7.2: Antibiotic shortcuts under both boxes (December 9, 2026)

Which antibiotic? and When? still share a row, and the antibiotic shortcuts now run across the full width under both boxes instead of only under Which antibiotic?, so on an iPad held upright the list takes 3 or 4 rows instead of 6 to 9. On a phone, where the boxes stack, the shortcuts sit right under Which antibiotic?, before When?. A saved form gets the new arrangement by itself, as long as When? still follows Which antibiotic? and both show under the same condition.

Validation: `antibiotic-checks.cjs` adds a layout check at 768, 820 and 1280 px (both boxes on one row, shortcuts below both and using the space under When?) and at 320 and 390 px (shortcuts between the two boxes), and finds the shortcuts by `.chip[data-for="abx_name"]`.

## v9.7.1: Five more antibiotic shortcuts, with other common names (December 9, 2026)

Which antibiotic? gains Augmentin, Cefdinir, Doxycycline, Bactrim and Clindamycin after Amoxicillin, Penicillin V, Cephalexin and Zpack. When families often call an antibiotic by other names, its button shows them in small letters under its own name: Amoxil, Keflex, Azithromycin and Zithromax (under Zpack), Amoxicillin-clavulanate (under Augmentin), Omnicef, Doxy, Septra and Sulfa (under Bactrim), and Cleocin. Penicillin V has none. The note gets the button's own name, and VoiceOver reads both, as in Cephalexin (Keflex). Forms saved on the device gain the five new buttons after their own and the other names under matching buttons. A button removed or renamed on the device before the update stays that way, and the form records the update so later changes are kept.

Validation: `antibiotic-checks.cjs` checks the nine buttons in order, their other names and spoken labels, and a saved form before and after the update.

## v9.7.0: A Still to do list, a shorter Patients Seen, same-house shortcuts, and a reload that restores by itself (December 9, 2026)

Under Copy message, a Still to do card lists what Copy would ask about and updates as you type: a missing DOB or vital, a result, type or awareness not marked, a missing detail such as what the exposure was, a rapid test without a matching lab, and an unticked insurance card picture. Each line is a button that jumps to its box: a test line goes to its first unanswered choice, a lab warning to Labs collected/sent. A missing vital reads not entered here; Copy still offers Unable to obtain and Pt refused. The card hides when nothing is left and while the copied message is unchanged. When the keyboard leaves the panel short, the Teams message keeps its smallest readable size and the buttons stay in view: Still to do and When you post continue below the buttons inside the panel's own scroll. When there is only room for the message and its buttons (a visible height under 430 px), the tag line, Still to do and When you post wait until the keyboard closes.

Patients Seen shows one short row per visit: the name, then DOB, age, house and the time seen (with the date for an earlier day), and tags for Copied, Not copied or Changes not copied, positive rapid tests, tests still running, labs collected/sent and the Office follow-up state. The line above the list counts the patients and what is still open: not copied, changed since copying, Office not done and tests running. Search and Open visit work as before. On a phone, Open visit sits under the name.

A patient whose housemate already has answers gets a Same house as NAME card at the top of the Form, offering the last name, pharmacy, policy holder DOB (a valid date or N/A) and, when a housemate's rapid strep, flu or COVID is positive, Exposure: Yes, to that test. Nothing fills in until an offer or Fill all is tapped. An offer appears only while its box is empty, the last name only while the name is empty or a single first name, and a copied visit gets none. The last name follows the housemate's style: Cohen, with the cursor after the comma, or Sample with the cursor before it. Hide puts the current offers away for that patient, also after a reload, while a later new offer, such as another positive test, still shows.

When the app reloads and the saved shift is from the same day, the iPad's reload after the camera or Teams included, the shift comes back without the Restore question. The patient edited last returns to the last box typed in, on the Form or Checklist tab that was showing, collapsed patients stay collapsed, and the status line says Restored your shift as saved at the time of the last save. The question still appears for a shift from an earlier day, with Review and clear shift first, for two different saved copies, when another window of the app has the shift open, and in a browser that cannot reach its other windows. Each patient's saved copy now records when it was last edited.

Validation adds `qa/ease-of-use-two-checks.cjs` with 7 browser checks for the Still to do list, its jumps and the panel with the keyboard open, the Patients Seen rows, counts and phone layout, the same-house offers, Fill all and Hide, and the same-day restore beside a second window that still asks. Existing checks restore through a shared `restoreShift` fixture that presses Restore only when the question shows. Checks about the question itself, such as Start fresh, a waiting question or a broken saved layout, open the app without BroadcastChannel through `askBeforeRestoring`. The source checks' patient doubles gain the new patient functions.

## v9.6.0: Typo catcher for vitals, a Copied sign that stays, and a shorter iPad form (December 9, 2026)

Temp, O2, HR and Weight point out a number outside the expected range once the box is left: 93 to 108 °F or 34 to 42.5 °C (a temperature without a unit may be either), O2 70 to 100%, HR 30 to 250, and Weight 1 to 600 lb or 0.5 to 270 kg. When a slipped decimal point explains the entry and gives a common reading, a button offers the fix, such as Use 98.6 for 986, Use 96 for an HR of 960 or Use 62 for a weight of 6200; otherwise the warning asks to check the number. A new warning waits until the box is left, so it does not flash while a number is typed. Nothing typed changes by itself, entries with other units such as ounces are not checked, and the Copy review lists any warning still showing.

The DOB label shows the age: whole years from 2, months under 2, and weeks or days for a newborn. The No strep under 2 yrs hint in Tests and the Checklist note hide once the DOB shows the patient is 2 or older, and still show while the DOB is missing. Nursing / pregnant is never answered automatically.

After a copy, Copy message reads ✓ Copied at the time of the copy until the note changes, then Copy again (changed) in the warning color; its spoken label names the patient. A When you post in Teams card under the message repeats the Checklist's When you post ticks that apply to the visit. Ticking either place ticks both, and the reminder line above the message is hidden while the card shows.

From 760 to 1040 px wide, the iPad portrait layout, the form uses six columns: Patient and DOB share a row, Temp, O2 and HR share a row, and other short answers pair up. The header is one line shorter, the patient's own tab is called Form instead of a second Visit, and the lab reference note under Labs collected/sent folds under Which lab to send. Positive, Negative and running are at least 48 px tall and 100 px wide with more space between them, and other choice buttons are at least 40 px tall. The BP and Weight hints are shorter so they fit their half-width boxes (If asked or needed, Weight in lb); saved forms that still have the earlier default hints get the new ones, and hints edited on the device stay. Text boxes show Next on the iPad keyboard: Return moves to the next box on screen, skipping hidden ones, and still starts a new line in notes boxes.

Houses are named after their first named patient's family name: the part before a comma, otherwise the last word, skipping Jr, Sr, II, III and IV, as in House 2 · Cohen. The name also heads each house in Patients today and the Clear shift review. New house appears once per screen, under the Teams message or in the phone bar, and moves to the house tools only while every patient in the house is folded; the New house button at the bottom of each patient is gone. New house opens the new house with the cursor in Patient name. Add another patient still waits for a tap on a field, as since v8.15. Collapse all and Expand all appear only when the house has more than one patient.

Clear shift moved from the always-visible bar into Patients Seen, beside Save shift summary PDF; a confirmed clear returns to Visit. The Open original v8.7 and Open previous v8.8 links were removed from the header; the files themselves remain. The vitals review button says Copy anyway, like the other review, and the rapid-test warning says no matching lab in Labs collected/sent instead of overnight lab.

Validation adds `qa/ease-of-use-checks.cjs` with 2 source checks and 8 browser checks for the typo catcher, the age and under-2 notes, the Copied button and post ticks, the Next key, house names and New house focus, Clear shift in Patients Seen, the iPad layout at 768 to 834 px and the hint update for saved forms. Existing checks open Patients Seen before pressing Clear shift and press whichever New house button is showing. The iPad keyboard (the Next key and the keyboard opening after New house) and Safari remain outside automated coverage.

## v9.5.0: Complete shift PDF, a Patients Seen save button, and a question before clearing an unsaved shift (December 8, 2026)

The shift summary PDF now lists every answer entered for each visit. It reads each visit with its own form and the Teams message's rules, so an answer that no longer applies is never printed: an antibiotic name stays out after Recent antibiotics is changed back to No, and the same holds for exposure details, nursing/pregnant details and Checklist ticks. Newly included are the Correction, exposure, nursing/pregnant, why a vital was not taken, pharmacy, pill or liquid, flu treatment preference, Tamiflu form, blood work reason, policy holder DOB, the insurance card photo, Checklist ticks, the Office follow-up state and answers kept from an earlier form. Weight prints in lb and height in feet and inches. A DOB or measurement the message cannot use is printed as typed and marked.

Pages after the first repeat the patient's name and DOB while a visit continues, and every page is numbered Page X of N. Blank lines in notes are kept. Each page carries an invisible text layer over its picture, so the PDF can be searched and copied from; characters outside the standard PDF fonts, such as Chinese or emoji, appear only in the picture. Pages are drawn at 216 dpi instead of 144.

The title, date line and file name come from the days the visits were seen, never the day the PDF is saved. Visits from one day give Daily patient summary, the full date and `Patient-summary-YYYY-MM-DD.pdf`. Visits from more than one day give a date range and `Patient-summary-YYYY-MM-DD-to-YYYY-MM-DD.pdf`, and each visit time includes its day.

Patients Seen has its own Save shift summary PDF button, away from Clear everything. When the shift has visits that are not in a saved PDF, Clear everything first asks Clear without saving a PDF?, with Save PDF first, Go back (focused) and Clear without saving. A PDF counts as saved when the share sheet finishes or when its backup Open / download link is used; a canceled share does not count. Changing any visit, message or Office state after saving asks again and says the PDF is missing the latest changes. The device keeps only a fingerprint of the last saved contents, under `hvnb_current_shift_pdf`, so the answer stays right after the app reopens, and clearing the shift removes it. In the Home Screen app, a share sheet that fails to open asks to try again instead of offering a download link, because downloads there can get stuck (WebKit bug 290847).

Regression checks gain a `deploy` job that publishes the site from `main` only after every other job passes. It takes effect once Settings > Pages > Source is GitHub Actions; until then GitHub keeps publishing straight from the branch and the run shows a warning. Runs on `main` are no longer canceled by a newer push.

Validation adds `qa/shift-pdf-checks.cjs` with 7 browser checks that read the shared file, and 2 source checks for visit records and the clear question. Existing checks that clear a shift answer the new question. The real iPad share sheet, Save to Files and printing remain outside automated coverage.

## v9.4.2 — Shift PDF export fix (December 1, 2026)

The Clear shift screen can now reach the PDF generator and its time formatter. Previously, saving a shift with patient visits stopped at “The PDF could not be prepared” before it could offer the file.

## v9.4.1: Daily patient summary PDF (November 27, 2026)

The Clear shift review offers Save shift summary PDF for all Patients Seen visits, including archived visits and visits from earlier houses. The file is generated on-device, dated from the shift's visits and paginated. It opens the device's file share sheet when supported, otherwise offers a PDF download. Canceling the share or an export failure leaves the shift unchanged. Clearing remains a separate explicit confirmation.

## v9.4.0: Shortcuts ask before replacing answers, and shifts are easier to end (November 24, 2026)

A one-tap shortcut that fills a field, such as NKDA, None, N/A or a duration, used to replace whatever the field held. It now asks first when that would discard an answer that was typed or built from other choices: the prompt shows the entered text and offers Keep what is entered or Replace. Empty fields, the shortcut’s own value, and switching between one-tap values of the same field change without a prompt, and shortcuts that add to a list never ask. On a copied visit, confirming a replacement is followed by the usual same-patient question, and undoing it restores the typed answer.

The Clear shift review now lists Office patients that are still Incomplete as one entry with their names and a link to the Incomplete list. Before, a shift with unfinished Office work could report nothing to review, and Clear everything removed those entries.

A shift never ends by itself. When the saved shift was last saved on an earlier calendar day and at least four hours ago, the app offers Review and clear shift. After reopening, it is the first choice in the saved-shift prompt, ahead of Restore and Start fresh. With only earlier Patients Seen visits and a blank form, or on a page that stayed open and is used again, it appears as its own prompt with Keep this shift. It is offered at most once a day, never over another dialog, and never from a window whose saved shift another window has changed. The four-hour gap keeps a shift that runs past midnight uninterrupted. Nothing is cleared until Clear everything is confirmed in the review, and saved shifts of any age can still be restored.

Office entries no longer each store a copy of the form layout, which was about 11,800 of the 14,000 characters in every entry. Each distinct layout is stored once under `hvnb_current_office_layouts` and entries name it. The layout is written before the list, so a stored entry always has its layout; a failed layout write fails that Office save and is retried with it, and the recovery copy carries the layouts its unsaved entries name. A lost layout copy falls back to the current form instead of hiding the visit. Entries saved by earlier versions keep their own copy and are converted when the patient is copied again. Clear shift removes the stored layouts with the Office list. In a synthetic 50-patient shift on the test machine, the stored Office list went from about 704,000 to 126,000 characters and the work after pressing Copy from about 1.2 seconds to 0.24.

Release metadata and the offline cache advance together. Validation adds 24 checks across shortcut replacement, shift review, shift age and Office layouts; each new safeguard was removed in turn to confirm that its check fails. Physical iPad behavior remains outside automated coverage.

## v9.3.7 — Delete a canceled patient and record positive-flu medication preferences (November 22, 2026)

Multi-patient houses have a Delete patient button on each patient’s header, including collapsed forms. Confirming deletion of an uncopied visit removes only that patient’s form, checklist and Patients Seen entry. Removing an already copied visit from the house retains its history and Office work. The app preserves the remaining patients and house grouping, transfers pending earlier Office copies, and refuses to delete from a stale or unwritable saved shift. Release metadata and the offline cache advance together.

Selecting a positive rapid flu result shows the existing medication preference choices directly in the test row, including capsule/liquid when Tamiflu is selected. The same saved fields and copied-message output are used; while the result is not positive, the choices remain in Pharmacy for checked rapid flu tests.

## v9.3.6 — Jump to a patient’s last field (November 19, 2026)

Houses with two or more patients show a sticky list of names, on the left on wide screens and below the workspace tabs on smaller screens. Selecting a name expands that patient’s form and returns to their latest filled field in Visit or Checklist. Each patient’s position is saved with their draft.

## v9.3.5 — Rapid and lab warnings, safer copying and shift clearing (November 17, 2026)

The Tests section and Copy review flag a matching lab alongside a positive rapid and a negative or unmarked rapid without a matching lab. The clinician exception applies to the actual lab order. Patient awareness is recorded separately for each positive result. Running rapid results get a follow-up indicator in Patients Seen and the Clear shift review.

Stale windows cannot clear a newer saved shift or overwrite its visit-linked Office records. Clear shift removes migrated legacy drafts and Office entries as well. The Copy by hand option uses the same review as Copy message and records the copy when confirmed. Invalid temperatures, weights, and patient DOBs are flagged in review and omitted from the message until corrected. The offline cache advances with the release.

## v9.3.4 — Weight units in messages (November 9, 2026)

Numeric weights now include `lb` in the message preview and copied message, including measurements entered from the Copy popup. Decimal weights are preserved, and entries that already include units are unchanged. Release metadata and the offline cache advance together.

## v9.3.3 — New house beside the message and bottom-edge scrolling (November 6, 2026)

The Teams message controls now include New house, using the same action as the existing top button. It stays with the sticky preview on tablets and desktops. Phones have one fixed New house button at the bottom of Visit, including while scrolling or opening the keyboard; page padding keeps the last controls reachable. The phone button is hidden in Patients Seen and Office. Earlier houses, visit answers, and checklists remain available.

The root page disables vertical overscroll bounce so pulling past the bottom does not push the sticky workspace navigation upward. Normal scrolling and the existing responsive navigation offsets remain. Release metadata and the offline cache advance together. Browser regressions cover the buttons, house preservation, keyboard layout, and navigation at and beyond the bottom; physical Safari bounce still requires device verification.

## v9.3.2 — inches-only height and measurements in the Copy popup (November 5, 2026)

Leaving Feet blank accepts total inches and converts them to feet and inches in the message and, after leaving the Inches field, in the form. Fractional inches are preserved. The existing two-field height entry remains available.

The missing-vitals Copy popup now offers Enter measurement alongside Unable to obtain and Pt refused. Enter temperature, weight, or height directly there, including total inches for height. Copying updates the visit fields and copied message; Go back discards popup edits. Measurements can be combined with reasons for other missing vitals. Incomplete measurements stay in the popup for correction. Release metadata and the offline cache advance together.

## v9.3.1 — copy-time vital review (November 5, 2026)

Unavailable/refused reason controls move out of the Visit form and into a popup shown when Copy is pressed with missing or incomplete temperature, height, or weight. Each missing vital offers Unable to obtain with an optional explanation or Pt refused. Copy message records the selected reasons; Copy anyways allows copying without reasons for the remaining missing vitals. Canceling does not change saved answers, and previous reasons remain editable in the popup.

Flu-treatment preference is shown and included in the message only when Rapid flu is checked. Tamiflu capsule/liquid preference also requires Tamiflu to be selected. Hidden selections remain saved. Existing visits retain their previous reason text. Release metadata and offline cache advance together.

## v9.3.0 — NJ visit guidelines (November 5, 2026)

Temperature, height, and weight now have missing-measurement reminders for every patient, with a place to record why a measurement was unavailable or refused. Copying remains available after review. Height supports measured or patient-reported values, and BP wording allows collection when requested or warranted. Flu-treatment preference joins Pharmacy, with capsule/liquid preference shown only for Tamiflu and included in the message when relevant.

The app calls sent specimens "Labs collected/sent" instead of "Overnights." UA, stool culture, and GPP choices join the existing shortcuts, with nearby strep PCR/culture and 4plex/RPP reference. Positive rapid tests paired with their corresponding lab tests prompt a reminder with a clinician-requested exception; entered orders remain intact. Urine collection distinguishes suspected UTI from urine accompanying bloodwork, and suspected UTI has optional patient checks for dipstick, posted photo, UA, UC, labeled cup, and culture tube.

Saved forms receive the new fields and labels while preserving entered answers, custom fields, checked items, lab orders, and running rapid-test results. Added `qa/guideline-checks.cjs` for the new visit workflow. Release metadata, package version, and offline cache advance together.

## v9.2.4 — running rapid tests (November 3, 2026)

Each rapid-test result has a `running` option for copying a visit while the test is still in progress. The message uses `running`, and saved visits retain the selection when reopened. Switching from a positive flu result clears its type; running tests do not trigger positive-result awareness or provider-tagging prompts. Positive and Negative remain available for entering the final result. Release metadata and offline cache advance together.

## v9.2.3 — Office completion lists (November 1, 2026)

Each saved Office patient has a Completed checkbox. Checking it moves the full card into Completed; unchecking returns it to Incomplete. Both sections stay visible on the Office page with counts, jump shortcuts, and explicit status labels. Empty sections explain that there are no patients in that list. The shared Office reference remains below both lists.

Completion is saved with the existing Office record and preserved when editing or copying the visit again. Toggling it changes only that status, retaining all saved test details, complete visit snapshots, and checklist answers. Existing records start incomplete. Moving a card preserves focus on its checkbox and announces the change. The existing storage recovery, retry, and cross-tab merge behavior also covers completion updates. Release metadata and offline cache advance together.

## v9.2.2 — preserve visit answers across Office, Undo, and shift review (October 28, 2026)

Opening a visit from Office now uses its latest saved answers from Patients Seen before falling back to the last copied snapshot. Undoing a cleared patient reuses a visit that has already been reopened, preserving newer edits and preventing duplicate visit identities. Choosing to undo an edit and add a patient keeps keyboard focus on the new patient.

Clear shift reviews archived visits for uncopied messages and changes after copying, using each visit's saved form definition. Checklist-only activity remains optional and does not create unfinished-message warnings. Archived review items reopen the complete visit. Saving uses patient IDs directly instead of cloning complete snapshots just to identify active visits.

Added deterministic and local-browser regressions for these interactions. The standard test runner now includes the existing printing browser suite. Release metadata, package version, and offline cache advance together.

## v9.2.1 — sticky Visit navigation (October 28, 2026)

Renamed the main Patients tab to Visit and kept Visit, Patients Seen, and Office visible while scrolling. Removed the duplicate Office shortcut inside each patient, leaving Visit and Checklist. The navigation height adjusts for narrow screens and saved-draft warnings, keeping patient tabs, the desktop message preview, and scrolled-to fields below it. Dialogs preserve a field selected immediately after opening instead of letting delayed autofocus move typing to another field. Advanced the app version and offline cache together.

## v9.2.0 — Patients Seen and height in vitals (October 27, 2026)

Added Patients Seen as its own workspace section, separate from the current house's forms and Office overnight tests. All entered visits appear automatically, including patients without tests and messages not yet copied. Search by name or DOB and open the full visit. Clearing a patient or choosing Start fresh keeps their entered answers and checklist in this shift's history. Visit identities prevent unrelated patients with the same name and DOB from being combined. Clear shift removes this history along with forms, recovery copies, and Office entries; visits are not automatically discarded at midnight.

History uses the existing durable shift storage, recovery copies, storage-failure warnings, and conflicting-window protection. Existing full Office snapshots are included when their original form is unavailable. No patient data is uploaded. Previously discarded visits without any saved full copy remain unavailable.

Added paired Feet and Inches inputs to Vitals. Typing one digit in Feet moves focus to that patient's Inches box. Complete heights join the message as `Height: 5 ft 10 in`; blank height is omitted, and incomplete or invalid heights are reviewed before copying. Older saved forms gain the fields without replacing entered answers. Release metadata, package version, and the offline cache advance together to v9.2.0.

## v9.1.2 — persistent browser visits and complete Office saves (October 27, 2026)

Ordinary browser tabs now save the complete shift persistently on this device, using the same recovery as the installed Home Screen app. Reopening restores patient answers, houses, checklists, copied-message history, and pending Office work without the former eight-hour cutoff. Legacy tab drafts migrate when restored. Storage-read failures preserve the saved copies, failed persistent writes show a warning, and older windows cannot overwrite a newer saved shift.

Copying a message with overnight tests saves a complete visit copy with its Office entry. Open visit page opens the existing linked patient or restores that saved copy after Start fresh or Clear this patient, retaining its original identity, house, layout, answers, and copied-message history. Pending Office retries keep the exact copied snapshot even after later edits. Different saved form layouts survive subsequent reopening. Office-only edits stay separate from the saved visit answers; copying the visit again updates its saved copy.

Older Office entries without complete visit copies remain editable and explain why the full visit is unavailable. Start fresh and Clear this patient retain Office entries and their saved copies; Clear shift removes the forms, recovery copies, and Office records for that shift. Browser-data removal still erases local information. Release metadata, package version, and the offline cache advance to v9.1.2.

Validation: 22 deterministic reliability checks, 11 printing-controller checks, and 178 browser cases passed across full and targeted runs. Coverage includes regular-tab and installed recovery, three-day-old visits, exact copied snapshots through pending saves and Undo, mixed legacy layouts, conflicting windows, storage failures, and clearing every recovery copy. A disposable Chrome profile retained a previously saved complete visit and Office entry after forced shutdown and restart. The header and archived Office editor were visually checked at 320px. Physical iPhone/iPad Safari remains outside automated coverage.

## v9.1.1 — printing browser tracking and access refresh (October 26, 2026)

Office tools shows a short Device code from a random UUID stored only for printing access. Status checks and PIN submissions send the same identifier so the owner can identify a browser when granting extra attempts. The network limit remains enforced by the backend. Blocked browser storage uses an in-memory identifier, and browsers without secure UUID generation retain the original access calls.

During cooldown, the open, visible Office tools panel refreshes server status every 15 seconds to pick up owner changes. Check printing access also refreshes it manually. Closing tools, leaving Office, hiding the page, or submitting a PIN stops polling; returning checks access again. Status responses cannot override newer submissions, and no PIN is automatically retried. Release metadata and the offline cache advance to v9.1.1.

Validation: 21 reliability checks and 11 deterministic printing-controller checks passed without browser automation. Coverage includes identifier persistence, blocked storage, crypto fallbacks, matching GET/POST identity, owner-reset polling, temporary network failures, manual refresh, stale requests, page visibility/navigation, and preserving the browser identifier when clearing a shift. The existing browser regression request assertions also include the identifier.

## v9.1.0 — server-verified printing PIN and owner settings (October 26, 2026)

Office tools opens the printing PIN prompt. Instructions are delivered by the Sites backend only after server verification; the public app no longer contains the encrypted instructions or local decryption code. The existing printing PIN is retained initially. Two failed attempts cause a server-enforced 15-minute cooldown. PIN entry keeps ten stars and replaces them one at a time with visible digits.

The owner-only PIN settings page requires the authorized ChatGPT account and changes the printing PIN immediately. The current PIN is never displayed, and changing it preserves active cooldowns. Printing instructions require an internet connection; patient workflows and offline app storage remain browser-local. Release metadata, package version, and the offline cache advance to v9.1.0.

Validation: all 21 reliability checks, 18 existing Office browser checks, seven server-backed printing checks, 23 backend/admin checks, and seven owner-settings browser checks passed. Local database integration verified that an owner PIN update rejects the old PIN and accepts the new one, then restores the synthetic test setting. Public-source scans found no protected credentials or instruction payload.

## v9.0.9 — replace PIN stars one at a time (October 26, 2026)

The printing PIN field starts with ten stars. Each entered digit replaces one star while remaining visible; deleting digits restores the corresponding stars. Submission and Lock instructions restore all ten stars when clearing the entered PIN. The existing printing PIN and ten-digit input limit remain. Release metadata, package version, and the offline cache advance to v9.0.9.

Validation: all 21 reliability checks and five printing-gate browser checks passed. Checks cover individual star replacement, Backspace/clearing, ten-digit entry, failed-attempt and Lock resets, existing-PIN unlocking, and phone alignment. A cropped phone screenshot confirmed visible digits with trailing stars.

## v9.0.8 — ten-digit printing PIN entry (October 26, 2026)

The empty printing PIN field shows ten star placeholders and accepts up to ten digits. Entered digits are visible, and the existing printing PIN still unlocks the same encrypted instructions. The entered PIN is cleared after submission and is never saved in browser storage. Validation messages no longer specify a four-digit length. Release metadata, package version, and the offline cache advance to v9.0.8.

Validation: all 21 reliability checks and five printing-gate browser checks passed, including ten-star placeholders, visible entry, the ten-digit typing limit, existing-PIN unlocking, locking/reload, and phone layouts.

## v9.0.7 — printing contact name (October 26, 2026)

The protected printing instructions now end with “If you have any issues accessing the account or locating the file, please contact Yaakov Bryks.” The same printing PIN unlocks the instructions. Release metadata, package version, and the offline cache advance to v9.0.7.

Validation: all 21 reliability checks and four printing-gate browser checks passed, including the updated contact sentence after unlocking.

## v9.0.6 — Lakewood Field requisition printing (October 26, 2026)

Added a PIN-protected Office reference card with the office-computer sign-in steps, Microsoft Teams file location, fallback credentials, and contact guidance for printing Lakewood Field requisitions. Only encrypted instructions are included in the public app. Unlocking is temporary; Lock instructions and reopening the app clear the displayed instructions. Release metadata, package version, and the offline cache advance to v9.0.6.

Validation: all 21 deterministic reliability checks, 18 Office browser checks, and four focused printing-gate checks passed. The printing checks cover empty and incorrect PINs, unlocking, no browser-storage changes, locking, reload, keyboard focus, and desktop/320px layouts. A separate check verified exact credential recovery and their absence from the public HTML.

## v9.0.5 — shift review and searchable patient status (October 26, 2026)

Patients today can be searched by name or DOB across every house, including dates typed without separators. Each result shows its DOB, message-copy state, and relevant Office-save state. Filtering leaves the current house and patient forms unchanged.

Clear shift now reviews uncopied messages, changes made after copying, and pending Office saves before the existing destructive confirmation. Each current visit can be opened directly, including visits in another house or previously on Checklist. Pending saves from earlier cleared forms retain the copied patient's name and lead to Office for retry. Cancel and Escape keep the shift intact.

Blank forms and checklist-only activity do not trigger review warnings or affect patient status. Checklist use remains an optional reference. Message and save statuses are derived from existing state and remain current after copying, editing, recovery, and Office updates. Release metadata, package version, and the offline cache advance to v9.0.5.

Validation: 21 deterministic source checks and 11 focused review/search browser cases passed. Existing multi-patient, Office, shift, data lifecycle, and house suites also passed. Coverage includes keyboard and 320px layouts, recovery, pending-save retry, unrelated saved patients, historical copies after clearing a form, and checklist exclusion. Physical mobile keyboards remain outside automated coverage.

## v9.0.4 — exposure shortcuts and one allergy shortcut (October 25, 2026)

Selecting Yes for Exposure reveals Strep, Flu, and COVID shortcuts below the editable exposure details. Multiple shortcuts can be selected together. Selecting No or Unknown hides the shortcuts and excludes the retained exposure details from the message. Medication allergies keeps NKDA and removes the duplicate None shortcut.

Saved forms and recovered draft layouts receive the shortcut updates while retaining custom choices and all entered answers. Release metadata, package version, and the offline cache advance to v9.0.4.

Validation: all 21 existing source checks and three focused output, saved-form, and schema checks passed. Browser checks verified multiple exposure selections, conditional visibility and output for Yes/No/Unknown, retained details when returning to Yes, and the NKDA shortcut.

## v9.0.3 — separate and additional symptom choices (October 25, 2026)

Replaced the combined Nausea/vomiting shortcut with separate Nausea and Vomiting choices, and added Fussy, Not sleeping, and Sinus pain. Previously saved forms and recovered draft layouts gain the new choices while retaining custom shortcuts. Existing entered symptom text, including Nausea/vomiting, remains unchanged.

Release metadata, package version, and the offline cache advance to v9.0.3.

Validation: all 21 existing source checks passed. Focused checks verified separate symptom output, saved-form upgrades, custom-choice retention, and unchanged historical symptom text. Browser checks confirmed the five choices work independently and update the message preview.

## v9.0.2 — open linked visits from Office (October 24, 2026)

The Edit saved entry dialog now includes Open visit page. It locates the original form by its saved Office association, opens the correct house, expands the patient, selects Visit, and focuses the patient heading. Matching survives draft recovery and independent name edits, including patients sharing a name and DOB. Navigation retains the current patient answers and does not recopy or change the saved Office entry.

If the form has been cleared or is not open in this tab, the editor explains that it is unavailable and disables the shortcut. Saving Office details remains available. Navigating with unsaved Office edits first asks for confirmation; Keep editing and Escape preserve the entered values.

Release metadata, package version, and offline cache advance to v9.0.2. Five new browser regressions cover navigation/focus, cross-house identity after recovery, unavailable forms, and both unsaved-edit confirmation paths. Existing legacy-entry, other-tab, and mobile editor checks also cover the shortcut.

## v9.0.1 — preserve checklist work and unread drafts (October 24, 2026)

Choosing “No, undo this edit and add a patient” restores the answers from immediately before the mistaken edit. Checklist work completed after copying, retained hidden history, copied-message status, and the saved Office association remain intact. The guard covers text, choice, checkbox, and nested test-result changes.

An initial session or installed-app draft read failure now leaves both recovery copies untouched. The app shows a Retry warning and waits to open patient forms until the required reads succeed. Repeated failures and page lifecycle events cannot replace or remove the unread draft. Retry offers the existing recovery choices, or opens a blank form when no current draft exists; a shift cleared in another tab is checked before restoring older work.

The displayed version, release metadata, package version, and static cache advance to v9.0.1. Validation adds six source regressions and eight browser regressions for these failures. All 21 deterministic source checks pass locally; the full browser suite runs in CI. Physical Safari/iOS behavior remains outside automated coverage.

## v9 — fixed forms, recovery conflicts, and offline reliability (October 23, 2026)

Installed-app session drafts retain the revision of the device copy they came from. Reloading a stale window cannot replace a different device shift. When both contain different work, recovery offers the device shift or the window's shift; opening the window's shift keeps the device copy and a visible conflict warning. A failed device write can still recover newer session work and retry when its original device copy has not changed. Older drafts remain recoverable.

Removed Edit layout and all runtime section/field editing, layout import/export, and layout reset controls. Form definitions are maintained through source updates. Existing saved custom forms, their conditional fields, and draft form snapshots remain readable without changing their stored answers. Patients, houses, checklists, message copying, and editing saved Office entries remain available.

Recent antibiotics tracks the affirmative option separately from its label so previously saved renamed choices retain detail fields, combined output, and missing-detail warnings. Older saved binary forms with No and a renamed affirmative option gain that meaning; invalid semantic references are rejected.

The service worker falls back to the saved app when a timeout aborts the HTML body after headers. Cache-write failures still permit online opening. Installation requires matching release metadata, and an older worker does not save a different release into its own cache. The static cache is v9; installed top padding remains 32px.

Current regression fixtures now target the current storage namespace while explicit legacy-migration cases retain old keys. A shared portable browser helper, pinned Playwright dependency, grouped runner, and CI workflow make the checks reproducible. Synthetic browser tests block live analytics.

Validation: 15 deterministic source checks pass locally, including the stale-window reload, transient quota retry, legacy recovery, antibiotic customization, release mismatch, slow-body fallback, and cache quota paths. Browser regression validation runs in CI, including fixed-form workflows and compatibility with earlier saved custom forms. Retired editor-only cases are removed or replaced with saved-form fixtures. Physical iPhone/iPad keyboards remain outside automated coverage.

## v8.24 — additional installed-app header spacing (October 21, 2026)

Increased the installed app's top padding from 20px to 32px, moving the header another 12px below the existing safe-area inset. The offline app cache is updated to v8.24.

## v8.23 — small header inset in the installed app (October 21, 2026)

The installed web app adds 6px above the header, on top of its existing safe-area spacing. Installation is detected with the standalone display mode or Apple's standalone flag. The offline app cache is updated to v8.23.

## v8.22 — refined dark-mode palette (October 21, 2026)

Dark mode now pairs layered slate surfaces with soft teal actions, cool off-white text and clearer field outlines. Selected tabs have a teal underline. The Teams message uses a navy surface, while success, warning and danger states use muted green, amber and rose. Browser chrome follows the new background, and the offline app cache is updated to v8.22.

Validation: reviewed phone, tablet and desktop screenshots at 390/810/1280px, including populated forms, the Teams preview, Office and the clear-shift dialog. Checked text and control contrast, saved theme selection, browser theme color and switching appearances. Inline scripts and the service worker passed syntax checks.

## v8.21 — saved dark-mode toggle (October 21, 2026)

A Dark mode button at the top switches the whole app between dark and light appearances, including forms, Office, dialogs and the Teams preview. It follows the device appearance until a choice is made, then remembers that choice on this browser/device and applies it before the page paints. Open tabs stay in sync, and the browser theme color follows the chosen appearance. The toggle still works for the current session if preference storage is unavailable. The offline app cache is updated to v8.21.

Validation: five appearance checks passed for system appearance, saved overrides and reloads, cross-tab synchronization, mobile/desktop dark layouts and Office, and unavailable preference storage. Screenshots were inspected at 320px and 1280px; layouts also fit 390px and 810px. Inline scripts and the service worker passed syntax checks.

## v8.20 — Teams preview beside the form and keyboard-aware sizing (October 21, 2026)

The live Teams message and its copy controls now sit beside each patient's form on tablet and desktop screens (760px and wider), following the current section while scrolling. Narrow phone screens retain a stacked layout. The message stays available when switching to Checklist, and each patient retains a separate preview.

The preview uses the visual viewport's height and offset, including keyboard resize and pan events, to fit the area above the keyboard. Long messages scroll inside the box while the copy controls remain accessible. At the final field, the panel also fits the remaining form area so the bottom of the form cannot push it upward. Closing the keyboard restores the larger preview. The offline app cache is updated to v8.20.

Validation: 33 browser scenarios passed (five message-preview, 11 house-navigation and 17 draft/copy/undo/offline scenarios), plus inline JavaScript and service-worker syntax checks. The new checks cover 768/810/1024/1280px side-by-side layouts, 320/390px phone layouts, exact copied text, separate patient previews, and simulated keyboard resizing/panning at middle and final fields, including keyboard closure. Physical iPad Safari keyboard behavior still requires device verification. The previous deployed source remains in Git commit `39a41a968e7d5c81302c5d24008bb35c495d70e7`.

## v8.19 — Home Screen app settings and durable shift recovery (October 21, 2026)

Added a project-scoped web-app manifest with the name Note Builder, standalone launch mode, light/dark browser theme colors, an Apple Home Screen icon, and opaque 192px/512px app icons. The blue note mark matches the existing favicon. `create-app-icons.py` recreates the PNGs using Pillow; a matching vector copy is `icons/icon.svg`. Offline setup caches only the static HTML, manifest and three PNGs. Static responses are consumed sequentially during installation so uncached requests cannot stall asset installation.

The installed web app saves a recovery copy on this device, including houses, patient inputs, checklists, copied-message state, layouts and pending Office saves. It offers recovery after closing/reopening or a browser restart, including offline opening after initial setup. Installed-app recovery has no eight-hour cutoff; Clear shift removes it and invalidates older copies in other app windows. The recovery prompt includes the saved date and time. Start fresh discards recovered forms while retaining copied Office work.

Ordinary browser tabs keep their existing separate session drafts and eight-hour recovery window. The installed mode is detected using Apple's standalone flag or the standard standalone display-mode query. Durable-save failures remain visible even when the temporary session save succeeds. A stale app window cannot overwrite another window's newer recovery record. Data remains in this browser/app on this device; clearing website data can remove it.

Validation: 15 installed-app cases cover icon dimensions and opacity, project-relative launch/scope URLs, full browser restart with a persistent profile, offline reopening, recovery older than eight hours, pending Office recovery, concurrent windows, failed writes/deletions, Clear shift and Start fresh. Existing shift and draft/offline checks also passed. The existing Office-edit case failed during the concurrent run and passed in isolation without an Office code change. Physical iPad installation, keyboards and Teams switching remain for device testing.

## v8.18 — full-width antibiotics question and one-line output (October 21, 2026)

Recent antibiotics starts on its own full-width row below medication allergies. When Yes is selected, the generated message combines the antibiotic and timing as one line, for example `Recent antibiotics: Amoxicillin, a week ago`. It omits the separate Yes, Recent antibiotic and When taken lines. No continues to produce `Recent antibiotics: No`, and missing details still trigger the existing copy review.

Validation: six antibiotic browser cases passed, including copied text, saved-history recovery, and confirmation that the antibiotics question occupies its own full-width row at 320/390/1280px. Inline JavaScript and the service worker passed syntax checks.

## v8.17 — conditional recent-antibiotic history (October 21, 2026)

Recent antibiotics now offers No and Yes. Yes reveals Which antibiotic? and When? with editable text and shortcuts for Amoxicillin, Penicillin V, Cephalexin and Zpack. The first three are strep treatment options listed in [CDC guidance](https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html); this is not a prescribing-frequency ranking. These controls record reported history and do not select a treatment or dosage.

The extra fields and shortcuts are hidden unless Yes is selected. Selecting No excludes earlier antibiotic details from the generated message while retaining them for subsequent editing. Copy warns about missing antibiotic names or dates when Yes is selected. Selecting Yes or a shortcut does not automatically open a text field.

Saved and imported layouts gain the updated workflow while retaining unrelated customization. Previous No/None entries become No. Other free-text entries are retained under Preserved answers and prefilled into Which antibiotic? when Yes is selected; no positive antibiotic history is inferred from text such as Unknown. Previous dates embedded in free text are retained verbatim rather than parsed or guessed. Draft recovery keeps each patient's choice, drug and dates separate.

Validation: six antibiotic-workflow cases, 11 house cases, seven layout-regression cases and 17 improvement cases passed (41 browser checks), plus JavaScript syntax checks and 320/390/1280px visual inspection. One copy-check expectation initially used the input label rather than the message label; it was corrected and passed. Physical mobile keyboards remain untested.

## v8.16 — additional pharmacy shortcuts (October 21, 2026)

Added Westgate, Maple and Refuah alongside Madison. Older saved or imported layouts gain the three new shortcuts while retaining custom pharmacy choices and entered values. The layout records the preset update so later user edits to the shortcuts are respected.

Validation: all 11 house browser checks passed. A separate disposable-browser check verified all four shortcuts populate the message, older layouts retain custom choices, and later shortcut edits and entered pharmacy details survive reload. Inline scripts and the service worker passed syntax checks.

## v8.15 — wait for a field tap before typing (October 21, 2026)

Adding another patient or reopening a patient scrolls to the form and places focus on its heading. No text field is selected automatically, so the mobile keyboard is not requested until a field is tapped. New house continues to open at the house heading.

Validation: all 11 house browser checks passed, including both Add patient controls, explicit name-field selection, and reopening earlier patients. Inline scripts and the service worker passed syntax checks. Physical mobile keyboard behavior remains untested.

## v8.14 — separate house pages and patient history (October 21, 2026)

**Add patient in this house** keeps additional household members on the current page. **New house** opens a fresh house page and retains all earlier patients. New-house buttons are available above the forms and below each patient's message.

**Patients today** is collapsed by default at the top. Expand it to see every patient grouped by house; choosing a patient opens that house and expands the selected patient. Only the current house's forms are shown. Collapse all and Expand all apply to that house.

Draft recovery retains house membership and the last-opened house, including a blank new house. Existing drafts without house information restore together as House 1. The Office list continues to collect copied overnight tests from all houses. Clear shift removes every house and resets to one blank patient with patient history collapsed.

Validation: 67 browser checks passed using synthetic data (11 house workflow, 11 multi-patient, 17 draft/undo/offline improvement, 15 shift, and 13 Office checks). House cases cover navigation, inserting patients into earlier houses, refresh recovery, legacy/malformed house metadata, pending copies, shared Office, cross-tab clearing, focus/scroll behavior, and 320/390/1280px layouts. Inline scripts and the service worker passed syntax checks. Physical iPhone/iPad Safari remains untested.

The previous deployed source is retained in Git commit `ed098498a4019c6e1adff1bdea348e240f19251b`.

## v8.11 — full code audit and reliability fixes (October 11, 2026)

A fresh review of the complete application found and fixed copy-ordering races, failed-read duplicates, overwritten concurrent Office edits, malformed stored data, invalid layout imports, stale choice/test values after layout changes, ISO DOB conversion, and keyboard/modal/mobile issues. Patient drafts now retain their own validated layout snapshot so another tab's layout changes cannot silently remove unfinished custom-field answers on restore. Pending layout edits are flushed before leaving the page.

The patient workflow remains the same: **Copy message** saves overnight orders, **Office** is a separate view, and **Clear shift** clears the whole shift after confirmation. A copy already in progress temporarily disables other Copy message buttons until it finishes or is canceled.

See `CODE-AUDIT-2026-10-11.md` for reproductions, repairs, verification, and testing limits. New regression suites are `data-audit-checks.cjs`, `layout-audit-checks.cjs`, `browser-audit-checks.cjs`, and `quality-audit-checks.cjs`.

The unchanged v8.10 source is preserved in `backups/before-code-audit-2026-10-11/index.html` and on [codex/backup-before-code-audit-2026-10-11](https://github.com/hgeberg/home-visit-ma-note-builder/tree/codex/backup-before-code-audit-2026-10-11), commit `e999349f1a0f05ad904dc773cf8125649798c91e`.

## v8.10 — separate Office view and end-of-shift clearing (October 11, 2026)

Use the **Patients** and **Office** tabs at the top to switch views. Office contains the saved overnight-test list and its single shared reference checklist; it is hidden while entering patient information. Each patient's Office button opens the same Office view. Copy-only saving is unchanged.

**Clear shift** is available in either view. After confirmation, it removes all patient forms, saved drafts and Office entries and starts one blank patient. Layout settings are retained. Other tabs running this version reset too, and outdated drafts and pending clipboard requests cannot restore cleared records. If browser storage prevents clearing, the app reports the failure and offers a retry rather than claiming all saved information was removed.

The preceding v8.9 source is preserved in `backups/before-shift-clear-2026-10-11/index.html` and on [codex/backup-before-shift-clear-2026-10-11](https://github.com/hgeberg/home-visit-ma-note-builder/tree/codex/backup-before-shift-clear-2026-10-11), commit `91d0a8295b1fe3da95f47b15349462886818abc3`.

## v8.9 — saved overnight tests and one Office reference (October 11, 2026)

Office now appears once, below all patient forms. Each patient's Office button jumps to this shared section. The Visit checklist remains separate for each patient.

Press **Copy message** to save a patient's exact overnight tests, name, DOB and blood-work reason (when entered) to the Office list. Copying again updates the same saved entry. Typing, switching tabs and clearing a form do not save changes to Office. A copied visit with no overnight tests does not create an entry; copying an existing entry with its overnight tests removed removes it from the list.

Patient cards contain the saved test details. One shared **Office checklist — reference** follows the full list. The list stays in this browser across page reloads. Failed saves display a persistent warning and a **Retry save** button; retries merge pending edits with other tabs' saved entries.

Earlier records are retained under **Earlier saved patients**. Their test names were not saved by the older version, so no test names are inferred. Use **Edit saved entry** to supply them, or copy the patient's visit again.

The previous v8.8 page is preserved at `backups/before-office-overnights-2026-10-11/index.html` and on [codex/backup-before-office-overnights-2026-10-11](https://github.com/hgeberg/home-visit-ma-note-builder/tree/codex/backup-before-office-overnights-2026-10-11), commit `7a2d197351740b9144778ad1f9471f85809a17e5`. The original v8.7 link remains available at the top of the app.

## v8.8 — multiple patients on one page (October 11, 2026)

Open `index.html` to use the updated version. Choose **Add another patient** below any patient's message and copy buttons. A blank form appears directly below that patient; previous forms stay editable. There is no application-imposed patient limit. Each patient has separate inputs, test results, checklist, output, copy status and clear button. Layout settings and the Office list remain shared.

Refreshing offers to restore every patient in that browser tab, including incomplete and blank added forms. Existing v8.7 single-patient drafts also restore. Drafts retain the original eight-hour recovery window and browser-local storage behavior. If storage fails, an on-page warning asks you to keep the page open and copy your messages.

## Original v8.7 — preserved before these changes

Use **Open original v8.7** at the top of the updated page, or open `previous-version.html` directly. The link opens a separate tab so it does not replace your current patient forms.

The original HTML was copied without changes. An additional copy is in `backups/before-multi-patient-2026-10-11/index.html`.

GitHub backup branch: [codex/backup-before-multi-patient-2026-10-11](https://github.com/hgeberg/home-visit-ma-note-builder/tree/codex/backup-before-multi-patient-2026-10-11).

Original published commit: `acc42e2cb63fc98d72ac86be0ef3a787acb258ce`.

To restore the original as the main page, replace `index.html` with `previous-version.html`. To restore the hosted site, publish the original backup branch's `index.html` to `main`; keep the newer files/commit available if you want to switch back later.

## Verification

Run `node multi-patient-checks.cjs` for the current browser regression checks. The script uses an isolated browser, synthetic patient data, and a temporary localhost server. It supports `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_CHROME` overrides for other machines.

Run `node office-checks.cjs` for the overnight list, copy-only saving, legacy records, shared reference, browser storage, and recovery checks.

Run `node shift-checks.cjs` for separate-view navigation, confirmation/cancellation, clearing, cross-tab synchronization, stale drafts, pending copies and failed storage deletion.

`WEBSITE-AUDIT.md` and `audit-checks.cjs` document the original v8.7 audit. That older script deliberately reproduces original defects and reads the preserved v8.7 snapshot; its passing defect checks are not claims that those defects are fixed.
