/**
 * features/support/world.js
 * --------------------------------------------------------------------------
 * Custom Cucumber World. A fresh instance is created per scenario and is the
 * `this` context inside every step. It owns the PlaywrightManager, the active
 * page, and lazily-instantiated page objects, so steps stay clean.
 *
 * setDefaultTimeout raises the per-step timeout to accommodate real browser
 * launches and navigations.
 * --------------------------------------------------------------------------
 */
const { setWorldConstructor, setDefaultTimeout } = require('@cucumber/cucumber');
const PlaywrightManager = require('../../utils/playwrightManager');
const LoginPage = require('../../pages/LoginPage');
const config = require('../../utils/config');
const logger = require('../../utils/logger');

// Allow up to 60s per step (browser launch + navigation can be slow on CI).
setDefaultTimeout(60 * 1000);

class CustomWorld {
  /**
   * @param {object} options - Cucumber-provided options (attach, parameters...).
   */
  constructor({ attach, parameters }) {
    this.attach = attach; // used to embed screenshots into reports
    this.parameters = parameters;
    this.config = config;
    this.logger = logger;

    this.manager = new PlaywrightManager();
    this.page = null;

    // Page-object cache (populated after the page exists).
    this._pages = {};
  }

  /**
   * Initialise browser + context + page for the scenario.
   */
  async init(browserName) {
    await this.manager.launchBrowser(browserName);
    this.page = await this.manager.newContextAndPage();
    return this.page;
  }

  /**
   * Lazy LoginPage accessor.
   */
  get loginPage() {
    if (!this._pages.loginPage) {
      this._pages.loginPage = new LoginPage(this.page);
    }
    return this._pages.loginPage;
  }

  /**
   * Tear down the browser for the scenario.
   */
  async destroy() {
    await this.manager.close();
    this.page = null;
    this._pages = {};
  }
}

setWorldConstructor(CustomWorld);

module.exports = CustomWorld;
