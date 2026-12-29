# Home Visit MA Note Builder

Static home-visit notes, patient checklists, and Office follow-up. Current version: v9.9.7.

A birthday reminder pops up for eight seconds when the patient’s complete DOB matches today’s month and day on this device. Tap × to dismiss it sooner. It appears once per visit while the page is open, uses only the patient’s DOB, and stays out of the note and shift PDF.

The highlighted patient in the house list follows the form in view. Check the name and DOB above Form and Checklist and the name on the Copy button. Tap Sections to jump to a part of the form. Open Sections again to return to the field you left.

Tap a warning in the copy review to edit the matching field. When the Missing vitals dialog also shows warnings, tapping one applies valid entries from the dialog to the form. Return to copy review checks your edits before you copy. After you change a copied message, the previous and current lines appear below the copy controls. While you type in the form, that list folds to one line (such as 2 changes since copying. Tap to see) so the message keeps its room; it opens again when you stop typing. Copy again still copies the entire updated message.

A Still to do card under Copy message lists, as you type, what Copy would ask about: a missing DOB or vital, an unmarked result or awareness, a missing detail, a rapid test without a matching lab, or an unticked insurance card picture. Tap a line to jump to its box. Patients Seen shows one short row per visit with the DOB, age, house and time, and tags for the copy state, positive and running tests, labs and Office follow-up, with counts of what is still open on top. A second patient in a house is offered the housemate's last name, pharmacy, policy holder DOB and, after a positive rapid test in the house, Exposure: Yes. Nothing fills in until it is tapped. When the app reloads on the same day, such as after the iPad switches to the camera or Teams, the shift comes back without the Restore question and returns to the last box typed in; a shift from an earlier day, another open window of the app, or two different saved copies still ask first.

Temp, O2, HR and Weight point out a number that looks like a typo once the box is left, such as 986 for a temperature or 9 for an O2. When a slipped decimal point explains it and lands on a common reading, a button such as Use 98.6 fixes it in one tap; otherwise the warning asks to check the number. Nothing typed changes by itself, Celsius readings such as 37.2 are accepted, and the Copy review lists any warning still showing. The age shows beside the DOB, and the No strep under 2 yrs notes hide once the DOB shows the patient is 2 or older. After Copy, the button keeps saying Copied at the time of the copy, and turns into Copy again (changed) when the note changes afterwards. The When you post in Teams ticks sit under it and are the same answers as in the Checklist. On iPad, short answers share a row (Patient and DOB; Temp, O2 and HR), result buttons are larger, and Return moves to the next box. Houses are named after their first patient's family name, such as House 2 · Cohen, and New house starts with the cursor in Patient name. Clear shift is in Patients Seen, next to Save shift summary PDF.

Save shift summary PDF, in Patients Seen and in the Clear shift review, makes a PDF of every visit in the current shift, including archived visits. Each visit lists every entered answer by the same rules as its Teams message, so an answer that no longer applies is never printed, along with the Correction, Checklist ticks that apply, the Office follow-up state and answers kept from an earlier form. Entries the message cannot use, such as an impossible DOB, are printed as typed and marked. The title, date and file name come from the days the visits were seen, not the day the PDF is saved: one day gives `Patient-summary-YYYY-MM-DD.pdf`, several days give a date range. Continued pages repeat the patient's name and DOB, pages are numbered, and the text can be searched and copied. On iPad, use Save to Files in the share sheet; browsers without file sharing offer a download link. When the shift has visits that are not in a saved PDF, Clear everything asks first, with Save PDF first, Go back and Clear without saving. The device remembers only a fingerprint of the last saved PDF, under `hvnb_current_shift_pdf`, and clearing the shift removes it. Saving or canceling the share never clears anything. PDF generation is local and works offline.

One-tap shortcuts such as NKDA, None and N/A ask before they replace an answer that was typed or built from other choices. The prompt shows what is entered and offers Keep what is entered or Replace. Empty fields, a shortcut’s own value, and switching between one-tap values still change at once, and shortcuts that add to a list never ask.

