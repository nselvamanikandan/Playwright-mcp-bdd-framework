/**
 * cucumber.js
 * --------------------------------------------------------------------------
 * Cucumber-JS runtime configuration.
 * Defines where feature files / step definitions / support code live, and
 * which formatters (reports) are produced after each run.
 *
 * The "default" profile is used by `npm test`. Additional profiles can be
 * targeted with `cucumber-js --profile <name>`.
 * --------------------------------------------------------------------------
 */
const common = [
  // Glue: step definitions + support files (hooks, world)
  '--require features/support/world.js',
  '--require features/support/hooks.js',
  '--require features/step-definitions/**/*.js',
  // Output formatters
  '--format progress-bar',
  '--format json:reports/cucumber-report.json',
  '--format html:reports/cucumber-report.html',
  // Make unhandled rejections fail the run
  '--publish-quiet',
  // Retry flaky scenarios once in CI
  '--retry 1',
].join(' ');

module.exports = {
  // Used by `npm test` / `npm run test:qa` etc.
  default: `${common} features/**/*.feature`,

  // Example of a tag-scoped profile: `cucumber-js --profile smoke`
  smoke: `${common} --tags @smoke features/**/*.feature`,
  regression: `${common} --tags @regression features/**/*.feature`,
};
