'use strict';
// Shift summary PDF and the question before clearing an unsaved shift. Synthetic patients only.
// The share sheet is replaced by a recorder, so each check reads the exact file the app made.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium, launchOptions} = require('./browser.cjs');
const {acknowledgeCopyWarning, pressNewHouse, pressClearShift, showVisit} = require('./form-fixtures.cjs');
const root = path.resolve(__dirname, '..');
const tests = [], test = (name, run, installed = false) => tests.push({name, run, installed});
const patient = (page, n = 0) => page.locator('#patients .patient').nth(n);
const field = (page, id, n = 0) => patient(page, n).locator('[data-local-id="' + id + '"]');
const choose = (page, id, value, n = 0) => patient(page, n).locator('[data-choice="' + id + '"][data-v="' + value + '"]').first().click();
const test_ = (page, item, n = 0) => patient(page, n).locator('[data-item="' + item + '"]');
const restore = page => page.getByRole('button', {name:/^Restore (this visit|all)/}).click();
const question = page => page.locator('#clearUnsavedDialog');
const savedNote = page => page.evaluate(() => localStorage.getItem('hvnb_current_shift_pdf'));

async function seed(page, name, n = 0) {
  await field(page, 'f_name', n).fill(name);
  await field(page, 'f_dob', n).fill('01022000');
  await field(page, 'f_symptoms', n).fill('SYNTHETIC cough');
}
async function settle(page) {
  // Drafts save shortly after typing stops.
  await page.locator('#view-seen').focus();
  await page.waitForTimeout(450);
}
async function openReview(page) {
  await pressClearShift(page);
  await page.locator('#clearShiftDialog').waitFor({state:'visible'});
}
async function saveFromSeen(page) {
  await page.evaluate(() => { window.pdfDraws = []; });
  const before = await page.evaluate(() => window.pdfShares.length);
  await page.locator('#view-seen').click();
  await page.locator('#seenSavePdf').click();
  await page.waitForFunction(count => window.pdfShares.length > count, before);
  await page.locator('#seenPdfStatus', {hasText:/^PDF saved at /}).waitFor();
  return readPdf(page);
}
// The last shared PDF: its name, the text drawn on its pages, and the searchable text of each page.
const readPdf = page => page.evaluate(async () => {
  const file = window.pdfShares[window.pdfShares.length - 1];
  const bytes = new Uint8Array(await file.arrayBuffer());
  const raw = new TextDecoder('windows-1252').decode(bytes);
  const decode = hex => new TextDecoder('windows-1252').decode(new Uint8Array((hex.match(/../g) || []).map(pair => parseInt(pair, 16))));
  const pages = [...raw.matchAll(/BT 3 Tr\n([\s\S]*?)ET\n/g)].map(match =>
    [...match[1].matchAll(/<([0-9a-f]*)> Tj/g)].map(run => decode(run[1])).join(' ').replace(/\s+/g, ' ').trim());
  return {name:file.name, type:file.type, header:raw.slice(0, 8), count:Number(raw.match(/\/Type \/Pages \/Count (\d+)/)?.[1]), pages,
    drawn:window.pdfDraws.map(draw => draw.text).join(' ').replace(/\s+/g, ' ').trim(), draws:window.pdfDraws};
});

