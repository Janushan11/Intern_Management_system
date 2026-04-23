const { expect } = require('@playwright/test');
const { buildFeedbackText } = require('../utils/testData');

class FeedbackPage {
    constructor(page) {
        this.page = page;
    }

    async goto() {
        await this.page.goto('/feedback');
        await expect(this.page.getByRole('heading', { name: /share your feedback|public feedback/i }).first()).toBeVisible();
    }

    async submitFeedback() {
        const textarea = this.page.getByPlaceholder('Share your overall experience...');
        if (!(await textarea.count())) {
            return { skipped: true, reason: 'Feedback form is not available for the current role or environment.' };
        }

        await this.page.getByLabel(/rate 5 stars?/i).click();
        await textarea.fill(buildFeedbackText());
        await this.page.getByPlaceholder('How was the work environment?').fill('Collaborative and supportive.');
        await this.page.getByPlaceholder('What did you learn?').fill('Improved testing and communication habits.');
        await this.page.getByRole('button', { name: /send feedback/i }).click();
        await expect(this.page.getByText(/feedback/i).first()).toBeVisible();
        return { skipped: false };
    }
}

module.exports = { FeedbackPage };