The Clear shift review lists Office patients that are still Incomplete, with their names and a link to the Incomplete list, because clearing the shift removes them. A shift never ends by itself, so when the saved shift was last saved on an earlier day, and at least four hours ago, the app offers Review and clear shift. After reopening, the offer is the first choice in the saved-shift prompt, ahead of Restore and Start fresh. On a page that stayed open, it appears when the page is used again, at most once a day. Nothing is cleared until Clear everything is confirmed in the review; Restore, Start fresh and Keep this shift leave every patient, Patients Seen visit and Office entry in place.

Office entries no longer each hold a copy of the form layout. Each distinct layout is stored once in this browser and entries refer to it, so a saved entry is about one sixth of its earlier size, and Copy and reopening are faster in long shifts. Entries saved by earlier versions keep their own copy and open as before.

When a house has multiple patients, Delete patient at the top of a patient’s form removes just that patient after confirmation. A canceled, uncopied visit and its checklist are removed from the house and Patients Seen. If the visit was already copied, removing it from the house keeps its visit history and Office work. Other patients and houses remain intact. Deletion is blocked when the saved shift changed in another window or the reduced draft cannot be saved.

When a house has multiple patients, use the sticky list of names to jump to the last field you filled for each patient. On smaller screens, the names appear in a scrollable row. If a patient has no field to return to, the shortcut opens the top of their Form. The shortcuts remember your place when you restore a saved shift on the same device.

The Tests section and Copy review flag a matching lab alongside a positive rapid, and a checked negative or unmarked rapid without a matching lab. Strep matches PCR or culture. Flu and COVID can match 4plex or RPP. A positive rapid flu result turns off the missing COVID lab reminder for that visit. A blank COVID result still needs to be marked. Running tests appear in Patients Seen and the Clear shift review. Clinician request confirmations apply to the selected lab order, and patient awareness is recorded for each positive result.

Copy by hand goes through the same review as Copy message. Choose I copied it in the manual dialog to record the copy and save any labs to Office. The review catches malformed vital entries and invalid patient dates of birth.

Numeric weights include pounds in the message preview and copied message, such as `Weight: 100 lb` or `Weight: 145.5 lb`. Entries that already include units stay as entered.

New house is available beneath the Teams message on tablets and desktops and in a fixed bottom bar on phones while Visit is open. While every patient in the house is folded, it moves to the house tools at the top. It opens a blank house with the cursor in Patient name, preserving earlier visits and checklists. Vertical page bounce is disabled to keep the workspace navigation in view when pulling past the bottom.

The NJ visit workflow asks for temperature, height, and weight for every patient. Pressing Copy with missing or incomplete vitals opens a popup with Enter measurement, Unable to obtain with an optional explanation, Pt refused, or Copy anyway to omit remaining measurements. Copy message applies entered measurements and selected reasons to the visit and message; Go back discards popup edits. Previously saved reasons appear for review. Heights can be marked Measured or Patient-reported. BP remains available when requested or warranted.

Flu-treatment preferences appear in Pharmacy while Rapid flu is checked. Selecting Positive moves the same choices directly under the rapid flu result, prompting the MA to ask the patient which medication they prefer. Tamiflu still offers capsule/liquid preference. Changing away from Positive returns the choices to Pharmacy; unchecking Rapid flu hides them and excludes them from the copied message while retaining selections for reuse. Treatment decisions remain with the clinician.

Labs collected/sent replaces the public "Overnights" wording, with UA, stool culture, and GPP shortcuts alongside the existing choices. Lab-selection reference, folded under Which lab to send, explains strep PCR versus culture and 4plex versus RPP. A positive rapid strep paired with a strep lab, or positive rapid flu/COVID paired with 4plex/RPP, prompts a reminder unless the clinician specifically requested the lab. Entered orders are never automatically removed.

