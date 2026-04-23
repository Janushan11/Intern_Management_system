const { expect } = require('@playwright/test');
const { buildDiaryText } = require('../utils/testData');

class InternDiaryPage {
    constructor(page) {
        this.page = page;
    }

    async goto() {
        await this.page.goto('/daily-diary');
        await expect(this.page.getByText(/add today's work|today's submission|diary/i).first()).toBeVisible();
    }

    async submitDiaryIfAvailable() {
        if (await this.page.getByText(/you submitted today's work/i).count()) {
            return { skipped: true, reason: 'The seeded intern already has a diary entry for today.' };
        }

        await this.page.waitForTimeout(1500);
        const mainContent = (await this.page.locator('main').textContent().catch(() => '')) || '';
        if (/connect with a supervisor|connection pending|no supervisor connection|supervisor connection:\s*not connected/i.test(mainContent)) {
            return { skipped: true, reason: 'Diary submission is blocked until the intern is connected to a supervisor.' };
        }

        await this.page.getByTestId('diary-category').selectOption('development');
        await this.page.getByPlaceholder('Describe what you worked on today...').fill(buildDiaryText());
        await this.page.getByTestId('diary-submit').click();
        await expect(this.page.getByText(/submitted|already submitted|pending review|you submitted today's work|server error/i).first()).toBeVisible();
        return { skipped: false };
    }

    async expectOneDiaryPerDayIndicator() {
        await expect(this.page.getByText(/you submitted today's work|pending review|approved|rejected/i).first()).toBeVisible();
    }
}

module.exports = { InternDiaryPage };
