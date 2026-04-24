const fs = require('fs');
const path = require('path');
const { getBaseUrl } = require('./utils/env');

const suiteRootDir = __dirname;
const authDir = path.join(suiteRootDir, '.auth');

if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
}

module.exports = {
    testDir: './tests',
    timeout: 90 * 1000,
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 1,
    workers: 1,
    reporter: [
        ['list'],
        ['html', { outputFolder: path.join(suiteRootDir, 'playwright-report'), open: 'never' }],
    ],
    outputDir: path.join(suiteRootDir, 'test-results'),
    webServer: [
        {
            command: 'npm run start --prefix ../server',
            url: 'http://127.0.0.1:5000/api/health',
            reuseExistingServer: !process.env.CI,
            timeout: 120 * 1000,
        },
        {
            command: 'npm run dev --prefix ../client',
            url: getBaseUrl(),
            reuseExistingServer: !process.env.CI,
            timeout: 120 * 1000,
        },
    ],
    use: {
        // Base URL comes from `playwright/.env.playwright` when present.
        baseURL: getBaseUrl(),
        screenshot: 'only-on-failure',
        trace: 'on-first-retry',
        video: 'retain-on-failure',
        actionTimeout: 15 * 1000,
        navigationTimeout: 30 * 1000,
        viewport: { width: 1440, height: 900 },
        ignoreHTTPSErrors: true,
    },
    projects: [
        {
            name: 'setup',
            testMatch: /auth\.setup\.js/,
        },
        {
            name: 'chromium',
            dependencies: ['setup'],
            testIgnore: /auth\.setup\.js/,
            use: {
                browserName: 'chromium',
            },
        },
    ],
};
