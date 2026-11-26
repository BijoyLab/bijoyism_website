import {test, expect, type BrowserContext, type Page} from '@playwright/test';

const sourceKey = 'bijoyism-purchase-source-v1';
const models = [
  ['td01', 'td01-animal-discovery', 'B0HCPQ373H'],
  ['td02', 'td02-color-duos', 'B0HCPFBKS3'],
  ['td03', 'td03-aqua-tones', 'B0HCPR7VQM'],
];

// The real production app runs locally. Only the settings response and event
// receiver are controlled fixtures; every external request is intercepted.
async function instrument(context: BrowserContext, {enabled = true, gpc = false, denied = false, beaconFails = false} = {}) {
  const reports: Record<string, unknown>[] = [];
  const destinations: string[] = [];
  await context.addInitScript(({sourceKey, gpc, denied, beaconFails}) => {
    Object.defineProperty(navigator, 'globalPrivacyControl', {value: gpc});
    const state = {sourceAccesses: 0, events: [] as unknown[]};
    Object.assign(window, {purchaseTest: state});
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
    Storage.prototype.getItem = function(key) {if (key === sourceKey) state.sourceAccesses++; return get.call(this, key);};
    Storage.prototype.setItem = function(key, value) {if (key === sourceKey) state.sourceAccesses++; return set.call(this, key, value);};
    if (denied) Object.defineProperty(window, 'sessionStorage', {get() {state.sourceAccesses++; throw new DOMException('Test storage denied', 'SecurityError');}});
    if (beaconFails) Object.defineProperty(navigator, 'sendBeacon', {value: () => false});
    document.addEventListener('bijoyism:purchase-click', event => state.events.push((event as CustomEvent).detail));
  }, {sourceKey, gpc, denied, beaconFails});
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.hostname !== '127.0.0.1') {
      destinations.push(request.url());
      return route.fulfill({contentType: 'text/html', body: '<title>Intercepted test destination</title>'});
    }
    if (url.pathname === '/api/purchase-events/') {
      if (request.method() === 'POST') {
        reports.push(request.postDataJSON());
        return route.fulfill({status: 202, json: {accepted: true}});
      }
      return route.fulfill({json: {enabled}});
    }
    return route.continue();
  });
  return {reports, destinations};
}

async function ready(page: Page, path: string) {
  const settings = page.waitForResponse(r => r.url().endsWith('/api/purchase-events/') && r.request().method() === 'GET');
  await page.goto(path);
  await expect(page.locator('[data-ready="true"]')).toBeVisible();
  await settings;
  // Let the real settings promise settle before interacting with a purchase.
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

async function buy(page: Page, productId: string) {
  const popup = page.waitForEvent('popup');
  await page.locator(`a[data-purchase-platform="amazon"][data-purchase-product="${productId}"]`).first().click();
  const destination = await popup;
  await destination.waitForLoadState('domcontentloaded');
  await expect.poll(() => page.evaluate(() => (window as unknown as {purchaseTest: {events: unknown[]}}).purchaseTest.events.length)).toBe(1);
  await destination.close();
}

for (const [id, slug, asin] of models) {
  test(`tagged landing survives real navigation to ${id} with the correct Amazon destination`, async ({page, context}, info) => {
    const observed = await instrument(context);
    await ready(page, '/en/?utm_source=creator&utm_medium=video&utm_campaign=browser_qa&email=do-not-collect');
    await expect.poll(() => page.evaluate(key => JSON.parse(sessionStorage.getItem(key) || 'null')?.campaign, sourceKey)).toBe('browser_qa');
    const settings = page.waitForResponse(r => r.url().endsWith('/api/purchase-events/'));
    // Use a real same-origin document link and navigation, without tagged URL.
    await page.locator('.hero .actions a[href="/en/products/"]').click();
    await settings;
    await expect(page).toHaveURL(/\/en\/products\/$/);
    const nextSettings = page.waitForResponse(r => r.url().endsWith('/api/purchase-events/'));
    await page.locator(`main a[href="/en/products/${slug}/"]`).first().click();
    await nextSettings;
    await expect(page.locator('[data-ready="true"]')).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/en/products/${slug}/$`));
    if (id === 'td01') await page.screenshot({path: info.outputPath('product-before-purchase.png'), fullPage: false});
    await buy(page, id);
    await expect.poll(() => observed.reports.length).toBe(1);
    const report = observed.reports[0];
    expect(report).toMatchObject({productId: id, source: 'creator', medium: 'video', campaign: 'browser_qa', attributionStatus: 'unverified', attributed: null});
    expect(report.destination).toBe(`https://www.amazon.com/dp/${asin}`);
    expect(JSON.stringify(report)).not.toContain('do-not-collect');
    expect(observed.destinations.some(url => new URL(url).pathname === `/dp/${asin}`)).toBe(true);
    await info.attach('local-event.json', {body: JSON.stringify(report, null, 2), contentType: 'application/json'});
  });
}

for (const [name, options] of [['disabled', {enabled: false}], ['GPC', {gpc: true}]] as const) {
  test(`${name} sends no purchase report and never accesses source storage`, async ({page, context}) => {
    const observed = await instrument(context, options);
    await ready(page, '/en/products/td01-animal-discovery/?utm_source=creator');
    await buy(page, 'td01');
    await page.waitForTimeout(150);
    expect(observed.reports).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as {purchaseTest: {sourceAccesses: number}}).purchaseTest.sourceAccesses)).toBe(0);
    expect(observed.destinations.some(url => url.includes('/dp/B0HCPQ373H'))).toBe(true);
  });
}

test('denied storage still opens the correct product and reports the current tagged source', async ({page, context}) => {
  const observed = await instrument(context, {denied: true});
  await ready(page, '/zh/products/td03-aqua-tones/?utm_source=local_test');
  await buy(page, 'td03');
  await expect.poll(() => observed.reports.length).toBe(1);
  expect(observed.reports[0]).toMatchObject({productId: 'td03', language: 'zh-CN', source: 'local_test', attributed: null});
  expect(observed.destinations.some(url => url.includes('/dp/B0HCPR7VQM'))).toBe(true);
});

test('failed beacon falls back to fetch without duplicate reporting', async ({page, context}) => {
  const observed = await instrument(context, {beaconFails: true});
  await ready(page, '/en/products/td01-animal-discovery/?utm_source=local_fallback');
  await buy(page, 'td01');
  await expect.poll(() => observed.reports.length).toBe(1);
  expect(observed.reports[0]).toMatchObject({source: 'local_fallback', attributionStatus: 'unverified', attributed: null});
});
