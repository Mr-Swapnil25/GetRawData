// Run against the exported app with Playwright available in the test environment.
// The virtual camera is a Chromium test device. The app still uses the browser recorder.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.FIELDBOOK_ORIGIN || 'http://127.0.0.1:4173';

async function test() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-fake-device-for-media-stream=fps=30', '--use-fake-ui-for-media-stream'],
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['camera'] });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const failures = [], measurements = [];
  page.on('pageerror', error => failures.push(error.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const brief = async () => {
    await page.goto(base + '/?page=projects');
    await page.getByRole('button', { name: /Precision assembly/ }).click();
  };
  const open = async name => {
    await button(name).click();
    await page.getByText('Live preview', { exact: true }).waitFor();
    const checkbox = page.getByRole('checkbox');
    if (await checkbox.count()) await checkbox.check();
  };
  async function start() {
    await button('Start recording').click();
    await button('Stop recording').waitFor();
  }
  async function save() {
    await start();
    await page.getByText('Minimum duration reached').waitFor();
    await button('Stop recording').click();
    const player = page.locator('video[aria-label="Recorded video"]');
    await player.waitFor();
    const observed = await player.evaluate(async element => {
      element.muted = true;
      await element.play();
      const bytes = (await (await fetch(element.currentSrc)).blob()).size;
      return { width: element.videoWidth, height: element.videoHeight, bytes };
    });
    assert.ok(observed.bytes > 0 && observed.width > 0 && observed.height > 0);
    measurements.push(observed);
    return new URL(page.url()).searchParams.get('id');
  }
  try {
    await page.goto(base + '/?page=account');
    await page.getByLabel('Contributor name').fill('Synthetic camera tester');
    await page.getByRole('combobox').selectOption('IN');
    await page.getByRole('checkbox').check();
    await button('Save profile').click();
    await page.getByText('Profile saved', { exact: false }).first().waitFor({ timeout: 1500 }).catch(() => {});
    await brief();
    await page.getByRole('checkbox').check();
    await button('Accept project').click();
    await button('Open camera').click();
    await open('Enable camera');
    await button('Start recording').click();
    await button('Cancel countdown').click();
    assert.equal(await button('Start recording').isEnabled(), true);
    const first = await save();
    await page.reload();
    await page.locator('video[aria-label="Recorded video"]').waitFor();
    await button('Record another take').click();
    await open('Enable camera');
    await start();
    // Stopping a track programmatically omits its ended event. Deliver that event
    // explicitly to exercise the physical-camera-loss path in Chromium.
    await page.locator('video').evaluate(element => {
      const track = element.srcObject.getVideoTracks()[0];
      track.stop();
      track.dispatchEvent(new Event('ended'));
    });
    await page.getByRole('alert').filter({ hasText: 'interrupted' }).waitFor();
    await open('Reopen camera');
    const second = await save();
    assert.ok(first && second && first !== second);
    await button('Delete recording').click();
    await button('Keep take').click();
    await button('Delete recording').click();
    await button('Delete take').click();
    await page.waitForURL(/page=recordings/);
    assert.equal(await page.getByRole('button', { name: /Precision assembly.*Saved/ }).count(), 1);
    assert.equal(await page.getByRole('button', { name: /Precision assembly.*Unfinished/ }).count(), 1);
    await page.getByRole('button', { name: /Precision assembly.*Saved/ }).click();
    assert.equal(new URL(page.url()).searchParams.get('id'), first);
    assert.deepEqual(failures, []);
    console.log(JSON.stringify({ browser: browser.version(), captureSource: 'Chromium synthetic camera', measurements,
      passed: ['countdown cancellation', 'record and stop', 'encode, save, decode and play', 'reload saved draft',
        'interruption', 'retake', 'cancel deletion', 'delete only selected take'], pageErrors: failures }));
  } catch (error) {
    console.error(page.url(), (await page.locator('body').innerText()).slice(0, 1800));
    throw error;
  } finally { await browser.close(); }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
