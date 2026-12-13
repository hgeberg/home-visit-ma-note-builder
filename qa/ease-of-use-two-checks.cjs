'use strict';
// v9.7.0 ease-of-use changes: the Still to do list under Copy, Patients Seen as a short list, same-house
// shortcuts and a same-day reload that restores the shift by itself.
// Synthetic patients only, in disposable browsers that reach no outside host.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium, launchOptions} = require('./browser.cjs');
const {acknowledgeCopyWarning, pressNewHouse, restoreShift} = require('./form-fixtures.cjs');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const url = 'https://ease-of-use-two.test/app/';
let failed = 0;

const cases = [];
const test = (name, run, options = {}) => cases.push({name, run, ...options});
const patient = (page, index = 0) => page.locator('#patients .patient').nth(index);
const field = (page, id, index = 0) => patient(page, index).locator('[data-local-id="' + id + '"]');
const preview = (page, index = 0) => field(page, 'output', index).inputValue();
const focused = page => page.evaluate(() => {
  const el = document.activeElement, owner = el?.closest('.patient');
  return {id:el?.dataset?.localId || '', patient:owner ? Array.from(document.querySelectorAll('#patients .patient')).indexOf(owner) : -1, caret:typeof el?.selectionStart === 'number' ? el.selectionStart : null};
});
const todo = (page, index = 0) => patient(page, index).locator('.todo-item').allInnerTexts();
const offers = (page, index = 0) => patient(page, index).locator('.house-offer-item').allInnerTexts();
const offerCard = (page, index = 0) => field(page, 'houseOffer', index);
const time = /\d{1,2}:\d{2}\s?[AP]M/;

async function copy(page, index = 0){
  await field(page, 'copyBtn', index).click();
  await acknowledgeCopyWarning(page);
  await field(page, 'sentBanner', index).waitFor({state:'visible'});
}
async function rapid(page, item, result, index = 0){
  await field(page, 't_tests_' + item, index).check();
  if(result) await patient(page, index).locator('.testrow[data-item="' + item + '"]').getByRole('radio', {name:result, exact:true}).click();
}
async function addPatient(page){
  await page.locator('#appendPatient').click();
}

test('Still to do lists what Copy would ask about, jumps to each box, and goes away once the visit is copied', async page => {
  assert.equal(await field(page, 'todoCard').isVisible(), false, 'A blank form has nothing to do yet');
  await field(page, 'f_name').fill('SYNTHETIC TODO');
  assert.equal(await field(page, 'todoTitle').innerText(), 'Still to do (5)');
  assert.deepEqual(await todo(page), ['Insurance card pic: not ticked', 'DOB: not entered', 'Temperature: not entered', 'Weight: not entered', 'Height: not entered']);
  await patient(page).locator('.todo-item', {hasText:'DOB'}).click();
  assert.deepEqual(await focused(page), {id:'f_dob', patient:0, caret:0}, 'A line jumps to its box');
  await page.keyboard.type('01022000');
  for(const [id, value] of [['f_temp', '98.6'], ['f_weight', '120'], ['f_height_ft', '5'], ['f_height_in', '2']]) await field(page, id).fill(value);
  assert.deepEqual(await todo(page), ['Insurance card pic: not ticked'], 'The list updates as boxes are filled');
  await rapid(page, 'strep', 'Positive');
  assert.deepEqual(await todo(page), ['Insurance card pic: not ticked', 'Patient aware of positive: not marked for Rapid strep']);
  await patient(page).locator('.todo-item', {hasText:'Patient aware'}).click();
  const awareness = await page.evaluate(() => [document.activeElement.getAttribute('role'), document.activeElement.closest('.testrow')?.dataset.item]);
  assert.deepEqual(awareness, ['radio', 'strep'], 'A test line jumps to the unanswered choice in that test');
  await patient(page).locator('.testrow[data-item="strep"]').locator('[data-test-aware][data-v="Aware"]').click();
  await patient(page).locator('.todo-item', {hasText:'Insurance card'}).click();
  assert.equal((await focused(page)).id, 'f_inspic');
  await field(page, 'f_inspic').check();
  assert.equal(await field(page, 'todoCard').isVisible(), false, 'Nothing left to do');
  await field(page, 'f_inspic').uncheck();
  await copy(page);
  assert.equal(await field(page, 'todoCard').isVisible(), false, 'A copied visit no longer shows the list');
});

