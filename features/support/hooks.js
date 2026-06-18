/**
 * features/support/hooks.js
 * --------------------------------------------------------------------------
 * Cucumber lifecycle hooks.
 *
 *   BeforeAll  : one-time prep (ensure artifact dirs exist).
 *   Before     : launch browser + context + page per scenario.
 *   After      : on failure, capture a screenshot (attached to the report)
 *                and persist the recorded video; always clean up the browser.
 *   AfterAll   : final log line.
 * --------------------------------------------------------------------------
 */
const fs = require('fs');
const path = require('path');
const {
  BeforeAll,
  Before,
  After,
  AfterAll,
  Status,
} = require('@cucumber/cucumber');
const config = require('../../utils/config');
const logger = require('../../utils/logger');

const DIRS = ['reports', 'screenshots', 'videos', 'logs'];

function ensureDirs() {
  DIRS.forEach((d) => {
    const full = path.resolve(process.cwd(), d);
    if (!fs.existsSync(full)) fs.mkdirSync(full, { recursive: true });
  });
}

/** Make a filesystem-safe slug from a scenario name. */
function slugify(name) {
  return name
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()
    .slice(0, 80);
}

BeforeAll(function () {
  ensureDirs();
  logger.info('=================================================');
  logger.info(`Starting test execution | ENV=${config.env} | BROWSER=${config.browser}`);
  logger.info('=================================================');
});

Before(async function (scenario) {
  const name = scenario.pickle.name;
  logger.info(`>>> Scenario START: ${name}`);
  // BROWSER env can override config for cross-browser runs.
  await this.init(process.env.BROWSER || config.browser);
});

After(async function (scenario) {
  const name = scenario.pickle.name;
  const failed = scenario.result && scenario.result.status === Status.FAILED;

  try {
    if (failed && this.page) {
      // 1) Screenshot -> file + attach to HTML/JSON report.
      const slug = slugify(name);
      const shotPath = path.resolve('screenshots', `${slug}_${Date.now()}.png`);
      const buffer = await this.page.screenshot({ path: shotPath, fullPage: true });
      await this.attach(buffer, 'image/png');
      logger.error(`Scenario FAILED: ${name} | screenshot: ${shotPath}`);
    } else {
      logger.info(`Scenario PASSED: ${name}`);
    }
  } catch (err) {
    logger.error(`Error while capturing failure artifacts: ${err.message}`);
  } finally {
    // 2) Persist video (path becomes available after context closes).
    let videoPath = null;
    try {
      if (this.page && this.page.video) {
        videoPath = await this.page.video().path();
      }
    } catch (_) {
      // video may not be available; ignore.
    }

    // 3) Always clean up the browser.
    await this.destroy();

    if (failed && videoPath) {
      await this.attach(`Video recorded at: ${videoPath}`, 'text/plain');
      logger.error(`Video saved: ${videoPath}`);
    }
    logger.info(`<<< Scenario END: ${name}`);
  }
});

AfterAll(function () {
  logger.info('=================================================');
  logger.info('Test execution complete.');
  logger.info('=================================================');
});