Urine collection distinguishes suspected UTI from urine accompanying bloodwork. Suspected UTI shows an optional patient checklist for the dipstick, posted photo, UA, UC, labeled cup, and culture tube. Existing saved forms gain these fields and updated labels while retaining entered answers, custom fields, checked items, stored lab orders, and running rapid-test results.

Rapid strep, flu, and COVID each offer a `running` result alongside Positive and Negative. Select it when copying the visit before the test finishes; the message includes, for example, `Rapid flu: running`. It saves with the visit and can be replaced by the final result later. Running tests do not require a flu type or positive-result awareness.

After copying a visit with running tests, mark the results as they come in. Copy results sends one update to the clipboard with the patient's name on the first line and each finished test on its own line. Pending tests stay out of the update. A new full copy resets which tests are pending.

Rapid test edits save immediately in Patients Seen and Office without a second copy or a same-patient prompt. The original full-message copy stays available for comparison. Visits with labs show results on the existing Office card and keep any Office edits and completion status. Copied visits without labs show their results under Rapid results only in Office and do not count as lab tasks.

Selecting `running` starts a separate elapsed timer for that patient and test. Edit start time accepts the local date and time. A timer resumes after reopening the visit and stops when you replace or clear the running result. Older running tests show Start time unknown until you enter one. The clock does not change the Teams message or determine when to interpret a result.

Office shows Incomplete and Completed patients in two visible sections on the same page, with counts and shortcuts to jump between them. Check Completed on a patient to move their card to Completed, or uncheck it to return them to Incomplete. The page stays on the list you are working through: the next patient moves up into the checked card's place instead of the page following the card to the other list. This changes only the completion status; saved test details, visit answers, and checklists stay intact. Completion saves on this browser/device and stays as chosen when editing or copying the patient again. Existing entries start incomplete. The shared Office reference checklist remains available below both lists.

The main Visit, Patients Seen, and Office navigation stays visible while scrolling. Each patient has Form and Checklist tabs; Office is available from the main navigation. Patient tabs and the desktop message preview stay below the navigation bar, including when a saved-draft warning is shown.

Patients Seen is a separate workspace section for every entered visit in the current shift, including visits with no tests and messages that have not been copied. Search by name or DOB and open the complete visit. Clearing one patient or choosing Start fresh keeps their answers in Patients Seen; Clear shift removes them. Entries persist on this browser/device and are not automatically removed at midnight. Previously discarded visits without an existing saved form or Office snapshot cannot be reconstructed.

Vitals includes Height with separate Feet and Inches inputs. Entering one digit in Feet moves focus to Inches for that same patient. Leaving Feet blank accepts total inches, preserving fractional inches and converting to feet and inches after leaving Inches and in the message. A total of zero prompts for a correction or a reason. A complete height appears as `Height: 5 ft 10 in` alongside the other vitals. Empty height stays out of the message; incomplete or invalid heights are reviewed before copying. Existing saved forms gain the fields while keeping their answers.

Complete shifts now save persistently on this device in ordinary browser tabs as well as the installed app. Reopening offers all patient answers, checklists, copied-message history, and houses without an eight-hour cutoff. Storage failures and conflicting windows remain visible; an older window cannot overwrite a newer saved shift.

Copying a message with labs collected/sent saves a complete visit snapshot with its Office entry; the form layout it was copied with is stored once and shared between entries. Open visit page uses the current form when available, then the latest visit preserved in Patients Seen, and finally the last copied Office snapshot. Newer archived answers and checklist items take priority over an older copied message; edits made only in Office stay in Office. Older test-only entries cannot recover answers they never saved. Start fresh and Clear this patient retain Office entries and their saved visit copies; Clear shift removes the shift's forms, recovery copies, and Office entries. Browser/device data clearing still removes local data; there is no patient-data cloud backup.

