'use strict';
// v9.6.0 ease-of-use changes: vital typo catcher, age beside the DOB, the Copied button and When you post
// ticks, the Next key, house names, New house focus, Clear shift in Patients Seen and the iPad form layout.
// Synthetic patients only, in disposable browsers that reach no outside host.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {chromium, launchOptions} = require('./browser.cjs');
const {defaultLayout, installSavedLayout, acknowledgeCopyWarning, pressNewHouse, newHouseButton, restoreShift} = require('./form-fixtures.cjs');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const url = 'https://ease-of-use-audit.test/app/';
let failed = 0;

/* ---------- the app's own helpers, run directly ---------- */
function section(start, end){
  const a = html.indexOf(start), b = html.indexOf(end, a);
  assert(a >= 0 && b > a, 'Application source section missing: ' + start);
  return html.slice(a, b);
}
const helpers = {};
vm.createContext(helpers);
vm.runInContext(section('function validDob(', '/* ---------- default layout ---------- */') +
  section('function vitalTypo(', 'function whenOK(') +
  '\nthis.api = {ageFromDob, ageText, vitalTypo, vitalTypoText};', helpers);
const {ageFromDob, ageText, vitalTypo, vitalTypoText} = helpers.api;
let units = 0;
function unit(name, run){
  units++;
  try{ run(); console.log('PASS ' + name); }
  catch(error){ failed++; console.error('FAIL ' + name + '\n' + (error.stack || error)); }
}

unit('Vital typos get a likely fix only when a slipped decimal point explains them', () => {
  const fix = (id, value) => vitalTypo(id, value)?.fix ?? null;
  for(const [id, value] of [['temp', '98.6'], ['temp', '101.2'], ['temp', '37.2'], ['temp', '37.2 C'], ['temp', '99 °F'],
    ['o2', '98'], ['o2', '100'], ['o2', '97%'], ['hr', '120'], ['hr', '88 bpm'], ['weight', '62'], ['weight', '45 kg'],
    ['weight', '12 oz'], ['weight', ''], ['temp', 'refused'], ['bp', '1200']]) assert.equal(vitalTypo(id, value), null, id + ' ' + value);
  assert.equal(fix('temp', '986'), '98.6');
  assert.equal(fix('temp', '1012'), '101.2');
  assert.equal(fix('temp', '9.86'), '98.6');
  assert.equal(fix('temp', '372'), '37.2');
  assert.equal(fix('temp', '986 F'), '98.6 F');
  assert.equal(fix('o2', '980'), '98');
  assert.equal(fix('o2', '9.8'), '98');
  assert.equal(fix('hr', '960'), '96');
  assert.equal(fix('hr', '1200'), '120');
  assert.equal(fix('weight', '6200'), '62');
  assert.equal(fix('weight', '450 kg'), '45 kg');
  for(const [id, value] of [['o2', '9'], ['hr', '25'], ['temp', '60']]) assert.equal(fix(id, value), '', id + ' ' + value + ' has no guess');
  assert.equal(vitalTypoText(vitalTypo('temp', '986')), '986 looks like a typo (did you mean 98.6?)');
  assert.equal(vitalTypoText(vitalTypo('o2', '9')), '9 is outside the expected range (70 to 100%)');
  assert.equal(vitalTypo('temp', '60').range, '93 to 108 °F, or 34 to 42.5 °C');
});

unit('Age is whole years from 2, months under 2, and weeks or days for a newborn', () => {
  const now = new Date(2026, 11, 9, 9, 30);
  const age = dob => ageText(ageFromDob(dob, now));
  assert.equal(age('12/09/2016'), 'age 10');
  assert.equal(age('12/10/2016'), 'age 9');
  assert.equal(age('12/09/2024'), 'age 2');
  assert.equal(age('12/10/2024'), 'age 23 months');
  assert.equal(age('03/01/2026'), 'age 9 months');
  assert.equal(age('11/09/2026'), 'age 1 month');
  assert.equal(age('11/25/2026'), 'age 2 weeks');
  assert.equal(age('12/01/2026'), 'age 1 week');
  assert.equal(age('12/08/2026'), 'age 1 day');
  assert.equal(ageText(ageFromDob('02/29/2024', new Date(2025, 1, 28))), 'age 11 months', 'A leap-day birthday turns over on March 1');
  assert.equal(ageText(ageFromDob('02/29/2024', new Date(2025, 2, 1))), 'age 12 months');
  for(const dob of ['', '13/01/2020', '02/30/2020', '1/2/2020', 'N/A']) assert.equal(ageFromDob(dob, now), null, dob);
  assert.equal(ageText(null), '');
});

