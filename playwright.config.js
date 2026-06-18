/**
 * playwright.config.js
 * --------------------------------------------------------------------------
 * Central Playwright settings consumed by the framework's PlaywrightManager.
 *
 * NOTE: Because tests are orchestrated by Cucumber (not the Playwright test
 * runner), this file exports a plain options object rather than using
 * `defineConfig`. PlaywrightManager reads these values when launching
 * browsers and creating contexts, keeping all browser tuning in one place.
 * --------------------------------------------------------------------------
 */
require('dotenv').config({ path: `.env.${process.env.ENV || 'qa'}` });

const isCI = !!process.env.CI;

module.exports = {
  // Default browser engine. Overridable via BROWSER env var (chrome|firefox|edge).
  browser: process.env.BROWSER || 'chrome',

  // Headless in CI, headed locally unless HEADLESS is explicitly set.
  headless: process.env.HEADLESS
    ? process.env.HEADLESS === 'true'
    : isCI,

  // Slow motion (ms) for local debugging.
  slowMo: Number(process.env.SLOWMO || 0),

  // Global timeouts (ms).
  timeout: Number(process.env.TIMEOUT || 30000),
  navigationTimeout: Number(process.env.NAV_TIMEOUT || 30000),

  // Viewport applied to every browser context.
  viewport: { width: 1366, height: 768 },

  // Artifacts.
  video: {
    dir: 'videos',
    size: { width: 1366, height: 768 },
  },
  screenshotDir: 'screenshots',

  // Launch arguments per engine.
  launchArgs: ['--start-maximized', '--disable-dev-shm-usage'],

  // Whether to ignore HTTPS errors (handy for self-signed UAT/dev certs).
  ignoreHTTPSErrors: true,
};
