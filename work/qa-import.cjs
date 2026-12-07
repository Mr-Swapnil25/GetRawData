const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');

const origin = process.env.FIELDBOOK_QA_ORIGIN || 'http://127.0.0.1:4173';
if (new URL(origin).hostname !== '127.0.0.1') throw new Error('Preview must run on loopback.');
const fixtureDir = path.resolve(__dirname, '../outputs/mobile/public/examples');
const practice = JSON.parse(fs.readFileSync(path.join(fixtureDir, 'practice-v1.json')));
const strict = JSON.parse(fs.readFileSync(path.join(fixtureDir, 'strict-v1.json')));
const button = (page, name) => page.getByRole('button', {name, exact: true});
const heading = (page, name) => page.getByRole('heading', {name, exact: true});
const passed = [];
function pass(name) { passed.push(name); console.log('PASS ' + name); }

async function showProjects(page) {
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('button', {name: 'Projects'}).click();
  await heading(page, 'Projects').waitFor();
}
async function upload(page, value, expected, isError = false) {
  const file = typeof value === 'string' ? value : JSON.stringify(value);
  await page.locator('input[type=file]').setInputFiles({
    name: 'quality-check.json', mimeType: 'application/json', buffer: Buffer.from(file),
  });
  await page.getByRole(isError ? 'alert' : 'status').filter({hasText: expected}).first().waitFor();
}
function href(page, id, purpose) {
  const query = new URLSearchParams({page, id});
  if (purpose) query.set('purpose', purpose);
  return origin + '/?' + query;
}
function taskId(spec, idx = 0) {
  return JSON.stringify([spec.clientSpecId, spec.revision, spec.tasks[idx].key]);
}
async function go(page, url, title) {
  await page.goto(url, {waitUntil: 'domcontentloaded'});
  await heading(page, title).waitFor();
}
async function account(page, name, code, consent) {
  await page.getByRole('navigation').getByRole('button', {name: 'Account'}).click();
  await page.getByLabel('Contributor name').fill(name);
  await page.getByRole('combobox').selectOption(code);
  await page.getByRole('checkbox').setChecked(consent);
  await button(page, 'Save profile').click();
  await page.getByRole('status').filter({hasText: /Profile saved/}).waitFor();
}

