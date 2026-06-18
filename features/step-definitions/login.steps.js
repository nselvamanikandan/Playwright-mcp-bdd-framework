/**
 * features/step-definitions/login.steps.js
 * --------------------------------------------------------------------------
 * Glue between Gherkin steps and the LoginPage object. Steps contain NO
 * selectors or Playwright calls directly — they delegate to the page object,
 * keeping the BDD layer readable and the automation maintainable.
 *
 * Assertions use Node's built-in `assert` (no extra dependency required).
 * --------------------------------------------------------------------------
 */
const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const testData = require('../../utils/testData');

// ---------------------------------------------------------------------------
// GIVEN
// ---------------------------------------------------------------------------
Given('User launches the application', async function () {
  await this.loginPage.open();
});

// ---------------------------------------------------------------------------
// WHEN
// ---------------------------------------------------------------------------
When('User enters valid username and password', async function () {
  await this.loginPage.enterCredentials(
    testData.validUser.username,
    testData.validUser.password
  );
});

When(
  'User enters username {string} and password {string}',
  async function (username, password) {
    await this.loginPage.enterCredentials(username, password);
  }
);

When('User clicks on Login button', async function () {
  await this.loginPage.clickLogin();
});

// ---------------------------------------------------------------------------
// THEN
// ---------------------------------------------------------------------------
Then('User should be redirected to Dashboard page', async function () {
  const loaded = await this.loginPage.isDashboardLoaded();
  assert.strictEqual(
    loaded,
    true,
    'Expected the Dashboard/Inventory page to load after successful login.'
  );

  const title = await this.loginPage.getDashboardTitle();
  assert.strictEqual(
    title,
    testData.expected.dashboardTitle,
    `Expected dashboard title "${testData.expected.dashboardTitle}" but got "${title}".`
  );
});

Then('User should see an error message {string}', async function (expectedMessage) {
  const actual = await this.loginPage.getErrorMessage();
  assert.strictEqual(
    actual,
    expectedMessage,
    `Expected error "${expectedMessage}" but got "${actual}".`
  );
});