test('The PDF holds every entered answer, never an answer that no longer applies, and searchable text', async page => {
  await field(page, 'f_name').fill('SYNTHETIC PDF ALPHA');
  await field(page, 'f_dob').fill('03052015');
  await field(page, 'f_inspic').check();
  await field(page, 'f_correction').fill('SYNTHETIC spelling is Alfa');
  await field(page, 'f_symptoms').fill('Sore throat, Fever');
  await field(page, 'f_duration').fill('2 days');
  await choose(page, 'exposure', 'Yes');
  await field(page, 'f_exposureto').fill('Strep');
  await field(page, 'f_allergies').fill('Penicillin');
  await choose(page, 'abx', 'Yes');
  await field(page, 'f_abx_name').fill('Amoxicillin');
  await field(page, 'f_abx_when').fill('2 weeks ago');
  await field(page, 'f_history').fill('Asthma');
  await field(page, 'f_meds').fill('Albuterol');
  await choose(page, 'preg', 'Yes');
  await choose(page, 'pregtype', 'Both');
  await field(page, 'f_temp').fill('101.3');
  await field(page, 'f_o2').fill('97');
  await field(page, 'f_hr').fill('110');
  await field(page, 'f_bp').fill('N/A');
  await field(page, 'f_weight').fill('45');
  await field(page, 'f_height_ft').fill('4');
  await field(page, 'f_height_in').fill('2');
  await choose(page, 'height_source', 'Patient-reported');
  await field(page, 'f_pharmacy').fill('Madison');
  await choose(page, 'formpref', 'Liquid');
  await test_(page, 'strep').locator('input[type="checkbox"]').check();
  await test_(page, 'strep').locator('[data-r="Positive"]').click();
  await test_(page, 'strep').locator('[data-test-aware][data-v="Aware"]').click();
  await test_(page, 'flu').locator('input[type="checkbox"]').check();
  await test_(page, 'flu').locator('[data-r="Positive"]').click();
  await test_(page, 'flu').locator('[data-s="A"]').click();
  await test_(page, 'flu').locator('[data-test-aware][data-v="Unaware"]').click();
  await choose(page, 'flu_pref', 'Tamiflu');
  await choose(page, 'tamiflu_form', 'Liquid');
  await test_(page, 'covid').locator('input[type="checkbox"]').check();
  await test_(page, 'covid').locator('[data-r="running"]').click();
  await test_(page, 'ears').locator('input[type="checkbox"]').check();
  await field(page, 'f_overnights').fill('Blood: CBC');
  await field(page, 'f_bloodreason').fill('Fatigue workup');
  await field(page, 'f_polholder').fill('07041980');
  await field(page, 'f_notes').fill('Mom asked for a call back. Café 你好\n\nSecond paragraph after a blank line.');
  await field(page, 'tab-check').click();
  await field(page, 'f_k_confirm').check();
  await field(page, 'f_k_pa').check();
  await field(page, 'tab-visit').click();
  await field(page, 'copyBtn').click();
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner').waitFor({state:'visible'});

  // The second patient's answers were changed back, so their old details must not print.
  await pressNewHouse(page);
  await field(page, 'f_name', 1).fill('SYNTHETIC PDF BETA');
  await field(page, 'f_dob', 1).fill('13452010');
  await choose(page, 'abx', 'Yes', 1);
  await field(page, 'f_abx_name', 1).fill('SYNTHETIC STALE ANTIBIOTIC');
  await choose(page, 'abx', 'No', 1);
  await choose(page, 'exposure', 'Yes', 1);
  await field(page, 'f_exposureto', 1).fill('SYNTHETIC STALE EXPOSURE');
  await choose(page, 'exposure', 'No', 1);
  await choose(page, 'preg', 'Yes', 1);
  await choose(page, 'pregtype', 'Pregnant', 1);
  await choose(page, 'preg', 'No', 1);
  await field(page, 'f_weight', 1).fill('80');
  await field(page, 'f_notes', 1).fill('SYNTHETIC long note. '.repeat(320));
  await settle(page);

  const pdf = await saveFromSeen(page);
  assert.equal(pdf.type, 'application/pdf');
  assert.equal(pdf.header, '%PDF-1.4');
  assert.equal(pdf.pages.length, pdf.count, 'Every page has searchable text');
  assert.ok(pdf.count >= 2, 'Long notes continue on another page');
  const text = pdf.pages.join(' ');
  for (const phrase of ['1. SYNTHETIC PDF ALPHA', 'DOB 03/05/2015', 'Copied to Teams', 'Office follow-up: Incomplete',
    'Correction: SYNTHETIC spelling is Alfa', 'Insurance card photo: Taken', 'Symptoms: Sore throat, Fever', 'Duration: 2 days',
    'Exposure: Yes, to Strep', 'Medication allergies: Penicillin', 'Recent antibiotics: Amoxicillin, 2 weeks ago', 'Medical history: Asthma',
    'Daily medications: Albuterol', 'Nursing / pregnant: Nursing and pregnant', 'Temp: 101.3', 'O2: 97', 'HR: 110', 'BP: N/A',
    'Weight: 45 lb', 'Height: 4 ft 2 in', 'Height source: Patient-reported', 'Pharmacy Madison', 'Pills or liquid: Liquid',
    'Flu treatment preference: Tamiflu', 'Tamiflu form: Liquid', 'Rapid strep: POSITIVE, patient aware',
    'Rapid flu: POSITIVE (A), patient unaware', 'Rapid COVID: Running, result not back yet', 'Ears: Done',
    'Labs collected/sent: Blood: CBC', 'Reason for blood work: Fatigue workup', 'Policy holder DOB: 07/04/1980',
    'Mom asked for a call back. Café', 'Second paragraph after a blank line.', 'Checklist done',
    'Confirmed name, DOB, spelling and phone number', 'PA video call done',
    '2. SYNTHETIC PDF BETA', 'DOB 13/45/2010 (as typed; not a valid date)', 'Not copied to Teams', 'Recent antibiotics: No',
    'Exposure: No', 'Nursing / pregnant: No', 'Weight: 80 lb']) {
    assert.ok(text.includes(phrase), 'The PDF includes ' + phrase);
  }
  for (const stale of ['SYNTHETIC STALE', 'Pregnant']) {
    assert.ok(!text.includes(stale) && !pdf.drawn.includes(stale), 'The PDF leaves out the answer that no longer applies: ' + stale);
  }
  assert.ok(pdf.drawn.includes('Café 你好'), 'Text outside the standard PDF fonts is still drawn');
  // Blank lines in notes are kept.
  const firstLine = pdf.draws.find(draw => draw.text.startsWith('Mom asked')), nextLine = pdf.draws.find(draw => draw.text.startsWith('Second paragraph'));
  assert.equal(nextLine.y - firstLine.y, 28, 'The blank line between the two note paragraphs is kept');
  pdf.pages.forEach((pageText, index) => {
    assert.ok(pageText.endsWith('Confidential patient information Page ' + (index + 1) + ' of ' + pdf.count), 'Page ' + (index + 1) + ' footer');
  });
  for (const pageText of pdf.pages.slice(1)) {
    assert.match(pageText, /^Daily patient summary .+ · 2 patients 2\. SYNTHETIC PDF BETA \(continued\) · DOB 13\/45\/2010 \(as typed; not a valid date\) Notes /, 'A continued page names the patient and DOB');
  }
  // The searchable text is the same text that is drawn, apart from characters the PDF fonts lack.
  assert.equal(pdf.pages.join(' '), pdf.drawn.replace(' 你好', ''));
});

