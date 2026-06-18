/**
 * utils/reportGenerator.js
 * --------------------------------------------------------------------------
 * Converts the raw cucumber-report.json into a rich, shareable HTML report
 * (multiple-cucumber-html-reporter) with environment metadata. Runs
 * automatically via the `posttest` npm hook, or on demand: `npm run report`.
 * --------------------------------------------------------------------------
 */
const fs = require('fs');
const path = require('path');
const reporter = require('multiple-cucumber-html-reporter');
const logger = require('./logger');

const jsonFile = path.resolve('reports', 'cucumber-report.json');

if (!fs.existsSync(jsonFile) || fs.statSync(jsonFile).size === 0) {
  logger.warn('No cucumber-report.json found (or empty). Skipping HTML report generation.');
  process.exit(0);
}

reporter.generate({
  jsonDir: 'reports',
  reportPath: path.resolve('reports', 'html-report'),
  displayDuration: true,
  pageTitle: 'Playwright + Cucumber BDD Report',
  reportName: 'Automation Test Results',
  metadata: {
    browser: {
      name: process.env.BROWSER || 'chrome',
      version: 'latest',
    },
    device: 'CI/Local Runner',
    platform: {
      name: process.platform,
      version: process.version,
    },
  },
  customData: {
    title: 'Run Info',
    data: [
      { label: 'Project', value: 'Playwright Cucumber BDD Framework' },
      { label: 'Environment', value: (process.env.ENV || 'qa').toUpperCase() },
      { label: 'Execution', value: process.env.CI ? 'CI Pipeline' : 'Local' },
      { label: 'Date', value: new Date().toLocaleString() },
    ],
  },
});

logger.info('HTML report generated at reports/html-report/index.html');