// The same helpers on a fixed day, December 11, 2026, for the two-digit year rule.
class FixedDate extends Date {
  constructor(...args){ super(...(args.length ? args : [2026, 11, 11, 12])); }
  static now(){ return new FixedDate().getTime(); }
}
const pinned = {Date:FixedDate};
vm.createContext(pinned);
vm.runInContext(section('function validDob(', '/* ---------- default layout ---------- */') + '\nthis.api = {fullYearDob};', pinned);

unit('A two-digit year is the latest such year that is not in the future (v9.7.4)', () => {
  const {fullYearDob} = pinned.api;
  assert.equal(fullYearDob('03/14/24'), '03/14/2024');
  assert.equal(fullYearDob('12/11/26'), '12/11/2026', 'today');
  assert.equal(fullYearDob('12/12/26'), '12/12/1926', 'tomorrow in 2026 is in the future');
  assert.equal(fullYearDob('05/02/85'), '05/02/1985');
  assert.equal(fullYearDob('01/01/00'), '01/01/2000');
  assert.equal(fullYearDob('02/29/24'), '02/29/2024');
  assert.equal(fullYearDob(' 03/14/24 '), '03/14/2024');
  for(const typed of ['02/29/25', '13/01/24', '02/30/24', '03/14/2024', '03/14/2', '03/14', '', 'N/A', 'n/a']) assert.equal(fullYearDob(typed), typed, typed);
});

/* ---------- browser checks ---------- */
const cases = [];
const test = (name, run, options = {}) => cases.push({name, run, ...options});
const patient = (page, index = 0) => page.locator('#patients .patient').nth(index);
const field = (page, id, index = 0) => patient(page, index).locator('[data-local-id="' + id + '"]');
const typoBox = (page, id, index = 0) => patient(page, index).locator('[data-typo-of="' + id + '"]');
const dialog = page => page.locator('dialog[open]');
const preview = (page, index = 0) => field(page, 'output', index).inputValue();
const focusedLocalId = page => page.evaluate(() => document.activeElement?.dataset?.localId || document.activeElement?.id || '');
const dobFor = (years, months) => {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - months);
  date.setFullYear(date.getFullYear() - years);
  return String(date.getMonth() + 1).padStart(2, '0') + '/01/' + date.getFullYear();
};
const top = locator => locator.evaluate(el => Math.round(el.getBoundingClientRect().top));

async function seed(page, name = 'SYNTHETIC EASE', index = 0){
  await field(page, 'f_name', index).fill(name);
  await field(page, 'f_dob', index).fill('01022000');
}

test('A vital that looks like a typo is pointed out once the box is left, with a one-tap fix, and again before copying', async page => {
  await seed(page);
  await field(page, 'f_temp').fill('986');
  assert.equal(await typoBox(page, 'temp').isVisible(), false, 'No warning while the number is still being typed');
  await field(page, 'f_temp').press('Tab');
  await typoBox(page, 'temp').waitFor({state:'visible'});
  assert.equal(await typoBox(page, 'temp').locator('p').innerText(), '986 looks like a typo.');
  await typoBox(page, 'temp').getByRole('button', {name:'Use 98.6', exact:true}).click();
  assert.equal(await field(page, 'f_temp').inputValue(), '98.6');
  assert.equal(await typoBox(page, 'temp').isVisible(), false);
  assert.equal(await focusedLocalId(page), 'f_temp');
  assert.match(await preview(page), /^Temp: 98\.6$/m);

  await field(page, 'f_o2').fill('9');
  await field(page, 'f_o2').press('Tab');
  await typoBox(page, 'o2').waitFor({state:'visible'});
  assert.equal(await typoBox(page, 'o2').innerText(), '9 is outside 70 to 100%. Check it.');
  assert.equal(await typoBox(page, 'o2').getByRole('button').count(), 0, 'No guess for a short whole number');
  assert.match(await preview(page), /^O2: 9$/m, 'Nothing typed is changed');
  await field(page, 'copyBtn').click();
  await dialog(page).waitFor();
  assert.match(await dialog(page).innerText(), /O2: 9 is outside the expected range \(70 to 100%\)/);
  await dialog(page).getByRole('button', {name:'Go back', exact:true}).click();

  await field(page, 'f_o2').fill('97');
  await field(page, 'f_temp').fill('37.2');
  await field(page, 'f_temp').press('Tab');
  assert.equal(await typoBox(page, 'temp').isVisible(), false, 'Celsius is a normal reading');
  assert.equal(await typoBox(page, 'o2').isVisible(), false, 'A corrected entry clears its warning');
});