async function main() {
  const browser = await chromium.launch({executablePath: process.env.FIELDBOOK_CHROME ||
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: true});
  const context = await browser.newContext({viewport:{width:390,height:844}, isMobile:true, hasTouch:true});
  const external = [], errors = [];
  await context.route(/^https?:\/\//, route => {
    if (new URL(route.request().url()).origin !== origin) {
      external.push(route.request().url());
      return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(origin, {waitUntil: 'domcontentloaded'});
    await button(page, 'Open project brief').click();
    await heading(page, 'Precision assembly').waitFor();
    assert.equal(await button(page, 'Accept project').isDisabled(), true);
    await page.getByRole('checkbox').check();
    await button(page, 'Accept project').click();
    await heading(page, 'Set up your fieldbook').waitFor();
    await page.getByLabel('Contributor name').fill('Fixture contributor');
    await page.getByRole('combobox').selectOption('GB');
    assert.equal(await page.getByRole('checkbox').evaluate(el => el.validity.valueMissing), true);
    await page.getByRole('checkbox').check();
    await button(page, 'Save and return to brief').click();
    await heading(page, 'Precision assembly').waitFor();
    await page.getByRole('checkbox').check();
    await button(page, 'Accept project').click();
    await button(page, 'Open camera').waitFor();
    pass('Explicit local consent and project acceptance, followed by a pinned practice assignment');

    await showProjects(page);
    await upload(page, practice, /already in Projects/);
    const fresh = structuredClone(practice);
    fresh.clientSpecId = 'qa-region';
    fresh.tasks[0].title = 'Region-restricted practice';
    fresh.tasks[0].countries = ['IN'];
    fresh.tasks[1].title = 'Second QA activity';
    await upload(page, fresh, /Imported 2/);
    await page.getByRole('searchbox').fill('qa activity');
    await page.getByRole('button', {name:/Second QA activity/}).waitFor();
    assert.equal(await page.getByRole('button', {name:/Precision assembly/}).count(), 0);
    await page.getByRole('searchbox').fill('');
    await upload(page, Object.fromEntries(Object.entries(fresh).reverse()), /already in Projects/);
    const conflict = structuredClone(fresh);
    conflict.tasks[0].title = 'Unexpected replacement';
    await upload(page, conflict, /Revision conflict/, true);
    await upload(page, '{"schemaVersion":', /invalid JSON/i, true);
    await upload(page, {...fresh, schemaVersion:99}, /schemaVersion/, true);
    const invalid = structuredClone(fresh);
    invalid.tasks[0].instructions = [];
    await upload(page, invalid, /tasks\/0\/instructions.*precision-assembly/, true);
    await upload(page, ' '.repeat(128*1024+1), /size limit/i, true);
    await page.getByRole('button', {name:/^Region-restricted practice/}).click();
    await heading(page, fresh.tasks[0].title).waitFor();
    await page.getByRole('checkbox').check();
    assert.equal(await button(page, 'Accept project').isDisabled(), true);
    assert.match(await page.locator('main').innerText(), /country/i);
    pass('Local two-template import, search, idempotent reimport, conflict, malformed/oversize diagnostics and country gate');

    for (const purpose of ['qualification', 'practice']) {
      await go(page, href('camera', taskId(strict), purpose), 'Capture unavailable');
    }
    await go(page, href('brief', taskId(strict)), 'Fold a towel');
    await page.getByText('Device cannot verify timing', {exact: true}).waitFor();
    assert.equal(await button(page, 'Open camera').count(), 0);
    await go(page, href('camera', taskId(fresh,1), 'practice'), 'Capture unavailable');
    pass('Strict task blocks both direct camera routes; unaccepted practice is blocked');

    await account(page, 'Fixture contributor', 'IN', true);
    await go(page, href('brief', taskId(fresh)), fresh.tasks[0].title);
    await page.getByRole('checkbox').check();
    await button(page, 'Accept project').click();
    await button(page, 'Open camera').waitFor();
    await go(page, href('brief', taskId(fresh,1)), fresh.tasks[1].title);
    await page.getByRole('checkbox').check();
    await button(page, 'Accept project').click();
    await button(page, 'Start qualification').waitFor();
    await go(page, href('camera', taskId(fresh,1), 'practice'), 'Capture unavailable');
    await page.goto(href('camera', taskId(fresh,1), 'qualification'));
    await button(page, 'Enable camera').waitFor();
    pass('Required qualification blocks practice and exposes the preflight for the qualification duration');

    await go(page, href('brief', taskId(fresh)), fresh.tasks[0].title);
    await account(page, 'Fixture contributor', 'GB', true);
    await go(page, href('brief', taskId(fresh)), fresh.tasks[0].title);
    assert.equal(await button(page, 'Open camera').isDisabled(), true);
    await go(page, href('camera', taskId(fresh), 'practice'), 'Capture unavailable');
    await account(page, 'Fixture contributor', 'IN', false);
    await go(page, href('camera', taskId(fresh), 'practice'), 'Capture unavailable');
    await account(page, 'Fixture contributor', 'IN', true);
    pass('Country changes and withdrawn profile consent block previously accepted capture routes');

    const newRevision = structuredClone(fresh);
    newRevision.revision = 2;
    newRevision.tasks[0].title = 'New revision of practice';
    await showProjects(page);
    await upload(page, newRevision, /Imported 2/);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await context.setOffline(true);
    await go(page, href('brief', taskId(fresh)), fresh.tasks[0].title);
    await button(page, 'Open camera').waitFor();
    assert.equal(await button(page, 'Open camera').isEnabled(), true);
    await button(page, 'Open camera').click();
    await button(page, 'Enable camera').waitFor();
    await go(page, href('brief', taskId(newRevision)), newRevision.tasks[0].title);
    await page.getByRole('checkbox').check();
    assert.equal(await button(page, 'Accept project').isDisabled(), true);
    assert.match(await page.locator('main').innerText(), /Reconnect to accept/);
    pass('Offline deep-link reload restores assigned old revision and camera preflight; new revision still needs online acceptance');
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({browser:browser.version(), origin, passed, pageErrors:errors, externalRequests:external}));
  } catch (error) {
    console.error(JSON.stringify({url:page.url(), body:(await page.locator('body').innerText()).slice(0,2000), passed, errors, external}));
    throw error;
  } finally { await context.close(); await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
