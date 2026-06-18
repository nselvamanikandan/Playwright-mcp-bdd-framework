/**
 * pages/BasePage.js
 * --------------------------------------------------------------------------
 * Parent of every Page Object. Encapsulates the common, reusable Playwright
 * interactions so individual pages stay thin and declarative. Each method
 * logs its intent (debug) and surfaces clear errors on failure.
 *
 * All concrete pages extend BasePage and receive the active Playwright
 * `page` via the constructor.
 * --------------------------------------------------------------------------
 */
const logger = require('../utils/logger');

class BasePage {
  /**
   * @param {import('playwright').Page} page - active Playwright page.
   */
  constructor(page) {
    if (!page) {
      throw new Error('BasePage requires a valid Playwright page instance.');
    }
    this.page = page;
  }

  /**
   * Navigate to a URL (absolute or relative to baseUrl already applied upstream).
   */
  async navigate(url) {
    logger.debug(`Navigating to: ${url}`);
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait until an element is attached and visible.
   */
  async waitForElement(selector, options = {}) {
    logger.debug(`Waiting for element: ${selector}`);
    await this.page.waitForSelector(selector, {
      state: 'visible',
      ...options,
    });
  }

  /**
   * Click an element after ensuring it is visible.
   */
  async click(selector) {
    logger.debug(`Clicking element: ${selector}`);
    await this.waitForElement(selector);
    await this.page.click(selector);
  }

  /**
   * Fill an input after ensuring it is visible. Clears existing value first.
   */
  async fill(selector, value) {
    const safeValue = value === undefined || value === null ? '' : String(value);
    logger.debug(`Filling "${selector}" with value of length ${safeValue.length}`);
    await this.waitForElement(selector);
    await this.page.fill(selector, safeValue);
  }

  /**
   * Return trimmed inner text of an element.
   */
  async getText(selector) {
    await this.waitForElement(selector);
    const text = (await this.page.textContent(selector)) || '';
    logger.debug(`Read text from "${selector}": ${text.trim()}`);
    return text.trim();
  }

  /**
   * Check visibility without throwing if absent.
   */
  async isVisible(selector) {
    const visible = await this.page.isVisible(selector).catch(() => false);
    logger.debug(`Visibility of "${selector}": ${visible}`);
    return visible;
  }

  /**
   * Select an option from a <select> dropdown by value or label.
   * @param {string} selector
   * @param {{value?: string, label?: string, index?: number}} option
   */
  async selectDropdown(selector, option) {
    logger.debug(`Selecting from dropdown "${selector}": ${JSON.stringify(option)}`);
    await this.waitForElement(selector);
    await this.page.selectOption(selector, option);
  }

  /**
   * Current page URL.
   */
  async getCurrentUrl() {
    return this.page.url();
  }

  /**
   * Current page title.
   */
  async getTitle() {
    return this.page.title();
  }

  /**
   * Capture a full-page screenshot buffer (used by hooks for failures).
   */
  async screenshotBuffer() {
    return this.page.screenshot({ fullPage: true });
  }
}

module.exports = BasePage;