test('The PDF date and file name come from the days patients were seen, not the day it is saved', async page => {
  await page.clock.setFixedTime(new Date('2026-12-07T15:20:00-05:00'));
  await seed(page, 'SYNTHETIC MONDAY');
  await settle(page);
  await page.clock.setFixedTime(new Date('2026-12-09T09:00:00-05:00'));
  let pdf = await saveFromSeen(page);
  assert.equal(pdf.name, 'Patient-summary-2026-12-07.pdf');
  assert.match(pdf.pages[0], /^Daily patient summary Monday, December 7, 2026 · 1 patient 1\. SYNTHETIC MONDAY DOB 01\/02\/2000 · Seen 3:20 PM · Not copied to Teams /);

  await page.locator('#view-patients').click();
  await page.clock.setFixedTime(new Date('2026-12-08T10:05:00-05:00'));
  await pressNewHouse(page);
  await seed(page, 'SYNTHETIC TUESDAY', 1);
  await settle(page);
  await page.clock.setFixedTime(new Date('2026-12-09T09:00:00-05:00'));
  pdf = await saveFromSeen(page);
  assert.equal(pdf.name, 'Patient-summary-2026-12-07-to-2026-12-08.pdf');
  assert.match(pdf.pages[0], /^Patient summary December 7 to 8, 2026 · 2 patients 1\. SYNTHETIC MONDAY DOB 01\/02\/2000 · Seen Mon, Dec 7, 3:20 PM /);
  assert.ok(pdf.pages[0].includes('2. SYNTHETIC TUESDAY DOB 01/02/2000 · Seen Tue, Dec 8, 10:05 AM'));
});