// The iPad keyboard shrinks the visible area without resizing the page, as the message rail checks mock it.
const panel = (page, index = 0) => patient(page, index).evaluate(el => {
  const box = node => { const r = node.getBoundingClientRect(); return {top:r.top, bottom:r.bottom, height:r.height}; };
  const rail = el.querySelector('.message-rail'), copy = el.querySelector('[data-local-id="copyBtn"]'), c = copy.getBoundingClientRect();
  return {rail:box(rail), output:box(el.querySelector('[data-local-id="output"]')), actions:box(rail.querySelector(':scope > .actions')),
    lastTodo:box(el.querySelector('.todo-item:last-child') || rail), scrolls:rail.scrollHeight > rail.clientHeight + 1,
    copyFree:copy.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)), visible:visualViewport.offsetTop + visualViewport.height};
});
async function keyboardHeight(page, height){
  await page.evaluate(height => { Object.assign(window.__viewport, {height, offsetTop:0}); window.__viewport.dispatchEvent(new Event('resize')); }, height);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
function messageAndButtonsShow(g, label, least){
  assert.ok(g.output.height >= least - 0.5, label + ': the message keeps its smallest size ' + JSON.stringify(g));
  assert.ok(g.output.bottom <= g.actions.top + 1, label + ': the message does not run under the buttons ' + JSON.stringify(g));
  assert.ok(g.actions.top >= g.rail.top && g.actions.bottom <= g.rail.bottom + 1 && g.rail.bottom <= g.visible + 1, label + ': the buttons stay in view ' + JSON.stringify(g));
  assert.equal(g.copyFree, true, label + ': nothing covers Copy message');
}

test('With the keyboard open, Still to do never pushes the Teams message or Copy out of view', async page => {
  await field(page, 'f_name').fill('SYNTHETIC KEYBOARD TODO');
  await rapid(page, 'strep', 'Positive');
  await rapid(page, 'flu');
  await field(page, 'tagLine').waitFor({state:'visible'});
  const items = await todo(page);
  assert.ok(items.length >= 7, 'A long list: ' + items.join(' | '));
  await field(page, 'f_symptoms').evaluate(el => el.scrollIntoView({block:'start'}));
  await field(page, 'f_symptoms').focus();
  await keyboardHeight(page, 760);
  let g = await panel(page);
  messageAndButtonsShow(g, 'iPad keyboard', 80);
  assert.equal(g.scrolls, true, 'The rest of the list continues inside the panel');
  await patient(page).locator('.message-rail').evaluate(el => { el.scrollTop = el.scrollHeight; });
  g = await panel(page);
  assert.ok(g.lastTodo.top >= g.rail.top - 1 && g.lastTodo.bottom <= g.rail.bottom + 1, 'Scrolling the panel reaches the last line ' + JSON.stringify(g));
  await patient(page).locator('.message-rail').evaluate(el => { el.scrollTop = 0; });
  await keyboardHeight(page, 350);
  assert.equal(await field(page, 'todoCard').isVisible(), false, 'A short screen keeps only the message and its buttons');
  messageAndButtonsShow(await panel(page), 'short screen', 40);
  await keyboardHeight(page, 1180);
  assert.equal(await field(page, 'todoCard').isVisible(), true, 'The list comes back when the keyboard closes');
  messageAndButtonsShow(await panel(page), 'keyboard closed', 80);
}, {keyboard:true});

test('Patients Seen shows one short row per patient with age, house, time and tags, and counts what is still open', async page => {
  await field(page, 'f_name').fill('Cohen, Sarah');
  await field(page, 'f_dob').fill('05012019');
  await field(page, 'f_inspic').check();
  await rapid(page, 'strep', 'Positive');
  await patient(page).locator('.testrow[data-item="strep"]').locator('[data-test-aware][data-v="Aware"]').click();
  await field(page, 'f_overnights').fill('Strep PCR');
  await copy(page);
  await addPatient(page);
  await field(page, 'f_name', 1).fill('Cohen, Eli');
  await field(page, 'f_dob', 1).fill('11202023');
  await rapid(page, 'flu', 'running', 1);
  await pressNewHouse(page);
  await field(page, 'f_name', 2).fill('Levy, Dan');
  await page.locator('#view-seen').click();
  assert.equal(await page.locator('#seenStatus').innerText(), '3 patients in this shift · 2 not copied · 1 Office not done · 1 test running.');
  const rows = page.locator('#seenList .seen-visit');
  assert.equal(await rows.count(), 3);
  assert.deepEqual(await rows.locator('h3').allInnerTexts(), ['Cohen, Sarah', 'Cohen, Eli', 'Levy, Dan']);
  const meta = await rows.locator('.seen-meta').allInnerTexts();
  assert.match(meta[0], new RegExp('^DOB 05/01/2019 · age \\d+ · House 1 · ' + time.source + '$'));
  assert.match(meta[1], new RegExp('^DOB 11/20/2023 · age \\d+ · House 1 · ' + time.source + '$'));
  assert.match(meta[2], new RegExp('^DOB not entered · House 2 · ' + time.source + '$'));
  const tags = async index => rows.nth(index).locator('.progress-label').allInnerTexts();
  assert.deepEqual(await tags(0), ['Copied', 'Rapid strep positive', 'Labs: Strep PCR', 'Office: Incomplete']);
  assert.deepEqual(await tags(1), ['Not copied', 'Rapid flu running']);
  assert.deepEqual(await tags(2), ['Not copied']);
  assert.equal(await rows.nth(0).getByRole('button').count(), 1, 'Each row keeps a single Open visit button');
  await page.locator('#seenSearch').fill('cohen');
  assert.equal(await page.locator('#seenStatus').innerText(), '2 of 3 visits');
  assert.equal(await rows.count(), 2);
  await page.locator('#seenSearch').fill('');
  await page.getByRole('button', {name:'Open visit for Cohen, Eli', exact:true}).click();
  assert.equal(await page.locator('#view-patients').getAttribute('aria-selected'), 'true');
  assert.match(await page.locator('#houseHeading').innerText(), /^House 1 · Cohen$/);
  assert.equal(await field(page, 'patientBody', 1).isVisible(), true);
});

test('Patients Seen rows stack on a phone and keep the button reachable', async page => {
  await field(page, 'f_name').fill('SYNTHETIC PHONE ROW');
  await page.locator('#view-seen').click();
  const row = page.locator('#seenList .seen-visit').first();
  const [main, button] = await Promise.all([row.locator('.seen-main').boundingBox(), row.getByRole('button').boundingBox()]);
  assert(button.y >= main.y + main.height - 1, 'The button sits under the name on a narrow screen');
  assert(button.x + button.width <= 390, 'The button is on screen');
}, {viewport:{width:390, height:844}});

test('A second patient in a house is offered the housemate’s last name, pharmacy, policy holder DOB and exposure, and nothing fills in by itself', async page => {
  assert.equal(await offerCard(page).isVisible(), false, 'The first patient has no housemate');
  await field(page, 'f_name').fill('Leah Sample');
  await field(page, 'f_dob').fill('03142017');
  await patient(page).locator('.chip[data-for="pharmacy"][data-v="Madison"]').click();
  await field(page, 'f_polholder').fill('05051985');
  await rapid(page, 'strep', 'Positive');
  await addPatient(page);
  assert.equal(await offerCard(page, 1).isVisible(), true);
  assert.equal(await field(page, 'houseOfferTitle', 1).innerText(), 'Same house as Leah Sample');
  assert.deepEqual(await offers(page, 1), ['+ Last name: Sample', '+ Pharmacy: Madison', '+ Policy holder DOB: 05/05/1985', '+ Exposure: Yes, to Strep']);
  assert.equal(await field(page, 'houseOfferAll', 1).innerText(), 'Fill all 4');
  assert.equal(await field(page, 'f_pharmacy', 1).inputValue(), '', 'Nothing is filled until it is tapped');
  assert.equal(await offerCard(page).isVisible(), false, 'The first patient already has every answer, so it gets no offer');
  await field(page, 'f_name', 1).fill('Avi');
  await patient(page, 1).locator('.house-offer-item', {hasText:'Last name'}).click();
  assert.equal(await field(page, 'f_name', 1).inputValue(), 'Avi Sample');
  assert.deepEqual(await offers(page, 1), ['+ Pharmacy: Madison', '+ Policy holder DOB: 05/05/1985', '+ Exposure: Yes, to Strep']);
  await field(page, 'f_pharmacy', 1).fill('Maple');
  assert.deepEqual(await offers(page, 1), ['+ Policy holder DOB: 05/05/1985', '+ Exposure: Yes, to Strep'], 'An answer already entered is never offered over');
  await field(page, 'houseOfferAll', 1).click();
  assert.equal(await offerCard(page, 1).isVisible(), false);
  assert.equal(await field(page, 'f_pharmacy', 1).inputValue(), 'Maple');
  assert.equal(await field(page, 'f_polholder', 1).inputValue(), '05/05/1985');
  assert.equal(await field(page, 'f_exposureto', 1).inputValue(), 'Strep');
  const message = await preview(page, 1);
  for(const line of ['Patient: Avi Sample', 'Exposure: Yes, to Strep', 'Pharmacy: Maple', 'Policy holder DOB: 05/05/1985']) assert(message.includes(line), line);
});

test('The last name goes where the first name is missing, Hide keeps the offer away after a reload, and a copied visit gets no offer', async page => {
  await field(page, 'f_name').fill('Cohen, Sarah');
  await addPatient(page);
  await patient(page, 1).locator('.house-offer-item', {hasText:'Last name: Cohen'}).click();
  assert.equal(await field(page, 'f_name', 1).inputValue(), 'Cohen, ');
  assert.deepEqual(await focused(page), {id:'f_name', patient:1, caret:7}, 'The cursor waits after the comma for the first name');
  await page.keyboard.type('Eli');
  assert.equal(await field(page, 'f_name', 1).inputValue(), 'Cohen, Eli');
  await patient(page).locator('.chip[data-for="pharmacy"][data-v="Westgate"]').click();
  await addPatient(page);
  assert.deepEqual(await offers(page, 2), ['+ Last name: Cohen', '+ Pharmacy: Westgate']);
  await field(page, 'houseOfferHide', 2).click();
  assert.equal(await offerCard(page, 2).isVisible(), false);
  await field(page, 'f_symptoms', 2).fill('SYNTHETIC cough');
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.reload();
  await restoreShift(page);
  assert.equal(await offerCard(page, 2).isVisible(), false, 'Hidden offers stay hidden after a reload');
  await rapid(page, 'flu', 'Positive');
  assert.deepEqual(await offers(page, 2), ['+ Exposure: Yes, to Flu'], 'A new offer still shows');
  await field(page, 'f_name', 2).fill('Cohen, Dina');
  await copy(page, 2);
  assert.equal(await offerCard(page, 2).isVisible(), false, 'A copied visit gets no offers');
});

test('A same-day reload restores the shift by itself and returns to the last box typed in; a second open window still asks', async (page, context) => {
  await field(page, 'f_name').fill('Cohen, Sarah');
  await addPatient(page);
  await field(page, 'f_name', 1).fill('Cohen, Eli');
  await field(page, 'f_temp', 1).fill('99.1');
  await field(page, 'f_symptoms').fill('SYNTHETIC sore throat');
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await page.reload();
  await restoreShift(page);
  assert.equal(await page.locator('dialog[open]').count(), 0, 'No Restore question');
  assert.match(await page.locator('#shiftStatus').innerText(), new RegExp('^Restored your shift as saved at ' + time.source + '\\.$'));
  assert.deepEqual(await page.locator('#patients .patient [data-local-id="f_name"]').evaluateAll(boxes => boxes.map(box => box.value)), ['Cohen, Sarah', 'Cohen, Eli']);
  assert.deepEqual(await focused(page), {id:'f_symptoms', patient:0, caret:'SYNTHETIC sore throat'.length}, 'Back in the last box typed in, on the patient edited last');
  const other = await context.newPage();
  await other.goto(url);
  await other.locator('#dialogHosts dialog[open]').waitFor();
  assert.match(await other.locator('#dialogHosts dialog[open]').innerText(), /2 patients saved on this device/);
  assert.equal(await other.locator('#shiftStatus').innerText(), '');
  await other.close();
});

test('Copy review opens the exact field, preserves new vital entries, and waits for confirmation on return', async page => {
  await field(page,'f_name').fill('QA REVIEW');
  await field(page,'f_inspic').check();
  await field(page,'f_weight').fill('150');
  await field(page,'f_height_in').fill('62');
  await field(page,'f_o2').fill('980');
  await field(page,'copyBtn').click();
  const dialog = page.locator('dialog[open]');
  await dialog.locator('[data-reason="measurement"]').click();
  await dialog.locator('[data-vital-value="temp"]').fill('98.6');
  await dialog.locator('[data-review-target="dob"]').click();
  assert.equal((await focused(page)).id,'f_dob');
  assert.equal(await field(page,'f_temp').inputValue(),'98.6');
  await field(page,'f_dob').fill('01012000');
  await field(page,'returnReview').click();
  await dialog.locator('[data-review-target="o2"]').click();
  assert.equal((await focused(page)).id,'f_o2');
  await field(page,'f_o2').fill('98');
  await field(page,'returnReview').click();
  assert.match(await dialog.innerText(),/Ready to copy/);
  assert.equal(await field(page,'sentBanner').isVisible(),false);
  await dialog.getByRole('button',{name:'Copy message',exact:true}).click();
  await field(page,'sentBanner').waitFor({state:'visible'});
  assert.match(await preview(page),/DOB: 01\/01\/2000/);
});

test('Zero total height is excluded until corrected or explained', async page => {
  await field(page,'f_name').fill('QA HEIGHT');
  await field(page,'f_height_ft').fill('0');
  await field(page,'f_height_in').fill('0');
  assert.equal(await field(page,'heightZero').isVisible(),true);
  assert.doesNotMatch(await preview(page),/Height:/);
  await field(page,'heightZero').getByText('Pt refused').click();
  assert.equal(await field(page,'f_height_in').inputValue(),'');
  assert.match(await preview(page),/Height not obtained: Pt refused/);
  await field(page,'f_height_in').fill('60');
  await field(page,'f_temp').focus();
  assert.match(await preview(page),/Height: 5 ft 0 in/);
  assert.doesNotMatch(await preview(page),/refused/);
});

test('Section jumps return to the prior field and the active patient matches the pinned identity', async page => {
  await field(page,'f_name').fill('QA FIRST');
  await addPatient(page);
  const f = id => field(page,id,1);
  await f('f_name').fill('QA SECOND');
  await f('f_dob').fill('02032000');
  await f('f_duration').fill('3 days');
  await f('sectionsBtn').click();
  const dialog = page.locator('dialog[open]');
  await dialog.getByRole('button',{name:'Tests',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Tests');
  assert.equal(await page.locator('#housePatientNav [aria-current="true"]').innerText(),'QA SECOND');
  assert.equal(await f('pinName').innerText(),'QA SECOND');
  assert.equal(await f('pinDob').innerText(),'DOB 02/03/2000');
  assert.match(await f('copyBtn').evaluate(el=>getComputedStyle(el,'::after').content),/QA SECOND/);
  await f('sectionsBtn').click();
  await dialog.getByRole('button',{name:'Back to Duration'}).click();
  assert.equal((await focused(page)).id,'f_duration');
  await page.locator('#housePatientNav button').first().click();
  assert.equal(await page.locator('#housePatientNav [aria-current="true"]').innerText(),'QA FIRST');
});

test('Running tests have independent editable start times and survive reload without adding text to Teams', async page => {
  await field(page,'f_name').fill('QA CLOCK');
  await rapid(page,'flu','running');
  await rapid(page,'strep','running');
  const row = id => patient(page).locator('.testrow[data-item="'+id+'"]');
  const clock = id => row(id).locator('.test-clock');
  const start = id => clock(id).getAttribute('data-start');
  const strep = await start('strep'), note = await preview(page);
  await clock('flu').getByText('Edit start time').click();
  const dialog = page.locator('dialog[open]');
  const time = dialog.locator('input');
  const local = mins => page.evaluate(n=>{
    const d = new Date(Date.now()+n*60000);
    return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
  },mins);
  await time.fill(await local(10));
  await dialog.getByText('Save start time').click();
  assert.match(await dialog.innerText(),/future/);
  await time.fill(await local(-8));
  await dialog.getByText('Save start time').click();
  const flu = await start('flu');
  assert.match(await clock('flu').innerText(),/[89] min/);
  assert.equal(await start('strep'),strep);
  assert.equal(await preview(page),note);
  await page.reload();
  await restoreShift(page);
  assert.equal(await start('flu'),flu);
  assert.equal(await start('strep'),strep);
  await row('flu').getByRole('radio',{name:'Positive',exact:true}).click();
  assert.equal(await clock('flu').isVisible(),false);
  assert.equal(await clock('strep').isVisible(),true);
});

(async () => {
  const browser = await chromium.launch(launchOptions);
  try {
    for(const entry of cases){
      const context = await browser.newContext({serviceWorkers:'block', viewport:entry.viewport || {width:820, height:1180}, hasTouch:true, locale:'en-US', timezoneId:'America/New_York'});
      context.setDefaultTimeout(10000);
      await context.route('**/*', route => route.request().url() === url
        ? route.fulfill({body:html, contentType:'text/html; charset=utf-8'})
        : route.abort());
      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {value:{writeText:() => Promise.resolve()}});
      });
      if(entry.keyboard) await context.addInitScript(() => {
        const viewport = new EventTarget();
        Object.assign(viewport, {width:innerWidth, height:innerHeight, offsetTop:0, offsetLeft:0, scale:1});
        Object.defineProperty(window, 'visualViewport', {configurable:true, value:viewport});
        window.__viewport = viewport;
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
  console.log((cases.length - failed) + '/' + cases.length + ' second ease-of-use checks passed.');
  if(failed) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
