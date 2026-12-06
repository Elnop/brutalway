import { axeViolations, expect, test } from '#src/playwrightFixtures.ts';

test('axe lists the violations of a page', async ({ page }) => {
  await page.setContent('<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main><img src="data:," id="logo"></main></body></html>');
  expect(await axeViolations(page)).toContain('image-alt: #logo');
});

test('axe finds nothing on a clean page', async ({ page }) => {
  await page.setContent('<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main><h1>Clean</h1></main></body></html>');
  expect(await axeViolations(page)).toStrictEqual([]);
});

test('axe reads the colors a transition ends on, not the ones it passes through', async ({ page }) => {
  await page.setContent('<!doctype html><html lang="en"><head><title>Fixture</title><style>p { color: #fff; transition: color 30s linear; } p.settled { color: #000; }</style></head><body><main><h1>Transition</h1><p id="note">A note</p></main></body></html>');
  await page.evaluate(() => document.getElementById('note')?.classList.add('settled'));
  expect(await axeViolations(page)).toStrictEqual([]);
});