Patients today supports search by name or DOB across all houses and shows message-copy and Office-save status. Clear shift opens a review of uncopied messages, changes since copying, Incomplete Office patients, and pending Office saves with links to the relevant visit, the Office list, or Office retry. Blank forms and checklist activity do not count as unfinished messages; the checklist remains an optional reference. The review also includes uncopied messages and changes in Patients Seen after clearing a patient or starting fresh; opening one restores its visit. Review and Cancel leave the shift intact, and Clear everything retains its explicit destructive confirmation.

Exposure Yes shows Strep, Flu, and COVID shortcuts that can be selected together or combined with typed details. Medication allergies offers NKDA as its default shortcut. Saved forms receive these shortcut updates without changing entered answers.

Symptoms has separate Nausea and Vomiting choices, plus Fussy, Not sleeping, and Sinus pain. Previously saved forms gain these shortcuts while retaining custom choices and all entered symptom text.

The website has a fixed form. Layout editing, field/section changes, and layout import/export/reset controls are removed. Form changes are made in the source. Previously saved forms and draft form snapshots remain readable, and Office saved-entry editing remains available.

Edit saved entry in Office includes Open visit page. It opens the linked patient’s Visit tab, changing houses and expanding the form as needed, or restores its saved visit copy when the original form is no longer open. Older entries without complete copies are explained in the editor. Unsaved Office edits require confirmation before navigating away.

Open `index.html` through a local or hosted web server. Offline caching requires a secure origin (HTTPS, or localhost for testing). Patient information stays in browser storage on that device in both regular tabs and the installed app.

Office tools contains a server-verified PIN prompt for Lakewood Field printing instructions. Instructions are requested from the Sites backend after verification and are never embedded or cached in the public app. Two failures trigger a 15-minute server cooldown; anonymous visitors on a shared network may share that limit. The owner can change the PIN through the backend’s /admin page after ChatGPT sign-in. Printing access requires internet.

Printing access keeps one random browser identifier in its own local-storage key and shows a short Device code beside the PIN prompt. The identifier lets the owner identify a browser when granting extra attempts; it does not bypass the network limit. Storage failures keep the identifier in memory for the current page. During cooldown, an open, visible Office tools panel checks access every 15 seconds so an owner reset can appear without reloading. Check printing access refreshes the state manually. No PIN or instructions are stored, and status checks never retry a PIN.

## Regression checks

Use Node 24 and install the pinned test dependency and Chromium:

```sh
npm ci
npx playwright install --with-deps chromium
npm test
```

`node qa/printing-checks.cjs` runs focused printing-gate browser checks using mocked API responses and synthetic credentials.

`node qa/guideline-checks.cjs` runs focused NJ-guideline browser checks for vital reminders, flu preferences, lab reminders, the UTI checklist, saved-form migration, and narrow-screen layout using synthetic patients.

`node qa/shift-pdf-checks.cjs` reads the shift PDF the app shares, with synthetic patients, and checks its contents, dates, file name and searchable text, and the question before clearing an unsaved shift.

Pushes to `main` publish the live site through the `deploy` job of Regression checks, after every other job passes, once Settings > Pages > Source is set to GitHub Actions. While Pages still publishes from the branch, that job is skipped and the run shows a warning.

`npm run test:source` runs deterministic recovery, visit integrity, antibiotic, printing-controller, and service-worker checks without a browser. `node qa/run-checks.cjs storage` runs one browser group; the other groups are `layout`, `features`, and `installed`.

All browser suites use disposable contexts and synthetic patients. The shared browser helper blocks live analytics and the page address check. `PLAYWRIGHT_MODULE` and `PLAYWRIGHT_CHROME` can override the Playwright module and browser executable. Explicit legacy-migration cases still use old storage keys; current-state assertions and failure injection use `hvnb_current_*`.

GitHub Actions runs the source checks and all browser groups on pull requests and main, using the Ubuntu 24.04 runner's preinstalled Google Chrome. Physical iPhone/iPad installation and on-screen keyboards require device testing.

See `VERSION-HISTORY.md` for behavior changes and historical versions.
