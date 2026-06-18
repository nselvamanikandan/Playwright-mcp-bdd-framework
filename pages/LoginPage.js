/**
 * pages/LoginPage.js
 * --------------------------------------------------------------------------
 * Page Object for the application's Login screen and the Dashboard landing
 * that follows a successful login. Locators are kept private to the class so
 * step definitions reference behaviour ("login as user"), never selectors.
 *
 * Demo target: https://www.saucedemo.com (swap selectors/URL for your app).
 * --------------------------------------------------------------------------
 */
const BasePage = require('./BasePage');
const config = require('../utils/config');
const testData = require('../utils/testData');
const logger = require('../utils/logger');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    // Centralised locators for this page.
    this.selectors = {
      usernameInput: '#user-name',
      passwordInput: '#password',
      loginButton: '#login-button',
      errorMessage: '[data-test="error"]',
      // Dashboard (post-login) markers.
      dashboardTitle: '.title',
      menuButton: '#react-burger-menu-btn',
    };
  }

  /**
   * Open the application login page.
   */
  async open() {
    logger.info(`Launching application: ${config.baseUrl}`);
    await this.navigate(config.baseUrl);
    await this.waitForElement(this.selectors.usernameInput);
  }

  async enterUsername(username) {
    await this.fill(this.selectors.usernameInput, username);
  }

  async enterPassword(password) {
    await this.fill(this.selectors.passwordInput, password);
  }

  async clickLogin() {
    logger.info('Clicking Login button.');
    await this.click(this.selectors.loginButton);
  }

  /**
   * Convenience: enter credentials (defaults to the valid env user).
   */
  async enterCredentials(
    username = testData.validUser.username,
    password = testData.validUser.password
  ) {
    logger.info(`Entering credentials for user: ${username}`);
    await this.enterUsername(username);
    await this.enterPassword(password);
  }

  /**
   * Full login flow in one call (useful for setup of other tests).
   */
  async loginAs(username, password) {
    await this.open();
    await this.enterCredentials(username, password);
    await this.clickLogin();
  }

  /**
   * Assertion helper: is the dashboard/inventory page shown?
   */
  async isDashboardLoaded() {
    const onInventoryUrl = (await this.getCurrentUrl()).includes(
      testData.expected.dashboardUrlPart
    );
    const titleVisible = await this.isVisible(this.selectors.dashboardTitle);
    return onInventoryUrl && titleVisible;
  }

  async getDashboardTitle() {
    return this.getText(this.selectors.dashboardTitle);
  }

  async getErrorMessage() {
    return this.getText(this.selectors.errorMessage);
  }
}

module.exports = LoginPage;
