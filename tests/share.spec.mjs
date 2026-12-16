import { readFile } from 'node:fs/promises';
import { test, expect, home, lobby, enter, start, button, stored, scores, capture } from './support.mjs';

async function finish(page) {
  await home(page, { week: 6, freeze: true });
  await lobby(page);
  await enter(page, 'ocean');
  await start(page);
  await page.clock.runFor(2500);
  await button(page, '일시정지').tap();
  await button(page, '기록 저장하고 마치기').tap();
  await expect(button(page, '결과 캡처')).toBeEnabled();
  await expect(page.locator('.result-image')).toBeVisible();
  await page.clock.runFor(200);
}

test('share the same complete PNG as the downloaded result without settling twice', async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', {
      value: ({ files }) => files.length === 1 && files[0].type === 'image/png',
    });
    Object.defineProperty(navigator, 'share', {
      value: async (data) => {
        const file = data.files[0];
        const bytes = await file.arrayBuffer();
        const screen = await (await fetch(document.querySelector('.result-image').src)).arrayBuffer();
        window.shared = {
          keys: Object.keys(data),
          name: file.name,
          bytes: bytes.byteLength,
          same:
            bytes.byteLength === screen.byteLength &&
            new Uint8Array(bytes).every((v, i) => v === new Uint8Array(screen)[i]),
        };
      },
    });
  });
  await finish(page);
  const state = await stored(page),
    best = await stored(page, scores);
  const image = page.locator('.result-image');
  await expect.poll(() => image.evaluate((el) => el.naturalWidth)).toBe(1080);
  await capture(page, info, 'record');
  const downloadEvent = page.waitForEvent('download');
  await button(page, '결과 캡처').tap();
  const download = await downloadEvent;
  const png = await readFile(await download.path());
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(png.readUInt32BE(16)).toBe(1080);
  expect(png.readUInt32BE(20)).toBeGreaterThan(850);
  expect(download.suggestedFilename()).toContain('바닷속 탐험-' + best.ocean + '점.png');
  await button(page, '카톡 공유').tap();
  await expect
    .poll(() => page.evaluate(() => window.shared))
    .toEqual({ keys: ['files'], name: download.suggestedFilename(), bytes: png.length, same: true });
  expect(await stored(page)).toEqual(state);
  expect(await stored(page, scores)).toEqual(best);
  const url = await image.getAttribute('src');
  await button(page, '한 번 더').tap();
  await expect(image).toHaveCount(0);
  expect(
    await page.evaluate(
      (url) =>
        fetch(url).then(
          () => true,
          () => false
        ),
      url
    )
  ).toBe(false);
});

test('small phone can dismiss sharing and recover from rejected or unavailable file sharing', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.addInitScript(() => {
    window.shareMode = 'AbortError';
    Object.defineProperty(navigator, 'canShare', { value: () => window.shareMode !== 'unsupported' });
    Object.defineProperty(navigator, 'share', {
      value: async () => {
        if (window.shareMode === 'unsupported') throw Error('unexpected share');
        throw new DOMException('test', window.shareMode);
      },
    });
  });
  await finish(page);
  const share = button(page, '카톡 공유');
  const notice = page.locator('.record-actions [role=status]');
  await expect(share).toBeInViewport();
  await share.tap();
  await expect(notice).toContainText('공유창에서');
  await expect(share).toBeEnabled();
  await page.evaluate(() => {
    window.shareMode = 'NotAllowedError';
  });
  await share.tap();
  await expect(notice).toContainText('첨부해 주세요');
  await page.evaluate(() => {
    window.shareMode = 'unsupported';
  });
  await share.tap();
  await expect(notice).toContainText('첨부해 주세요');
  await expect(button(page, '결과 캡처')).toBeEnabled();
  await capture(page, info, 'small');
  expect(
    await page.locator('.arcade-scroll').evaluate((el) => el.scrollWidth - el.clientWidth)
  ).toBeLessThanOrEqual(1);
  await button(page, '복쮸 보러 가기').tap();
  await expect(page.locator('.arc-result')).toHaveCount(0);
});

test('record stays readable if the phone cannot create a PNG', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = (cb) => cb(null);
  });
  await home(page, { freeze: true });
  await lobby(page);
  await enter(page, 'ocean');
  await start(page);
  await page.clock.runFor(2500);
  await button(page, '일시정지').tap();
  await button(page, '기록 저장하고 마치기').tap();
  await expect(page.locator('.arc-ribbon')).toBeVisible();
  await expect(page.getByLabel('공유할 기록')).toHaveValue(/바닷속 탐험[\s\S]+최고 기록/);
  await button(page, '한 번 더').tap();
});