test('Clear everything asks first until a saved PDF holds every visit', async page => {
  await seed(page, 'SYNTHETIC UNSAVED');
  await settle(page);
  await openReview(page);
  await page.locator('#confirmClearShift').click();
  await question(page).waitFor({state:'visible'});
  assert.equal(await page.locator('#clearUnsavedTitle').textContent(), 'Clear without saving a PDF?');
  assert.equal(await page.locator('#clearUnsavedText').textContent(), 'You haven’t saved a PDF of this shift yet. Clearing removes this patient for good.');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'unsavedGoBack', 'The safe answer has focus');
  await page.locator('#unsavedGoBack').click();
  assert.equal(await question(page).isVisible(), false);
  assert.equal(await page.locator('#clearShiftDialog').isVisible(), true, 'Go back returns to the review');
  assert.equal(await field(page, 'f_name').inputValue(), 'SYNTHETIC UNSAVED');

  // Escape answers the question, never the review underneath.
  await page.locator('#confirmClearShift').click();
  await question(page).waitFor({state:'visible'});
  await page.keyboard.press('Escape');
  assert.equal(await question(page).isVisible(), false);
  assert.equal(await page.locator('#clearShiftDialog').isVisible(), true);

  await page.locator('#confirmClearShift').click();
  await page.locator('#unsavedSavePdf').click();
  await page.locator('#shiftPdfStatus', {hasText:/^PDF saved at /}).waitFor();
  assert.equal(await page.evaluate(() => window.pdfShares.length), 1, 'Save PDF first opens the share sheet');
  assert.equal(await question(page).isVisible(), false);
  assert.equal(await field(page, 'f_name').inputValue(), 'SYNTHETIC UNSAVED', 'Saving never clears');
  const note = await savedNote(page);
  assert.ok(note && !note.includes('SYNTHETIC'), 'The device remembers the saved PDF without patient information');

  // A change after saving asks again, and says why.
  await page.locator('#cancelClearShift').click();
  await showVisit(page);
  await field(page, 'f_symptoms').fill('SYNTHETIC cough and fever');
  await settle(page);
  await openReview(page);
  assert.match(await page.locator('#shiftPdfStatus').textContent(), /^Patients changed after the PDF was saved at .+\. Save a new PDF to include the changes\.$/);
  await page.locator('#confirmClearShift').click();
  await question(page).waitFor({state:'visible'});
  assert.equal(await page.locator('#clearUnsavedTitle').textContent(), 'Clear without saving a new PDF?');
  assert.match(await page.locator('#clearUnsavedText').textContent(), /^Patients changed after the PDF was saved at .+, so it is missing the latest changes\. Clearing removes this patient for good\.$/);
  await page.locator('#unsavedGoBack').click();

  await page.locator('#saveShiftPdfBtn').click();
  await page.locator('#shiftPdfStatus', {hasText:/^PDF saved at /}).waitFor();
  await page.locator('#confirmClearShift').click();
  await page.waitForFunction(() => document.querySelector('#patients [data-local-id="f_name"]').value === '');
  assert.equal(await question(page).isVisible(), false, 'A PDF with every change clears without asking');
  assert.equal(await savedNote(page), null, 'Clearing removes the saved-PDF note');
  assert.equal(await page.locator('#clearShiftDialog').isVisible(), false);

  // An empty shift has nothing to save and clears without asking.
  await openReview(page);
  await page.locator('#confirmClearShift').click();
  assert.equal(await question(page).isVisible(), false);
  assert.equal(await page.locator('#clearShiftDialog').isVisible(), false);
});

test('A saved PDF is remembered when the app reopens; a canceled share is not', async page => {
  await seed(page, 'SYNTHETIC REOPEN');
  await settle(page);
  await page.evaluate(() => { window.shareResult = 'cancel'; });
  await page.locator('#view-seen').click();
  await page.locator('#seenSavePdf').click();
  await page.locator('#seenPdfStatus', {hasText:'Saving was canceled. Nothing was cleared.'}).waitFor();
  assert.equal(await savedNote(page), null);
  await page.reload();
  await restore(page);
  await openReview(page);
  assert.equal(await page.locator('#shiftPdfStatus').textContent(), '');
  await page.locator('#confirmClearShift').click();
  await question(page).waitFor({state:'visible'});
  await page.locator('#unsavedGoBack').click();
  await page.locator('#cancelClearShift').click();

  await page.evaluate(() => { window.shareResult = 'save'; });
  await saveFromSeen(page);
  await page.reload();
  await restore(page);
  await page.locator('#view-seen').click();
  await page.locator('#seenPdfStatus', {hasText:/^PDF saved at .+\.$/}).waitFor();
  await openReview(page);
  assert.match(await page.locator('#shiftPdfStatus').textContent(), /^PDF saved at .+\.$/);
  await page.locator('#confirmClearShift').click();
  await page.waitForFunction(() => document.querySelector('#patients [data-local-id="f_name"]').value === '');
  assert.equal(await question(page).isVisible(), false);
});

test('While the share sheet is open, both PDF buttons and Clear everything wait', async page => {
  await seed(page, 'SYNTHETIC WAITING');
  await settle(page);
  await page.evaluate(() => { window.shareResult = 'hold'; });
  await openReview(page);
  await page.locator('#saveShiftPdfBtn').click();
  await page.waitForFunction(() => typeof window.finishShare === 'function');
  for (const id of ['#saveShiftPdfBtn', '#seenSavePdf', '#confirmClearShift']) assert.equal(await page.locator(id).isDisabled(), true, id + ' waits');
  await page.evaluate(() => window.finishShare());
  await page.locator('#shiftPdfStatus', {hasText:/^PDF saved at /}).waitFor();
  for (const id of ['#saveShiftPdfBtn', '#seenSavePdf', '#confirmClearShift']) assert.equal(await page.locator(id).isDisabled(), false, id + ' is ready again');
});

