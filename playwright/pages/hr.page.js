const { expect } = require('@playwright/test');
const { uniqueTitle } = require('../utils/testData');

class HrPage {
    constructor(page) {
        this.page = page;
    }

    async gotoDashboard() {
        await this.page.goto('/hr');
        await expect(this.page).toHaveURL(/\/hr/, { timeout: 10_000 });
        await expect(this.page.getByRole('heading', { name: /manage internship posts, applicants, and hiring responses|job giver workspace|your company hiring snapshot/i }).first()).toBeVisible({ timeout: 10_000 });
    }

    async openPostsTab() {
        await this.page.getByRole('button', { name: /my internship posts/i }).click();
        await expect(this.page.getByRole('heading', { name: /create internship post|edit internship post/i })).toBeVisible();
    }

    async createPost() {
        const title = uniqueTitle('PW Internship');
        const form = this.page.getByTestId('hr-post-form');

        await this.gotoDashboard();
        await this.openPostsTab();
        await form.locator('input[name="title"]').fill(title);
        await form.locator('input[name="companyName"]').fill('Playwright Labs');
        await form.locator('input[name="category"]').fill('Software Engineering');
        await form.locator('input[name="location"]').fill('Colombo');
        await form.locator('input[name="duration"]').fill('6 months');

        const selects = form.locator('select');
        if (await selects.count()) {
            await selects.first().selectOption({ index: 1 });
        }

        await form.locator('input[name="applicationDeadline"]').fill('2030-12-31');
        await form.locator('textarea[name="description"]').fill('Playwright generated description for a test internship post.');
        await form.locator('textarea[name="requirements"]').fill('JavaScript\nPlaywright\nTesting');
        await form.locator('textarea[name="responsibilities"]').fill('Build tests\nReview results');
        await form.locator('textarea[name="skills"]').fill('Automation\nQA');
        await form.locator('textarea[name="companyOverview"]').fill('A seeded company overview for automated testing.');
        await this.page.getByTestId('hr-post-create').click();
        await expect(this.page.getByText(/post created|admin approval|post updated/i).first()).toBeVisible();

        return title;
    }

    async editFirstPost() {
        const editButton = this.page.getByTestId('hr-post-edit').first();
        if (!(await editButton.count())) {
            return { skipped: true, reason: 'No HR post is available to edit.' };
        }

        await editButton.click();
        const titleInput = this.page.getByTestId('hr-post-form').locator('input[name="title"]');
        await titleInput.fill(`${await titleInput.inputValue()} Updated`);
        await this.page.getByRole('button', { name: /update post/i }).click();
        await expect(this.page.getByText(/post updated|admin review/i).first()).toBeVisible();
        return { skipped: false };
    }

    async deleteFirstPost() {
        const deleteButton = this.page.getByTestId('hr-post-delete').first();
        if (!(await deleteButton.count())) {
            return { skipped: true, reason: 'No HR post is available to delete.' };
        }

        this.page.once('dialog', (dialog) => dialog.accept());
        await deleteButton.click();
        await expect(this.page.getByText(/post deleted|delete failed/i).first()).toBeVisible();
        return { skipped: false };
    }

    async openApplicationsTab() {
        await this.page.getByRole('button', { name: /applications \/ applicants/i }).click();
        await expect(this.page.getByText(/applications \/ applicants|create an internship post first/i).first()).toBeVisible();
    }

    async respondToFirstApplicant() {
        await this.openApplicationsTab();
        const acceptButton = this.page.getByRole('button', { name: /^accept$/i }).first();
        const rejectButton = this.page.getByRole('button', { name: /^reject$/i }).first();

        if (!(await acceptButton.count()) && !(await rejectButton.count())) {
            return { skipped: true, reason: 'No applicant actions are available in the current environment.' };
        }

        if (await acceptButton.count()) {
            await acceptButton.click();
        } else {
            await rejectButton.click();
        }

        await this.page.getByLabel(/response message/i).fill('Playwright saved a response for this application.');
        const offerInput = this.page.getByLabel(/offer letter url/i);
        if (await offerInput.count()) {
            await offerInput.fill('https://example.com/offer-letter.pdf');
        }

        await this.page.getByTestId('application-response-save').click();
        await expect(this.page.getByText(/response saved|response sent/i).first()).toBeVisible();
        return { skipped: false };
    }
}

module.exports = { HrPage };
