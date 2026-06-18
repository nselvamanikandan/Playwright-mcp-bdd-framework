/**
 * utils/testData.js
 * --------------------------------------------------------------------------
 * Central place for non-secret, reusable test data. Secrets (credentials,
 * URLs) live in the .env files and are surfaced through config.js — this
 * module is for static fixtures, expected texts, and data-driven sets.
 * --------------------------------------------------------------------------
 */
const config = require('./config');

module.exports = {
  // Valid login pulled from the active environment.
  validUser: {
    username: config.credentials.username,
    password: config.credentials.password,
  },

  // Negative-test fixtures.
  invalidUser: {
    username: 'locked_out_user',
    password: 'wrong_password',
  },

  // Expected UI texts / titles used in assertions.
  expected: {
    dashboardTitle: 'Products',
    dashboardUrlPart: '/inventory.html',
    lockedOutError: 'Epic sadface: Sorry, this user has been locked out.',
    invalidCredsError: 'Epic sadface: Username and password do not match',
  },
};