test('Age shows beside the DOB, the under-2 strep notes show only for a child under 2, and Nursing / pregnant is never filled in', async page => {
  await field(page, 'f_name').fill('SYNTHETIC BABY');
  const strepHint = patient(page).locator('.testrow[data-item="strep"] [data-under-two]');
  assert.equal(await patient(page).locator('[data-age-of="dob"]').innerText(), '', 'No age before a DOB');
  await field(page, 'f_dob').fill(dobFor(0, 9).replace(/\//g, ''));
  assert.equal(await patient(page).locator('[data-age-of="dob"]').innerText(), '· age 9 months');
  assert.equal(await strepHint.isVisible(), true);
  await field(page, 'f_dob').fill(dobFor(10, 0).replace(/\//g, ''));
  assert.equal(await patient(page).locator('[data-age-of="dob"]').innerText(), '· age 10');
  assert.equal(await strepHint.isVisible(), false);
  await field(page, 'tab-check').click();
  assert.equal(await field(page, 'panel-check').locator('[data-under-two]').evaluateAll(els => els.some(el => !el.hidden)), false);
  await field(page, 'tab-visit').click();
  assert.equal(await patient(page).locator('[data-choice="preg"][aria-checked="true"]').count(), 0, 'Nursing / pregnant stays unanswered');
  await field(page, 'f_dob').fill('13');
  assert.equal(await patient(page).locator('[data-age-of="dob"]').innerText(), '');
  assert.equal(await strepHint.isVisible(), true, 'An unknown age keeps the note');
});

test('After Copy the button keeps the copy time and changes when the note changes; the When you post ticks are the Checklist ticks', async page => {
  await seed(page);
  await field(page, 'f_added').check();
  assert.equal(await field(page, 'postChecks').isVisible(), false, 'The ticks wait for the first copy');
  await field(page, 'copyBtn').click();
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner').waitFor({state:'visible'});
  const copy = field(page, 'copyBtn');
  assert.match(await copy.innerText(), /^✓ Copied at \d{1,2}:\d{2}\s?[AP]M$/);
  assert.match(await copy.getAttribute('class'), /\bcopied\b/);
  assert.match(await copy.getAttribute('aria-label'), /^Copied at .+\. Copy again for Patient 1, SYNTHETIC EASE$/);
  assert.equal(await field(page, 'postChecks').isVisible(), true);
  assert.equal(await field(page, 'tagLine').isVisible(), false, 'The ticks replace the reminder line');
  assert.equal(await field(page, 'p_k_tagprov').isVisible(), false, 'A reminder that does not apply stays hidden');
  await field(page, 'p_k_tagadd').check();
  assert.equal(await field(page, 'f_k_tagadd').isChecked(), true, 'The tick under Copy ticks the Checklist');
  assert.match(await field(page, 'badge-check').innerText(), /^1\//);
  await field(page, 'tab-check').click();
  await field(page, 'f_k_tagadd').uncheck();
  await field(page, 'tab-visit').click();
  assert.equal(await field(page, 'p_k_tagadd').isChecked(), false, 'And the Checklist tick shows under Copy');

  await field(page, 'f_symptoms').fill('SYNTHETIC cough');
  await page.getByRole('button', {name:'Same patient, keep editing', exact:true}).click();
  assert.equal(await copy.innerText(), 'Copy again (changed)');
  assert.match(await copy.getAttribute('class'), /\brecopy\b/);
  await copy.click();
  await acknowledgeCopyWarning(page);
  await page.waitForFunction(() => /^✓ Copied at/.test(document.querySelector('#patients .patient [data-local-id="copyBtn"]').textContent));
  assert.match(await copy.getAttribute('class'), /\bcopied\b/);
});

test('There is no Posted the message tick, so a copied visit with nobody to tag shows no When you post card', async page => {
  await seed(page);
  await field(page, 'copyBtn').click();
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner').waitFor({state:'visible'});
  assert.equal(await field(page, 'postChecks').isVisible(), false);
  assert.equal(await field(page, 'p_k_posted').count(), 0);
  await field(page, 'tab-check').click();
  assert.equal(await field(page, 'f_k_posted').count(), 0);
  assert.equal(await patient(page).getByText('Posted the message', {exact:false}).count(), 0);
});

test('A form saved on the device before v9.7.3 loses the Posted the message tick and keeps the others', async page => {
  const layout = defaultLayout();
  delete layout.postedCheckVersion;
  layout.sections.find(section => section.id === 'k_post').fields.unshift({id:'k_posted', type:'check', label:'Posted the message with the insurance pic'});
  await installSavedLayout(page, layout);
  await seed(page);
  await field(page, 'f_added').check();
  await field(page, 'copyBtn').click();
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner').waitFor({state:'visible'});
  assert.equal(await field(page, 'p_k_posted').count(), 0, 'Not under Copy');
  assert.equal(await field(page, 'p_k_tagadd').isVisible(), true, 'The other When you post ticks stay');
  await field(page, 'tab-check').click();
  assert.equal(await field(page, 'f_k_posted').count(), 0, 'Not in Checklist');
  assert.equal(await field(page, 'f_k_tagadd').isVisible(), true);
});

test('Only a valid patient birthday triggers the reminder, without changing focus or the note', async page => {
  await page.clock.setFixedTime(new Date(2028, 1, 29, 12));
  const dob = field(page, 'f_dob'), notice = page.locator('#birthdayNotice');
  const painted = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
  await field(page, 'f_polholder').fill('02292000');
  for(const value of ['02282000', '02292001', '02292032', '022920']){
    await dob.fill(value);
    await painted();
    assert.equal(await notice.isVisible(), false, value);
  }
  await dob.fill('02292004');
  await notice.waitFor({state:'visible'});
  assert.match(await notice.innerText(), /turns 24 today/);
  assert.equal(await focusedLocalId(page), 'f_dob');
  assert.doesNotMatch(await preview(page), /birthday|turns 24|🎂/i);
  await page.locator('#dismissBirthday').click();
  await field(page, 'f_name').fill('SYNTHETIC BIRTHDAY');
  await dob.focus();
  await painted();
  assert.equal(await notice.isVisible(), false, 'Editing the visit does not repeat a dismissed reminder');
}, {viewport:{width:375, height:812}});

test('Two-digit birthdays wait for commit, follow the current patient and disappear on correction', async page => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  const notice = page.locator('#birthdayNotice');
  await field(page, 'f_dob').fill('122885');
  await field(page, 'f_dob').press('Enter');
  await notice.waitFor({state:'visible'});
  assert.match(await notice.innerText(), /turns 41 today/);
  await page.locator('#appendPatient').click();
  await notice.waitFor({state:'hidden'});
  await field(page, 'f_dob', 1).fill('12282025');
  await notice.waitFor({state:'visible'});
  assert.match(await notice.innerText(), /turns 1 today/);
  await field(page, 'f_dob', 1).fill('12272025');
  await notice.waitFor({state:'hidden'});
});

test('Reopening a saved birthday visit shows the reminder, which closes on its own', async page => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  const notice = page.locator('#birthdayNotice');
  await field(page, 'f_name').fill('SYNTHETIC REOPEN');
  await field(page, 'f_dob').fill('12282000');
  await notice.waitFor({state:'visible'});
  await page.reload();
  await restoreShift(page);
  await notice.waitFor({state:'visible'});
  assert.match(await notice.innerText(), /turns 26 today/);
  await notice.waitFor({state:'hidden', timeout:12000});
});

test('Date boxes take a two-digit year once the box is left: 24 is 2024, and a year still to come is in the 1900s', async page => {
  const year = new Date().getFullYear(), yy = n => String(n % 100).padStart(2, '0');
  await field(page, 'f_name').fill('SYNTHETIC YEAR');
  await field(page, 'f_dob').fill('031424');
  assert.equal(await field(page, 'f_dob').inputValue(), '03/14/24', 'Nothing changes while typing');
  await field(page, 'f_dob').press('Enter');
  assert.equal(await field(page, 'f_dob').inputValue(), '03/14/2024', 'Next fills out the year');
  assert.match(await patient(page).locator('[data-age-of="dob"]').innerText(), /^· age \d+$/);
  assert.match(await preview(page), /^DOB: 03\/14\/2024$/m);
  await field(page, 'f_dob').fill('1/1/' + yy(year + 1));
  await field(page, 'f_name').click();
  assert.equal(await field(page, 'f_dob').inputValue(), '01/01/' + (year + 1 - 100), 'A year that has not come yet is in the 1900s');
  await field(page, 'f_dob').fill('03/14/2024');
  await field(page, 'f_name').click();
  assert.equal(await field(page, 'f_dob').inputValue(), '03/14/2024', 'Four digits stay as typed');
  await field(page, 'f_polholder').fill('5/2/85');
  await field(page, 'f_name').click();
  assert.equal(await field(page, 'f_polholder').inputValue(), '05/02/1985', 'Policy holder DOB too');
  await field(page, 'f_polholder').fill('N/A');
  await field(page, 'f_name').click();
  assert.equal(await field(page, 'f_polholder').inputValue(), 'N/A');
  // Copy tapped while the cursor is still in the DOB box.
  await field(page, 'f_dob').fill('050212');
  await field(page, 'f_dob').focus();
  await field(page, 'copyBtn').evaluate(button => button.click());
  await dialog(page).waitFor();
  assert.doesNotMatch(await dialog(page).innerText(), /DOB/, 'Copy does not ask about the DOB');
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner').waitFor({state:'visible'});
  assert.equal(await field(page, 'f_dob').inputValue(), '05/02/2012');
  assert.match(await preview(page), /^DOB: 05\/02\/2012$/m);
});

test('A two-digit year shows the age, and counts for Still to do and the message, while the cursor is still in the box (v9.7.5)', async page => {
  const ageLabel = patient(page).locator('[data-age-of="dob"]');
  const strepHint = patient(page).locator('.testrow[data-item="strep"] [data-under-two]');
  const todo = () => patient(page).locator('.todo-item').allInnerTexts();
  const full = dobFor(10, 0), short = full.slice(0, 6) + full.slice(8);
  await field(page, 'f_name').fill('SYNTHETIC SHORT YEAR');
  await field(page, 'f_dob').focus();
  await page.keyboard.type(short.replace(/\//g, ''));
  assert.equal(await focusedLocalId(page), 'f_dob', 'The cursor is still in the DOB box');
  assert.equal(await field(page, 'f_dob').inputValue(), short, 'The box keeps what was typed');
  assert.equal(await ageLabel.innerText(), '· age 10', 'The age shows before the box is left, as it does for four digits');
  assert.equal(await strepHint.isVisible(), false, 'The under-2 strep note hides too');
  assert.match(await preview(page), new RegExp('^DOB: ' + full.replace(/\//g, '\\/') + '$', 'm'), 'The message already has the full year');
  assert.deepEqual((await todo()).filter(text => text.startsWith('DOB')), [], 'Still to do does not ask about the DOB');
  await field(page, 'f_dob').press('Enter');
  assert.equal(await field(page, 'f_dob').inputValue(), full, 'Leaving the box fills out the year');
  assert.equal(await ageLabel.innerText(), '· age 10');
  // The policy holder DOB counts the same way, and a date that is not real in either century still has no age.
  await field(page, 'f_polholder').fill('5/2/85');
  assert.match(await preview(page), /^Policy holder DOB: 05\/02\/1985$/m);
  await field(page, 'f_dob').fill('022925');
  assert.equal(await ageLabel.innerText(), '', '02/29 of 1925 and 2025 did not happen');
  assert.equal(await strepHint.isVisible(), true);
  assert.deepEqual((await todo()).filter(text => text.startsWith('DOB')), ['DOB: enter a valid date (MM/DD/YYYY) that is today or earlier']);
});

test('The Office Edit saved entry DOB takes a two-digit year too', async page => {
  await field(page, 'f_name').fill('SYNTHETIC OFFICE YEAR');
  await field(page, 'f_dob').fill('01022000');
  await field(page, 'f_overnights').fill('RPP');
  await field(page, 'copyBtn').click();
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner').waitFor({state:'visible'});
  await page.locator('#view-office').click();
  await page.locator('#officeContent .office-patient').filter({hasText:'SYNTHETIC OFFICE YEAR'}).getByRole('button', {name:'Edit saved entry', exact:true}).click();
  const dob = page.getByRole('dialog').getByLabel('DOB', {exact:true});
  await dob.fill('3/14/24');
  assert.equal(await dob.inputValue(), '03/14/24');
  await page.getByRole('button', {name:'Save changes', exact:true}).click();
  const office = await page.evaluate(() => JSON.parse(localStorage.getItem('hvnb_current_office') || '[]'));
  assert.equal(office[0].dob, '03/14/2024');
});

test('Return moves to the next box on screen, into the notes box at the end, and starts a new line inside a notes box', async page => {
  for(const id of ['f_name', 'f_dob', 'f_temp', 'f_o2', 'f_hr', 'f_weight']) assert.equal(await field(page, id).getAttribute('enterkeyhint'), 'next', id);
  await field(page, 'f_name').fill('SYNTHETIC NEXT');
  await field(page, 'f_name').press('Enter');
  assert.equal(await focusedLocalId(page), 'f_dob');
  assert.equal(await field(page, 'f_name').inputValue(), 'SYNTHETIC NEXT');
  await field(page, 'f_temp').focus();
  await page.keyboard.type('98.6');await page.keyboard.press('Enter');
  assert.equal(await focusedLocalId(page), 'f_o2');
  await page.keyboard.type('98');await page.keyboard.press('Enter');
  assert.equal(await focusedLocalId(page), 'f_hr');
  await page.keyboard.type('88');await page.keyboard.press('Enter');
  assert.equal(await focusedLocalId(page), 'f_bp', 'Hidden boxes are skipped');
  assert.match(await preview(page), /^Temp: 98\.6\nO2: 98\nHR: 88$/m);
  await field(page, 'f_polholder').focus();await page.keyboard.press('Enter');
  assert.equal(await focusedLocalId(page), 'f_notes');
  await field(page, 'f_symptoms').focus();
  await page.keyboard.type('SYNTHETIC line one');await page.keyboard.press('Enter');await page.keyboard.type('SYNTHETIC line two');
  assert.equal(await focusedLocalId(page), 'f_symptoms', 'Return in a notes box starts a new line');
  assert.equal(await field(page, 'f_symptoms').inputValue(), 'SYNTHETIC line one\nSYNTHETIC line two');
});

test('Houses are named after their first patient, and New house starts in Patient name', async page => {
  await field(page, 'f_name').fill('Cohen, Sarah');
  assert.equal(await page.locator('#houseHeading').innerText(), 'House 1 · Cohen');
  await pressNewHouse(page);
  assert.equal(await focusedLocalId(page), 'f_name');
  assert.equal(await page.evaluate(() => document.activeElement.closest('.patient') === document.querySelectorAll('#patients .patient')[1]), true);
  assert.equal(await page.locator('#houseHeading').innerText(), 'House 2');
  await page.keyboard.type('David Levi Jr');
  assert.equal(await page.locator('#houseHeading').innerText(), 'House 2 · Levi');
  await page.locator('#patientNavSummary').click();
  assert.deepEqual(await page.locator('#patientJumps h3').allInnerTexts(), ['House 1 · Cohen', 'House 2 · Levi · Current']);
  await page.locator('#appendPatient').click();
  assert.equal(await page.evaluate(() => document.activeElement.matches('input,textarea')), false, 'Add another patient still waits for a tap');
});

test('Clear shift sits in Patients Seen, old copies are not linked, and the house tools show only what applies', async page => {
  assert.equal(await page.locator('#clearShiftBtn').isVisible(), false);
  assert.equal(await page.locator('a[href*="previous-version"], a[href*="backups/"]').count(), 0);
  assert.equal(await field(page, 'tab-visit').innerText(), 'Form');
  assert.equal(await page.locator('#houseCollapseRow').isVisible(), false, 'No Collapse all for one patient');
  assert.equal(await page.locator('[data-local-id="messageNewHouseBtn"]:visible, #phoneNewHouseBtn:visible, #newHouseBtn:visible').count(), 1);
  await seed(page);
  await page.locator('#appendPatient').click();
  assert.equal(await page.locator('#houseCollapseRow').isVisible(), true);
  await page.locator('#collapsePatients').click();
  assert.equal(await newHouseButton(page).getAttribute('id'), 'newHouseBtn', 'With every form folded, New house moves to the house tools');
  await page.locator('#expandPatients').click();
  assert.equal(await page.locator('#newHouseBtn').isVisible(), false);

  const fold = patient(page).locator('details.note-fold');
  assert.equal(await fold.locator('summary').innerText(), 'Which lab to send');
  assert.equal(await fold.evaluate(el => el.open), false);
  await fold.locator('summary').click();
  assert.match(await fold.innerText(), /Strep: PCR unless the clinician requests a culture/);

  await page.locator('#view-seen').click();
  const clear = page.locator('#clearShiftBtn'), save = page.locator('#seenSavePdf');
  assert.equal(await clear.isVisible(), true);
  assert.equal(await clear.innerText(), 'Clear shift');
  assert.ok(Math.abs(await top(clear) - await top(save)) <= 2, 'Clear shift sits beside Save shift summary PDF');
  await clear.click();
  await page.locator('#clearShiftDialog').waitFor({state:'visible'});
  await page.locator('#cancelClearShift').click();
  assert.equal(await field(page, 'f_name').inputValue(), 'SYNTHETIC EASE');
});

test('The iPad form pairs short answers, has bigger result buttons and keeps everything on screen', async page => {
  await seed(page);
  assert.equal(await top(field(page, 'f_name')), await top(field(page, 'f_dob')));
  assert.equal(await top(field(page, 'f_temp')), await top(field(page, 'f_o2')));
  assert.equal(await top(field(page, 'f_o2')), await top(field(page, 'f_hr')));
  assert.equal(await top(field(page, 'f_bp')), await top(field(page, 'f_weight')));
  assert.equal(await field(page, 'f_bp').getAttribute('placeholder'), 'If asked or needed');
  assert.equal(await field(page, 'f_weight').getAttribute('placeholder'), 'Weight in lb');
  await patient(page).locator('[data-local-id="t_tests_strep"]').check();
  const positive = patient(page).locator('.testrow[data-item="strep"]').getByRole('radio', {name:'Positive', exact:true});
  const box = await positive.boundingBox();
  assert.ok(box.height >= 48 && box.width >= 100, 'Result buttons are at least 48 by 100: ' + JSON.stringify(box));
  for(const width of [768, 810, 820, 834]){
    await page.setViewportSize({width, height:1112});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'No sideways scrolling at ' + width);
    for(const id of ['f_bp', 'f_weight']){
      const fits = await field(page, id).evaluate(el => {
        const style = getComputedStyle(el), probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:' + style.font;
        probe.textContent = el.placeholder; document.body.append(probe);
        const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), need = probe.getBoundingClientRect().width;
        probe.remove();
        return need <= room;
      });
      assert.equal(fits, true, id + ' hint fits at ' + width);
    }
  }
}, {viewport:{width:820, height:1180}});

test('Saved forms from before v9.6.0 get the shorter hints, and hints edited on the device stay', async page => {
  const layout = defaultLayout();
  const fields = layout.sections.flatMap(s => s.fields);
  fields.find(f => f.id === 'weight').ph = 'Weight in lb for every patient';
  fields.find(f => f.id === 'bp').ph = 'SYNTHETIC custom BP hint';
  await installSavedLayout(page, layout);
  assert.equal(await field(page, 'f_weight').getAttribute('placeholder'), 'Weight in lb');
  assert.equal(await field(page, 'f_bp').getAttribute('placeholder'), 'SYNTHETIC custom BP hint');
});

(async () => {
  const browser = await chromium.launch(launchOptions);
  try {
    for(const entry of cases){
      const context = await browser.newContext({serviceWorkers:'block', viewport:entry.viewport || {width:820, height:1180}, hasTouch:true});
      context.setDefaultTimeout(10000);
      await context.route('**/*', route => route.request().url() === url
        ? route.fulfill({body:html, contentType:'text/html; charset=utf-8'})
        : route.abort());
      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {value:{writeText:() => Promise.resolve()}});
      });
      const errors = [];
      context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
      const page = await context.newPage();
      try {
        await page.goto(url);
        await patient(page).waitFor();
        await entry.run(page, context);
        assert.deepEqual(errors, []);
        console.log('PASS ' + entry.name);
      } catch(error) {
        failed++;
        console.error('FAIL ' + entry.name + '\n' + (error.stack || error));
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log((cases.length + units - failed) + '/' + (cases.length + units) + ' ease-of-use checks passed.');
  if(failed) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
