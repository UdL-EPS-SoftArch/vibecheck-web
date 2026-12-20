import { Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import type { Request, Route } from 'playwright';

When('I open the event form with the first subcategory request offline', async function () {
  await this.page.route('**/subcategories?size=200', (route: Route) => route.abort(), { times: 1 });
  await this.page.goto('http://localhost:3000/events/new');
});

When('I enter a draft title and retry loading subcategories', async function () {
  await this.page.fill('#title', 'Picnic draft');
  await this.page.getByRole('button', { name: 'Retry loading subcategories' }).click();
});

Then('I can select a subcategory and the title is preserved', async function () {
  await this.page.selectOption('#subcategory', { index: 1 });
  await expect(this.page.locator('#title')).toHaveValue('Picnic draft');
  await expect(this.page.locator('button[type="submit"]')).toBeEnabled();
});

When('I submit the event form twice in quick succession', async function () {
  this.eventPosts = 0;
  this.page.on('request', (request: Request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/events') {
      this.eventPosts++;
    }
  });
  await this.page.locator('#title').evaluate((input: Element) => {
    const form = input.closest('form')!;
    form.requestSubmit();
    form.requestSubmit();
  });
});

Then('only one event creation request was sent', function () {
  expect(this.eventPosts).toBe(1);
});

When('the next event creation returns an authentication error', async function () {
  await this.page.route('**/events', (route: Route) => route.request().method() === 'POST'
    ? route.fulfill({ status: 401, headers: { 'Access-Control-Allow-Origin': 'http://localhost:3000' } })
    : route.continue());
});

Then(/^the event title "([^"]*)" remains editable$/, async function (title: string) {
  await expect(this.page.locator('#title')).toHaveValue(title);
  await expect(this.page.locator('#title')).toBeEditable();
  await expect(this.page.locator('button[type="submit"]')).toBeEnabled();
});

When('I enter too many participants and a fractional cent', async function () {
  await this.page.fill('#maxParticipants', '2147483648');
  await this.page.fill('#estimatedCost', '1.005');
});
