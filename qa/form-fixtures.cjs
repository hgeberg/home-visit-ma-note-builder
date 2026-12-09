'use strict';
// Build pre-existing saved forms for compatibility tests. The application no
// longer has controls for changing form definitions at runtime.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function defaultLayout(){
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const section = (start, end) => {
    const a = html.indexOf(start), b = html.indexOf(end, a);
    if(a < 0 || b < 0) throw Error('Default-form fixture source unavailable');
    return html.slice(a, b);
  };
  const env = {PHARMACY_PRESETS:['Madison', 'Westgate', 'Maple', 'Refuah'], DEFAULT_BASE:12};
  vm.createContext(env);
  vm.runInContext(section('function chips(str){', 'function listItems(') +
    section('function defaultLayout(){', '\nconst WHEN_TEXT =') + '\nfixture = defaultLayout();', env);
  return JSON.parse(JSON.stringify(env.fixture));
}

async function installSavedLayout(page, layout){
  await page.evaluate(layout => {
    localStorage.setItem('hvnb_current_layout', JSON.stringify(layout));
    sessionStorage.removeItem('hvnb_current_draft');
  }, layout);
  await page.reload();
}

// Flow regressions may intentionally leave clinical fields blank. Acknowledge
// the real reminder so their clipboard/storage assertions still exercise Copy.
async function acknowledgeCopyWarning(page){
  const warning = page.getByRole('button', {name:/^Copy anyways?$/});
  if(await warning.count()) await warning.click();
}

// Clear everything asks first when the shift has visits that are not in a saved PDF. Checks about
// clearing itself answer the real question with Clear without saving.
async function answerClearQuestion(page){
  const question = page.locator('#clearUnsavedDialog');
  if(await question.isVisible()) await question.locator('#unsavedClear').click();
}

// From v9.6.0 Clear shift sits in Patients Seen, so checks open that view before pressing it. After a
// confirmed clear the app returns to Visit by itself; after Cancel, `showVisit` goes back to the forms.
async function pressClearShift(page){
  if(await page.locator('#view-seen').getAttribute('aria-selected') !== 'true') await page.locator('#view-seen').click();
  await page.locator('#clearShiftBtn').click();
}
async function showVisit(page){
  if(await page.locator('#view-patients').getAttribute('aria-selected') !== 'true') await page.locator('#view-patients').click();
}

// New house shows once per screen from v9.6.0: under the Teams message on wider screens, in the bottom
// bar on phones, and in the house toolbar while every patient in the house is collapsed.
function newHouseButton(page){
  return page.locator('[data-local-id="messageNewHouseBtn"]:visible, #phoneNewHouseBtn:visible, #newHouseBtn:visible').first();
}
async function pressNewHouse(page){
  await newHouseButton(page).click();
}

// From v9.7.0 a same-day reload in the only open window restores the shift by itself. Another open
// window, an earlier day's shift or two different saved copies still ask. `restoreShift` presses Restore
// when the question shows, and otherwise waits until the shift is back.
async function restoreShift(page, {timeout = 15000} = {}){
  const question = page.locator('#dialogHosts dialog[open]').getByRole('button', {name:/^Restore (this visit|all)/});
  const restored = page.locator('#shiftStatus').filter({hasText:/^Restored your shift/});
  await question.or(restored).first().waitFor({timeout});
  if(await question.count()) await question.first().click();
}
// A browser that cannot reach its other windows (no BroadcastChannel) asks before every restore, as
// all versions before v9.7.0 did. Checks about the question itself, such as Start fresh after a
// same-day reload, apply this to a page or a whole browser context before it opens the app.
async function askBeforeRestoring(target){
  await target.addInitScript(() => { delete window.BroadcastChannel; });
}

module.exports = {defaultLayout, installSavedLayout, acknowledgeCopyWarning, answerClearQuestion, pressClearShift, showVisit, newHouseButton, pressNewHouse, restoreShift, askBeforeRestoring};
