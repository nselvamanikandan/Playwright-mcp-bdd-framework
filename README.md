# Playwright + Cucumber BDD Automation Framework

A production-ready, enterprise-scalable UI automation framework built with **Playwright**, **JavaScript (Node.js)**, and **Cucumber BDD**, following the **Page Object Model**. It ships with multi-environment support, cross-browser execution, parallel runs, rich HTML/JSON reporting, screenshots & videos on failure, Winston logging, ESLint, and a GitHub Actions CI/CD pipeline.

> The sample suite targets the public demo site **https://www.saucedemo.com**, so it runs end-to-end out of the box. Point the `.env` files and `LoginPage` selectors at your own application to adopt it.

---

## Technology Stack

| Concern | Tool |
|---|---|
| Browser automation | Playwright (Chromium / Chrome / Edge / Firefox) |
| BDD runner | Cucumber-JS (Gherkin) |
| Language | JavaScript (Node.js, CommonJS) |
| Design pattern | Page Object Model (POM) |
| Config / secrets | dotenv (`.env.dev/qa/uat/prod`) |
| Logging | Winston |
| Reporting | Cucumber JSON + HTML, multiple-cucumber-html-reporter |
| Linting | ESLint |
| CI/CD | GitHub Actions |

---

## Project Structure

```text
AutomationFrameWork/
├── features/
│   ├── login.feature              # Gherkin scenarios
│   ├── step-definitions/
│   │   └── login.steps.js         # Step glue -> page objects
│   └── support/
│       ├── hooks.js               # Before/After: browser, screenshots, video, cleanup
│       └── world.js               # Custom World: per-scenario state & page objects
├── pages/
│   ├── BasePage.js                # Reusable actions: click, fill, waitForElement, getText...
│   └── LoginPage.js               # Login + Dashboard page object
├── utils/
│   ├── config.js                  # Loads .env.<ENV>, validates, exposes config
│   ├── logger.js                  # Winston logger (console + files)
│   ├── playwrightManager.js       # Browser/context/page lifecycle
│   ├── testData.js                # Static fixtures & expected texts
│   └── reportGenerator.js         # Builds the HTML report from JSON
├── reports/                       # JSON + HTML output (gitignored)
├── screenshots/                   # Failure screenshots (gitignored)
├── videos/                        # Failure videos (gitignored)
├── .github/workflows/ci.yml       # GitHub Actions pipeline
├── .env.dev / .env.qa / .env.uat / .env.prod
├── cucumber.js                    # Cucumber profiles & formatters
├── playwright.config.js           # Browser launch/context settings
├── package.json                   # Dependencies & scripts
├── .eslintrc.js                   # Lint rules
└── README.md
```

---

## Prerequisites

- **Node.js 18+** (20 recommended)
- npm 9+

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browser binaries
npm run install:browsers
# (or: npx playwright install)
```

---

## Running Tests

```bash
npm run test:qa        # run against QA env (.env.qa)
npm run test:uat       # run against UAT env
npm run test:prod      # run against PROD env
npm run test:dev       # run against DEV env
```

Cross-browser:

```bash
npm run test:chrome
npm run test:firefox
npm run test:edge
```

Parallel & tag-filtered:

```bash
npm run test:parallel      # 4 workers
npm run test:smoke         # only @smoke scenarios
npm run test:regression    # only @regression scenarios
```

Override anything inline:

```bash
ENV=uat BROWSER=firefox HEADLESS=true npm test
```

---

## Reporting

After every run (`posttest` hook) the framework produces:

- `reports/cucumber-report.json` — machine-readable JSON
- `reports/cucumber-report.html` — Cucumber's built-in HTML
- `reports/html-report/index.html` — rich multi-cucumber HTML with env metadata

Failure artifacts:

- Screenshots in `screenshots/` (also **attached inside the HTML report**)
- Videos in `videos/`

Generate the rich report manually any time with `npm run report`.

---

## Environment Configuration

Each `.env.<env>` file defines `BASE_URL`, credentials, browser, headless mode, and timeouts. `utils/config.js` loads the file matching `ENV`, validates required keys, and exposes a single config object. **Never commit real secrets** — in CI, inject them as repository/organization secrets and let `process.env` override the file values.

---

## Logging

`utils/logger.js` provides a Winston logger with `error`, `warn`, `info`, and `debug` levels. Console output is colourised; full logs are written to `logs/combined.log` and `logs/error.log`. Control verbosity with `LOG_LEVEL` in the active `.env`.

---

## File-by-File Purpose

- **cucumber.js** — Registers step/support glue and output formatters; defines `default`, `smoke`, and `regression` profiles plus a CI retry.
- **playwright.config.js** — Single source of truth for browser engine, headless mode, timeouts, viewport, and video settings.
- **utils/config.js** — Reads the correct `.env.<ENV>`, fails fast on missing keys, and normalises types.
- **utils/logger.js** — Shared Winston instance.
- **utils/playwrightManager.js** — Launches the requested engine (with a CI-safe chromium fallback), creates an isolated context with video recording, and tears everything down.
- **utils/testData.js** — Non-secret fixtures and expected assertion texts.
- **utils/reportGenerator.js** — Turns JSON results into the rich HTML report.
- **pages/BasePage.js** — Reusable wrappers: `click`, `fill`, `waitForElement`, `getText`, `isVisible`, `selectDropdown`, plus navigation and screenshot helpers.
- **pages/LoginPage.js** — Login + Dashboard behaviours and locators.
- **features/login.feature** — Gherkin scenarios (positive smoke + negative outline).
- **features/step-definitions/login.steps.js** — Maps Gherkin to page-object calls; assertions via Node `assert`.
- **features/support/world.js** — Per-scenario World holding the manager, page, and lazy page objects.
- **features/support/hooks.js** — Browser init per scenario, screenshot + video capture on failure, guaranteed cleanup.
- **.github/workflows/ci.yml** — Installs deps & browsers, runs the suite across a browser matrix, uploads reports and failure artifacts.

---

## Extending the Framework

1. **Add a page** — create `pages/MyPage.js` extending `BasePage`; expose a getter on the World if you want lazy access.
2. **Add a feature** — drop a `*.feature` file under `features/` and matching steps under `features/step-definitions/`.
3. **Add an environment** — copy an `.env` file to `.env.<name>` and add a `test:<name>` script.
4. **Tag & filter** — use `@smoke`, `@regression`, etc., and run with `--tags`.

---

## A Note on "Playwright MCP"

This framework drives Playwright directly through the official `playwright` Node library (the most stable, CI-friendly approach for an automation suite). The browser lifecycle is fully isolated inside `utils/playwrightManager.js`, so if you later adopt the **Playwright MCP server** for agent-driven exploration, you only need to swap that one module — feature files, steps, and page objects remain unchanged.

---

## License

MIT
