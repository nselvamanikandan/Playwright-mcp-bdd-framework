/**
 * utils/playwrightManager.js
 * --------------------------------------------------------------------------
 * Thin wrapper around Playwright that centralises browser launch, context
 * and page lifecycle. Keeping this logic out of the hooks/steps means the
 * rest of the framework never imports Playwright directly — making it easy
 * to swap engines, tweak launch args, or run cross-browser.
 *
 * Supported engines (BROWSER env / config.browser):
 *   - chrome  -> chromium (channel: chrome)
 *   - edge    -> chromium (channel: msedge)
 *   - firefox -> firefox
 *   - chromium-> bundled chromium (CI-safe default)
 * --------------------------------------------------------------------------
 */
const { chromium, firefox } = require('playwright');
const pwConfig = require('../playwright.config');
const logger = require('./logger');

class PlaywrightManager {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
  }

  /**
   * Resolve the engine + launch options for the requested browser name.
   */
  _resolveLauncher(browserName) {
    const name = (browserName || pwConfig.browser).toLowerCase();
    const common = {
      headless: pwConfig.headless,
      slowMo: pwConfig.slowMo,
      args: pwConfig.launchArgs,
    };

    switch (name) {
      case 'firefox':
        return { engine: firefox, options: { ...common, args: [] } };
      case 'edge':
        return { engine: chromium, options: { ...common, channel: 'msedge' } };
      case 'chromium':
        return { engine: chromium, options: common };
      case 'chrome':
      default:
        return { engine: chromium, options: { ...common, channel: 'chrome' } };
    }
  }

  /**
   * Launch a fresh browser for the given engine.
   */
  async launchBrowser(browserName) {
    const { engine, options } = this._resolveLauncher(browserName);
    logger.info(`Launching browser: ${browserName || pwConfig.browser} (headless=${options.headless})`);
    try {
      this.browser = await engine.launch(options);
    } catch (err) {
      // Channel (real Chrome/Edge) may be unavailable on CI — fall back to chromium.
      logger.warn(`Branded channel launch failed (${err.message}). Falling back to bundled chromium.`);
      this.browser = await chromium.launch({
        headless: options.headless,
        slowMo: options.slowMo,
        args: options.args,
      });
    }
    return this.browser;
  }

  /**
   * Create a new isolated context (with video recording) + page.
   */
  async newContextAndPage() {
    if (!this.browser) {
      throw new Error('Browser not launched. Call launchBrowser() first.');
    }
    this.context = await this.browser.newContext({
      viewport: pwConfig.viewport,
      ignoreHTTPSErrors: pwConfig.ignoreHTTPSErrors,
      recordVideo: { dir: pwConfig.video.dir, size: pwConfig.video.size },
    });
    this.context.setDefaultTimeout(pwConfig.timeout);
    this.context.setDefaultNavigationTimeout(pwConfig.navigationTimeout);

    this.page = await this.context.newPage();
    logger.debug('New browser context and page created.');
    return this.page;
  }

  getPage() {
    return this.page;
  }

  /**
   * Gracefully tear everything down.
   */
  async close() {
    try {
      if (this.context) await this.context.close();
      if (this.browser) await this.browser.close();
      logger.debug('Browser context and browser closed.');
    } catch (err) {
      logger.error(`Error during browser cleanup: ${err.message}`);
    } finally {
      this.page = null;
      this.context = null;
      this.browser = null;
    }
  }
}

module.exports = PlaywrightManager;
