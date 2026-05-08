const { expect } = require('@playwright/test');

class CvBuilderPage {
    constructor(page) {
        this.page = page;
    }

    async goto() {
        await this.page.goto('/cv-builder');
        await expect(this.page.getByRole('heading', { name: /cv builder/i })).toBeVisible({ timeout: 10_000 });
    }

    async fillBasicDetails() {
        await this.page.getByPlaceholder('Kasun Perera').fill('Playwright Intern');
        await this.page.getByPlaceholder('kasun.perera@gmail.com').fill('playwright.intern@example.com');
        await this.page.getByPlaceholder('0771234567').fill('0771234567');
        await this.page.getByPlaceholder(/briefly describe your professional background/i).fill(
            'Playwright-generated CV summary focused on internship readiness, frontend testing, and documentation.',
        );
    }

    async saveDraft() {
        await this.page.getByRole('button', { name: /save draft/i }).click();
        await expect(this.page.getByText(/saved draft|created new copy|draft saved locally/i).first()).toBeVisible({ timeout: 10_000 });
    }

    async openCustomization() {
        await this.page.getByRole('button', { name: /customization & export/i }).click();
        await expect(this.page.getByText(/builder settings, styling, visibility, order, and export controls/i).first()).toBeVisible();
    }

    async exportJson() {
        const downloadPromise = this.page.waitForEvent('download');
        await this.page.getByRole('button', { name: /^json$/i }).click();
        const download = await downloadPromise;
        expect(download.suggestedFilename().toLowerCase()).toContain('.json');
    }
}

module.exports = { CvBuilderPage };