test('In a browser tab a failed share offers the file, and opening it counts as saved', async page => {
  await seed(page, 'SYNTHETIC FALLBACK');
  await settle(page);
  await page.evaluate(() => { window.shareResult = 'fail'; });
  await page.locator('#view-seen').click();
  await page.locator('#seenSavePdf').click();
  const link = page.locator('#seenDownloadPdf');
  await link.waitFor({state:'visible'});
  assert.equal(await page.locator('#seenPdfStatus').textContent(), 'Your PDF is ready. Open or download it, save it to Files, then clear the shift when ready.');
  const file = await link.evaluate(async anchor => {
    const response = await fetch(anchor.href);
    return {type:response.headers.get('content-type'), name:anchor.download, header:(await response.text()).slice(0, 8)};
  });
  assert.equal(file.type, 'application/pdf');
  assert.equal(file.header, '%PDF-1.4');
  assert.match(file.name, /^Patient-summary-\d{4}-\d{2}-\d{2}\.pdf$/);
  // Follow the link without leaving the page.
  await link.evaluate(anchor => { anchor.addEventListener('click', event => event.preventDefault(), {once:true}); anchor.click(); });
  assert.ok(await savedNote(page), 'Opening the file counts as saving it');
  await openReview(page);
  await page.locator('#confirmClearShift').click();
  await page.waitForFunction(() => document.querySelector('#patients [data-local-id="f_name"]').value === '');
  assert.equal(await question(page).isVisible(), false);
});

test('In the Home Screen app a share sheet that fails to open asks to try again instead of offering a download', async page => {
  assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-installed-app')), true);
  await seed(page, 'SYNTHETIC INSTALLED');
  await settle(page);
  await page.evaluate(() => { window.shareResult = 'fail'; });
  await page.locator('#view-seen').click();
  await page.locator('#seenSavePdf').click();
  await page.locator('#seenPdfStatus', {hasText:'The share sheet didn’t open. Tap Save shift summary PDF again.'}).waitFor();
  assert.equal(await page.locator('#seenDownloadPdf').isVisible(), false);
  assert.equal(await savedNote(page), null);
  await page.evaluate(() => { window.shareResult = 'save'; });
  await page.locator('#seenSavePdf').click();
  await page.locator('#seenPdfStatus', {hasText:/^PDF saved at /}).waitFor();
}, true);

(async () => {
  const server = http.createServer((request, response) => {
    if(new URL(request.url, 'http://local').pathname !== '/app/') {response.writeHead(404);response.end();return;}
    response.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});response.end(fs.readFileSync(path.join(root,'index.html')));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:'+server.address().port+'/app/';
  const selected = tests.filter(entry => !process.env.TEST_FILTER || entry.name.includes(process.env.TEST_FILTER));
  let browser, failed=0;
  try {
    browser=await chromium.launch(launchOptions);
    for(const entry of selected){
      const context=await browser.newContext({serviceWorkers:'block',viewport:{width:810,height:1080},locale:'en-US',timezoneId:'America/New_York'});context.setDefaultTimeout(10000);
      await context.addInitScript(installed => {
        Object.defineProperty(navigator,'standalone',{configurable:true,value:installed});
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.resolve()}});
        // Text drawn on the PDF's page pictures, which are 1836 pixels wide.
        window.pdfDraws = [];
        const draw = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function(text, x, y, ...rest){
          if(this.canvas.width === 1836) window.pdfDraws.push({text:String(text), x, y});
          return draw.call(this, text, x, y, ...rest);
        };
        // `shareResult` decides what the next share does: save, cancel, fail, or hold until finishShare().
        window.pdfShares = []; window.shareResult = 'save';
        Object.defineProperty(navigator,'canShare',{configurable:true,value:data => !!data?.files?.length && data.files[0].type === 'application/pdf'});
        Object.defineProperty(navigator,'share',{configurable:true,value:async data => {
          window.pdfShares.push(data.files[0]);
          if(window.shareResult === 'cancel') throw new DOMException('Share canceled', 'AbortError');
          if(window.shareResult === 'fail') throw new DOMException('Share sheet unavailable', 'NotAllowedError');
          if(window.shareResult === 'hold') await new Promise(resolve => { window.finishShare = resolve; });
        }});
      }, entry.installed);
      const page=await context.newPage(), errors=[];page.on('pageerror',error=>errors.push(error.message));
      try{await page.goto(url);await entry.run(page,context,url);assert.deepEqual(errors,[]);console.log('PASS '+entry.name);}
      catch(error){failed++;console.error('FAIL '+entry.name+'\n'+(error.stack||error));}
      finally{await context.close();}
    }
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
  console.log((selected.length-failed)+'/'+selected.length+' shift PDF browser checks passed.');if(failed)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
