/**
 * utils/config.js
 * --------------------------------------------------------------------------
 * Loads environment-specific variables from the matching `.env.<ENV>` file
 * and exposes a single, validated configuration object to the whole
 * framework. Set ENV=dev|qa|uat|prod (defaults to qa).
 *
 *   ENV=uat npm test   ->   loads .env.uat
 * --------------------------------------------------------------------------
 */
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

const ENV = process.env.ENV || 'qa';
const envFile = path.resolve(process.cwd(), `.env.${ENV}`);

if (!fs.existsSync(envFile)) {
  throw new Error(
    `Environment file not found: .env.${ENV}. ` +
      'Create it or pass a valid ENV (dev|qa|uat|prod).'
  );
}

// Load the selected env file. Existing process.env vars (e.g. from CI) win.
dotenv.config({ path: envFile });

/**
 * Read a required variable or throw a descriptive error.
 */
function required(key) {
  const value = process.env[key];
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${key} (.env.${ENV})`);
  }
  return value;
}

const config = {
  env: ENV,
  baseUrl: required('BASE_URL'),
  credentials: {
    username: required('USERNAME'),
    password: required('PASSWORD'),
  },
  browser: process.env.BROWSER || 'chrome',
  headless: process.env.HEADLESS
    ? process.env.HEADLESS === 'true'
    : !!process.env.CI,
  slowMo: Number(process.env.SLOWMO || 0),
  timeout: Number(process.env.TIMEOUT || 30000),
  navigationTimeout: Number(process.env.NAV_TIMEOUT || 30000),
  logLevel: process.env.LOG_LEVEL || 'info',
};

module.exports = config;
